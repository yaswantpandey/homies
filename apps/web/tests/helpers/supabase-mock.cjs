// Shared in-memory Supabase Postgres + Auth + Storage + RPC double for isolated tests.
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const WEB_ROOT = resolve(__dirname, "../..");

function createNextResponseMock() {
  class MockNextResponse {
    constructor(body, options = {}) {
      this.body = body;
      this.status = options.status ?? 200;
      this.headers = options.headers ?? {};
    }
    async json() {
      return JSON.parse(JSON.stringify(this.body));
    }
    static json(body, options = {}) {
      return new MockNextResponse(body, options);
    }
  }
  return { NextResponse: MockNextResponse };
}

function createSupabaseMock(initialTables = {}, options = {}) {
  const tables = new Map();
  const storageObjects = new Map();
  const authActions = { bannedUsers: [], signedOutUsers: [] };
  let autoIdSeq = 0;

  for (const [name, docs] of Object.entries(initialTables)) {
    const col = new Map();
    if (docs && typeof docs === "object") {
      for (const [id, data] of Object.entries(docs)) {
        const row = JSON.parse(JSON.stringify(data));
        if (row.id === undefined) row.id = id;
        col.set(id, row);
      }
    }
    tables.set(name, col);
  }

  function ensureTable(name) {
    if (!tables.has(name)) tables.set(name, new Map());
    return tables.get(name);
  }

  function matchesFilters(row, filters) {
    for (const f of filters) {
      const val = row[f.col];
      if (f.op === "eq" && val !== f.val) return false;
      if (f.op === "lt" && !(String(val ?? "") < String(f.val ?? ""))) return false;
      if (f.op === "is") {
        if (f.val === null) {
          if (val !== null && val !== undefined) return false;
        } else if (val !== f.val) {
          return false;
        }
      }
      if (f.op === "in" && (!Array.isArray(f.val) || !f.val.includes(val))) return false;
    }
    return true;
  }

  function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  function projectRow(row, selectSpec) {
    if (!selectSpec || selectSpec === "*") return clone(row);
    const cols = selectSpec
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const out = {};
    for (const col of cols) {
      out[col] = clone(row[col]);
    }
    return out;
  }

  function buildQuery(tableName, state = {}) {
    const filters = state.filters || [];
    const orders = state.orders || [];
    const limitN = state.limitN ?? null;
    const selectCols = state.selectCols ?? "*";
    const headOnly = state.headOnly === true;
    const wantCount = state.wantCount === true;
    const mode = state.mode || "select";
    const payload = state.payload;
    const onConflict = state.onConflict || "id";
    const wantReturnSelect = state.wantReturnSelect === true;
    const returnSingle = state.returnSingle || null;

    const execute = async () => {
      if (typeof options.onQuery === "function") {
        const customErr = await options.onQuery({ tableName, mode, filters, payload });
        if (customErr) return { data: null, error: customErr, count: 0 };
      }

      const tbl = ensureTable(tableName);

      if (mode === "insert" || mode === "upsert") {
        const rows = Array.isArray(payload) ? payload : [payload];
        const inserted = [];
        for (const raw of rows) {
          const id = String(raw.id || `${tableName}_${++autoIdSeq}`);
          const copy = clone({ ...raw, id });
          if (mode === "insert" && tbl.has(id)) {
            return { data: null, error: { message: `Duplicate key on ${tableName}.${id}` } };
          }
          if (mode === "upsert" && tbl.has(onConflict === "id" ? id : id)) {
            const prev = tbl.get(id) || {};
            tbl.set(id, { ...prev, ...copy });
          } else {
            tbl.set(id, copy);
          }
          inserted.push(clone(tbl.get(id)));
        }
        if (returnSingle === "single") {
          return { data: inserted[0] ?? null, error: inserted.length ? null : { message: "No row" } };
        }
        if (returnSingle === "maybeSingle") {
          return { data: inserted[0] ?? null, error: null };
        }
        return { data: wantReturnSelect ? inserted : inserted, error: null };
      }

      if (mode === "update") {
        const updated = [];
        for (const [id, row] of tbl.entries()) {
          if (matchesFilters(row, filters)) {
            const next = { ...row, ...clone(payload) };
            tbl.set(id, next);
            updated.push(clone(next));
          }
        }
        if (returnSingle === "single") {
          return {
            data: updated[0] ?? null,
            error: updated.length ? null : { message: "No matching row" },
          };
        }
        if (returnSingle === "maybeSingle") {
          return { data: updated[0] ?? null, error: null };
        }
        return { data: updated, error: null };
      }

      if (mode === "delete") {
        const removed = [];
        for (const [id, row] of Array.from(tbl.entries())) {
          if (matchesFilters(row, filters)) {
            tbl.delete(id);
            removed.push(clone(row));
          }
        }
        return { data: removed, error: null };
      }

      let rows = [];
      for (const row of tbl.values()) {
        if (matchesFilters(row, filters)) {
          rows.push(clone(row));
        }
      }

      for (const ord of [...orders].reverse()) {
        rows.sort((a, b) => {
          const av = a[ord.col];
          const bv = b[ord.col];
          if (typeof av === "number" && typeof bv === "number") {
            return ord.ascending ? av - bv : bv - av;
          }
          const as = String(av ?? "");
          const bs = String(bv ?? "");
          return ord.ascending ? as.localeCompare(bs) : bs.localeCompare(as);
        });
      }

      const totalCount = rows.length;
      if (typeof limitN === "number") {
        rows = rows.slice(0, limitN);
      }

      const projected = rows.map((r) => projectRow(r, selectCols));
      if (returnSingle === "single") {
        if (projected.length === 0) {
          return { data: null, error: { message: "Row not found" }, count: totalCount };
        }
        return { data: projected[0], error: null, count: totalCount };
      }
      if (returnSingle === "maybeSingle") {
        return { data: projected[0] ?? null, error: null, count: totalCount };
      }

      return {
        data: headOnly ? null : projected,
        count: wantCount ? totalCount : projected.length,
        error: null,
      };
    };

    const builder = {
      select(cols = "*", opts = {}) {
        return buildQuery(tableName, {
          ...state,
          selectCols: cols,
          headOnly: opts?.head === true,
          wantCount: opts?.count === "exact",
          wantReturnSelect: state.mode && state.mode !== "select" ? true : state.wantReturnSelect,
        });
      },
      insert(rows) {
        return buildQuery(tableName, { ...state, mode: "insert", payload: rows });
      },
      upsert(rows, opts = {}) {
        return buildQuery(tableName, {
          ...state,
          mode: "upsert",
          payload: rows,
          onConflict: opts?.onConflict || "id",
        });
      },
      update(patch) {
        return buildQuery(tableName, { ...state, mode: "update", payload: patch });
      },
      delete() {
        return buildQuery(tableName, { ...state, mode: "delete" });
      },
      eq(col, val) {
        return buildQuery(tableName, {
          ...state,
          filters: [...filters, { op: "eq", col, val }],
        });
      },
      lt(col, val) {
        return buildQuery(tableName, {
          ...state,
          filters: [...filters, { op: "lt", col, val }],
        });
      },
      is(col, val) {
        return buildQuery(tableName, {
          ...state,
          filters: [...filters, { op: "is", col, val }],
        });
      },
      in(col, vals) {
        return buildQuery(tableName, {
          ...state,
          filters: [...filters, { op: "in", col, val: vals }],
        });
      },
      order(col, opts = {}) {
        return buildQuery(tableName, {
          ...state,
          orders: [...orders, { col, ascending: opts?.ascending !== false }],
        });
      },
      limit(n) {
        return buildQuery(tableName, { ...state, limitN: n });
      },
      single() {
        return buildQuery(tableName, { ...state, returnSingle: "single" }).then((r) => r);
      },
      maybeSingle() {
        return buildQuery(tableName, { ...state, returnSingle: "maybeSingle" }).then((r) => r);
      },
      then(onFulfilled, onRejected) {
        return execute().then(onFulfilled, onRejected);
      },
      catch(onRejected) {
        return execute().catch(onRejected);
      },
      finally(onFinally) {
        return execute().finally(onFinally);
      },
    };

    return builder;
  }

  return {
    tables,
    storageObjects,
    authActions,
    from(tableName) {
      return buildQuery(tableName, { mode: "select" });
    },
    async rpc(fnName, params = {}) {
      if (fnName === "create_booking_atomic") {
        const bookings = ensureTable("bookings");
        const idem = ensureTable("booking_idempotency");
        const key = String(params.p_idempotency_key || "").trim();
        if (key && idem.has(key)) {
          const rec = idem.get(key);
          if (rec.user_id !== params.p_user_id) {
            return { data: { ok: false, status: 409, error: "Idempotency key conflict" }, error: null };
          }
          const existing = bookings.get(rec.booking_id);
          if (existing) {
            return { data: { ok: true, idempotent: true, booking: clone(existing) }, error: null };
          }
        }
        const now = new Date().toISOString();
        const status =
          params.p_worker_id && String(params.p_worker_id).trim()
            ? "TECHNICIAN_ASSIGNED"
            : "BOOKING_CONFIRMED";
        const row = {
          id: params.p_booking_id,
          user_id: params.p_user_id,
          service_id: params.p_service_id,
          service_name: params.p_service_name,
          service_category: params.p_service_category,
          service_image: params.p_service_image ?? null,
          status,
          worker_id: params.p_worker_id || null,
          worker_name: params.p_worker_name || "Being Assigned",
          worker_phone: params.p_worker_phone || "",
          customer_name: params.p_customer_name ?? null,
          customer_phone: params.p_customer_phone ?? null,
          address: clone(params.p_address),
          coverage_checked_at: params.p_coverage_checked_at || now,
          scheduled_at: params.p_scheduled_at,
          notes: params.p_notes || "",
          payment_method: params.p_payment_method || "CASH",
          payment_status: params.p_payment_status || "PAY_ON_COMPLETION",
          total_amount: params.p_total_amount,
          start_otp: params.p_start_otp,
          end_otp: params.p_end_otp,
          start_otp_attempts: 0,
          end_otp_attempts: 0,
          created_at: now,
          updated_at: now,
        };
        bookings.set(row.id, row);
        if (key) {
          idem.set(key, { id: key, user_id: params.p_user_id, booking_id: row.id, created_at: now });
        }
        return { data: { ok: true, idempotent: false, booking: clone(row) }, error: null };
      }

      if (fnName === "claim_open_booking") {
        const bookings = ensureTable("bookings");
        const workers = ensureTable("workers");
        const worker = workers.get(params.p_worker_id);
        if (!worker) {
          return { data: { ok: false, status: 403, error: "Partner profile not found" }, error: null };
        }
        if (worker.kyc_status !== "VERIFIED" || worker.is_available !== true) {
          return {
            data: { ok: false, status: 403, error: "Only online KYC-verified technicians can claim jobs" },
            error: null,
          };
        }
        const booking = bookings.get(params.p_booking_id);
        if (!booking) {
          return { data: { ok: false, status: 404, error: "Not found" }, error: null };
        }
        if (booking.status !== "BOOKING_CONFIRMED" || booking.worker_id) {
          return { data: { ok: false, status: 409, error: "Booking already claimed" }, error: null };
        }
        const cat = String(booking.service_category || "").toLowerCase();
        const trades = new Set(
          [
            worker.primary_category,
            ...(Array.isArray(worker.categories) ? worker.categories : []),
            ...(Array.isArray(worker.skills) ? worker.skills : []),
          ]
            .filter(Boolean)
            .map((v) => String(v).toLowerCase())
        );
        if (cat && !trades.has(cat)) {
          return {
            data: { ok: false, status: 403, error: "Booking role does not match your approved trades" },
            error: null,
          };
        }
        const updated = {
          ...booking,
          status: "TECHNICIAN_ASSIGNED",
          worker_id: worker.id,
          worker_name: worker.name || "Assigned Partner",
          worker_phone: worker.phone || "",
          updated_by: worker.id,
          updated_at: new Date().toISOString(),
        };
        bookings.set(booking.id, updated);
        return { data: { ok: true, status: 200, booking: clone(updated) }, error: null };
      }

      if (fnName === "transition_booking_with_otp") {
        const bookings = ensureTable("bookings");
        const workers = ensureTable("workers");
        const transitions = {
          ON_THE_WAY: "TECHNICIAN_ASSIGNED",
          JOB_STARTED: "ON_THE_WAY",
          JOB_COMPLETED: "JOB_STARTED",
        };
        const expectedPrev = transitions[params.p_next_status];
        if (!expectedPrev) {
          return { data: { ok: false, status: 400, error: "Unsupported status transition" }, error: null };
        }
        const booking = bookings.get(params.p_booking_id);
        if (!booking) {
          return { data: { ok: false, status: 404, error: "Not found" }, error: null };
        }
        if (!params.p_is_admin && booking.worker_id !== params.p_actor_uid) {
          return { data: { ok: false, status: 403, error: "Booking is not assigned to you" }, error: null };
        }
        if (booking.status !== expectedPrev) {
          return { data: { ok: false, status: 409, error: "Invalid transition" }, error: null };
        }
        if (params.p_next_status === "JOB_STARTED" || params.p_next_status === "JOB_COMPLETED") {
          const isStart = params.p_next_status === "JOB_STARTED";
          const otpCol = isStart ? "start_otp" : "end_otp";
          const attCol = isStart ? "start_otp_attempts" : "end_otp_attempts";
          const attempts = Number(booking[attCol] ?? 0);
          if (attempts >= 5) {
            return { data: { ok: false, status: 429, error: "OTP attempts exhausted" }, error: null };
          }
          if (
            typeof params.p_otp !== "string" ||
            !/^\d{4}$/.test(params.p_otp) ||
            params.p_otp !== String(booking[otpCol] ?? "")
          ) {
            bookings.set(booking.id, { ...booking, [attCol]: attempts + 1 });
            return { data: { ok: false, status: 403, error: "Invalid OTP" }, error: null };
          }
        }
        const now = new Date().toISOString();
        const updated = {
          ...booking,
          status: params.p_next_status,
          ...(params.p_next_status === "JOB_COMPLETED" ? { completed_at: now } : {}),
          updated_by: params.p_actor_uid,
          updated_at: now,
        };
        bookings.set(booking.id, updated);
        if (params.p_next_status === "JOB_COMPLETED" && updated.worker_id && workers.has(updated.worker_id)) {
          const w = workers.get(updated.worker_id);
          workers.set(updated.worker_id, { ...w, jobs: Number(w.jobs || 0) + 1, updated_at: now });
        }
        return { data: { ok: true, status: 200, booking: clone(updated) }, error: null };
      }

      if (fnName === "submit_booking_review") {
        const bookings = ensureTable("bookings");
        const reviews = ensureTable("reviews");
        const services = ensureTable("services");
        const workers = ensureTable("workers");
        const rating = Number(params.p_rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          return { data: { ok: false, status: 400, error: "Rating must be between 1 and 5 stars" }, error: null };
        }
        const booking = bookings.get(params.p_booking_id);
        if (!booking) {
          return { data: { ok: false, status: 404, error: "Booking not found" }, error: null };
        }
        if (booking.user_id !== params.p_user_id) {
          return { data: { ok: false, status: 403, error: "Only the booking customer can leave a review" }, error: null };
        }
        if (!["JOB_COMPLETED", "PAYMENT_SETTLED"].includes(booking.status)) {
          return { data: { ok: false, status: 409, error: "Complete the service before submitting a review" }, error: null };
        }
        for (const r of reviews.values()) {
          if (r.booking_id === params.p_booking_id) {
            return { data: { ok: false, status: 409, error: "You have already reviewed this booking" }, error: null };
          }
        }
        const now = new Date().toISOString();
        const rev = {
          id: params.p_review_id,
          booking_id: params.p_booking_id,
          service_id: booking.service_id,
          worker_id: booking.worker_id ?? null,
          user_id: params.p_user_id,
          author_name: String(params.p_author_name || "").trim() || "Verified Customer",
          rating,
          comment: String(params.p_comment || "").trim(),
          is_verified: true,
          is_visible: true,
          created_at: now,
          updated_at: now,
        };
        reviews.set(rev.id, rev);

        const svcReviews = [...reviews.values()].filter(
          (r) => r.service_id === booking.service_id && r.is_visible === true
        );
        const svcAvg = svcReviews.length
          ? Math.round((svcReviews.reduce((s, r) => s + r.rating, 0) / svcReviews.length) * 100) / 100
          : 0;
        if (services.has(booking.service_id)) {
          services.set(booking.service_id, {
            ...services.get(booking.service_id),
            rating: svcAvg,
            review_count: svcReviews.length,
            updated_at: now,
          });
        }
        if (booking.worker_id && workers.has(booking.worker_id)) {
          const wrkReviews = [...reviews.values()].filter(
            (r) => r.worker_id === booking.worker_id && r.is_visible === true
          );
          const wrkAvg = wrkReviews.length
            ? Math.round((wrkReviews.reduce((s, r) => s + r.rating, 0) / wrkReviews.length) * 100) / 100
            : 0;
          workers.set(booking.worker_id, {
            ...workers.get(booking.worker_id),
            rating: wrkAvg,
            updated_at: now,
          });
        }
        return {
          data: {
            ok: true,
            status: 201,
            review: clone(rev),
            serviceRating: svcAvg,
            serviceReviewCount: svcReviews.length,
          },
          error: null,
        };
      }

      return { data: null, error: { message: `Unknown RPC ${fnName}` } };
    },
    storage: {
      from(bucket) {
        return {
          async exists(path) {
            return { data: storageObjects.has(`${bucket}/${path}`), error: null };
          },
          async upload(path, bytes, opts = {}) {
            storageObjects.set(`${bucket}/${path}`, { bytes: bytes.length ?? bytes.byteLength, opts });
            return { data: { path }, error: null };
          },
          async createSignedUrl(path) {
            return {
              data: {
                signedUrl: `https://xgloqphymcxpqilvflat.supabase.co/storage/v1/object/sign/${bucket}/${path}?token=test`,
              },
              error: null,
            };
          },
        };
      },
    },
    auth: {
      async getUser(jwt) {
        if (typeof options.getUser === "function") return options.getUser(jwt);
        return { data: { user: null }, error: { message: "Unauthorized" } };
      },
      admin: {
        async updateUserById(uid, attrs) {
          authActions.bannedUsers.push({ uid, attrs });
          return { data: { user: { id: uid } }, error: null };
        },
        async signOut(uid) {
          authActions.signedOutUsers.push(uid);
          return { error: null };
        },
      },
    },
  };
}

function loadWebModule(file, imports = {}) {
  const source = readFileSync(resolve(WEB_ROOT, file), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const nextMock = createNextResponseMock();

  const req = (name) => {
    if (Object.hasOwn(imports, name)) return imports[name];
    if (name === "next/server") return nextMock;
    if (name === "node:crypto") return require("node:crypto");
    if (name === "@/lib/service-schedule") return loadWebModule("lib/service-schedule.ts", imports);
    if (name === "@/lib/security" || name === "./security") {
      return loadWebModule("lib/security.ts", imports);
    }
    if (name === "@/lib/constants") {
      return loadWebModule("lib/constants.ts", imports);
    }
    if (name === "@/lib/admin-settings") {
      return loadWebModule("lib/admin-settings.ts", imports);
    }
    if (name === "@/lib/admin-catalog") {
      return loadWebModule("lib/admin-catalog.ts", imports);
    }
    if (name === "@/lib/pricing-helpers") {
      return loadWebModule("lib/pricing-helpers.ts", imports);
    }
    if (name === "@/lib/mappers") {
      return loadWebModule("lib/mappers.ts", imports);
    }
    if (name === "@/lib/dead-letter") {
      return loadWebModule("lib/dead-letter.ts", imports);
    }
    if (name === "@/lib/ai-shared") {
      return loadWebModule("lib/ai-shared.ts", imports);
    }
    if (name === "@/lib/health-score") {
      return loadWebModule("lib/health-score.ts", imports);
    }
    if (name === "@/lib/dispatch-matching") {
      return loadWebModule("lib/dispatch-matching.ts", imports);
    }
    if (name === "./location") {
      return loadWebModule("lib/location.ts", imports);
    }
    if (name === "@/public/osm/coverage") {
      return require(resolve(WEB_ROOT, "public/osm/coverage.js"));
    }
    if (name === "@/public/osm/zones") {
      return require(resolve(WEB_ROOT, "public/osm/zones.js"));
    }
    throw new Error(`Unexpected import in ${file}: ${name}`);
  };

  vm.runInNewContext(compiled, {
    exports: mod.exports,
    module: mod,
    require: req,
    console: { error() {}, warn() {}, log() {} },
    process,
    URL,
    Headers,
    Buffer,
    TextEncoder,
    Set,
    Map,
    Promise,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Math,
    Date,
    RegExp,
    Error,
    File: globalThis.File,
    FormData: globalThis.FormData,
    Blob: globalThis.Blob,
  });
  return mod.exports;
}

module.exports = {
  WEB_ROOT,
  createNextResponseMock,
  createSupabaseMock,
  loadWebModule,
};
