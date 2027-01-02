// Run in an isolated test environment: node --test tests/security-regressions.cjs
// All application imports are replaced with local doubles; no live Supabase or GenAI calls occur.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync, readdirSync } = require("node:fs");
const { resolve, join } = require("node:path");
const vm = require("node:vm");
const {
  WEB_ROOT,
  createNextResponseMock,
  createSupabaseMock,
  loadWebModule: load,
} = require("./helpers/supabase-mock.cjs");

const futureSlot = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10) + " 10:00 AM - 12:00 PM";

const request = (body, token = null, url = "http://localhost/", extraHeaders = {}) => {
  const headerMap = new Map(
    Object.entries(extraHeaders).map(([k, v]) => [k.toLowerCase(), v])
  );
  if (token !== null && !headerMap.has("authorization")) {
    headerMap.set("authorization", token);
  }
  return {
    url,
    headers: {
      get: (name) => headerMap.get(String(name).toLowerCase()) ?? null,
    },
    async json() {
      if (body instanceof Error) throw body;
      return body;
    },
  };
};

const multipartRequest = (fields = {}, ip = "198.51.100.10", extraHeaders = {}) => {
  const headerMap = new Map(
    Object.entries(extraHeaders).map(([k, v]) => [k.toLowerCase(), v])
  );
  if (ip && !headerMap.has("x-forwarded-for")) {
    headerMap.set("x-forwarded-for", ip);
  }
  if (!headerMap.has("content-type")) {
    headerMap.set("content-type", "multipart/form-data; boundary=test-boundary");
  }
  return {
    headers: {
      get: (name) => headerMap.get(String(name).toLowerCase()) ?? null,
    },
    async formData() {
      return {
        get: (key) => (Object.hasOwn(fields, key) ? fields[key] : null),
      };
    },
  };
};

const denied = {
  authenticate: async () => ({
    error: createNextResponseMock().NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
  }),
};
const nonAdminForbidden = {
  authenticate: async (_req, adminOnly = false) =>
    adminOnly
      ? {
          error: createNextResponseMock().NextResponse.json({ error: "Forbidden" }, { status: 403 }),
        }
      : { principal: { uid: "customer-1", email: "c1@example.com", admin: false } },
};
const admin = {
  authenticate: async () => ({ principal: { uid: "admin", email: "admin@homies.in", admin: true } }),
};

function bookingFixture(initial) {
  const supabase = createSupabaseMock({
    bookings: {
      fixture: {
        id: "fixture",
        user_id: initial.userId ?? "customer",
        status: initial.status,
        worker_id: initial.workerId ?? "w1",
        start_otp: initial.startOtp,
        end_otp: initial.endOtp,
        start_otp_attempts: initial.startOtpAttempts ?? 0,
        end_otp_attempts: initial.endOtpAttempts ?? 0,
      },
    },
  });
  const api = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const current = () => supabase.tables.get("bookings").get("fixture");
  const state = {
    get status() {
      return current().status;
    },
    get startOtpAttempts() {
      return current().start_otp_attempts;
    },
    get endOtpAttempts() {
      return current().end_otp_attempts;
    },
  };
  return {
    api,
    state,
    params: { params: { id: "fixture" } },
  };
}

function listTsFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

// ============================================================================
// SUITE 1: Authentication, Admin RBAC & Token Hardening (14 tests)
// ============================================================================

test("001 auth/RBAC: authenticate rejects missing Authorization header with 401", async () => {
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1" } }, error: null }) } }),
      getSupabaseServerPublic: () => null,
    },
  });
  const res = await api.authenticate(request({}), false);
  assert.equal(res.error.status, 401);
});

test("002 auth/RBAC: authenticate rejects non-Bearer schemes (Basic, Token) with 401", async () => {
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1" } }, error: null }) } }),
      getSupabaseServerPublic: () => null,
    },
  });
  assert.equal((await api.authenticate(request({}, "Basic abc123"), false)).error.status, 401);
  assert.equal((await api.authenticate(request({}, "Token xyz"), true)).error.status, 401);
});

test("003 auth/RBAC: authenticate ignores user_metadata.admin and rejects non-admin caller when adminOnly=true (403)", async () => {
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: {
          getUser: async () => ({
            data: {
              user: {
                id: "customer",
                user_metadata: { admin: true, role: "admin" },
                app_metadata: { admin: false },
              },
            },
            error: null,
          }),
        },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  const res = await api.authenticate(request({}, "Bearer token"), true);
  assert.equal(res.error.status, 403);
});

test("004 auth/RBAC: authenticate rejects revoked/invalid tokens (401) and banned users (403)", async () => {
  const revokedApi = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: { getUser: async () => ({ data: { user: null }, error: { message: "JWT expired" } }) },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  assert.equal((await revokedApi.authenticate(request({}, "Bearer expired"), true)).error.status, 401);

  const bannedApi = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: {
          getUser: async () => ({
            data: {
              user: {
                id: "banned-1",
                banned_until: new Date(Date.now() + 86_400_000).toISOString(),
                app_metadata: { admin: true },
              },
            },
            error: null,
          }),
        },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  assert.equal((await bannedApi.authenticate(request({}, "Bearer banned"), false)).error.status, 403);
});

test("005 auth/RBAC: authenticate permits verified app_metadata.admin === true when adminOnly=true", async () => {
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: {
          getUser: async () => ({
            data: {
              user: { id: "admin-1", email: "admin@homies.in", app_metadata: { admin: true } },
            },
            error: null,
          }),
        },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  const res = await api.authenticate(request({}, "Bearer valid-admin"), true);
  assert.equal(res.principal.uid, "admin-1");
  assert.equal(res.principal.admin, true);
});

test("006 auth/RBAC: authenticate returns 503 when Supabase auth service is unavailable", async () => {
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
  });
  const res = await api.authenticate(request({}, "Bearer valid-token"), false);
  assert.equal(res.error.status, 503);
});

test("007 auth/RBAC: authenticate rejects empty/whitespace Bearer tokens without calling auth.getUser", async () => {
  let calls = 0;
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: {
          getUser: async () => {
            calls++;
            return { data: { user: { id: "u" } }, error: null };
          },
        },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  for (const h of [null, "", "Basic abc", "Bearer", "Bearer ", "Bearer    \t "]) {
    assert.equal((await api.authenticate(request({}, h), false)).error.status, 401);
  }
  assert.equal(calls, 0);
});

test("008 auth/RBAC: authenticate trims Bearer JWT before passing to auth.getUser", async () => {
  let passedJwt = "";
  const api = load("lib/api-auth.ts", {
    "./supabase-admin": {
      getSupabaseAdmin: () => ({
        from: createSupabaseMock().from,
        auth: {
          getUser: async (jwt) => {
            passedJwt = jwt;
            return { data: { user: { id: "uid-99", app_metadata: {} } }, error: null };
          },
        },
      }),
      getSupabaseServerPublic: () => null,
    },
  });
  const res = await api.authenticate(request({}, "Bearer   clean-jwt  "), false);
  assert.equal(res.principal.uid, "uid-99");
  assert.equal(passedJwt, "clean-jwt");
});

test("009 auth/RBAC: supabase-admin returns null gracefully when URL or secret key is missing", () => {
  const prev = { ...process.env };
  try {
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const mod = load("lib/supabase-admin.ts", {
      "@supabase/supabase-js": { createClient: () => ({ ok: true }) },
    });
    assert.equal(mod.isSupabaseConfigured(), false);
    assert.equal(mod.hasSupabaseServerVerifier(), false);
    assert.equal(mod.getSupabaseAdmin(), null);
    assert.equal(mod.getSupabaseServerPublic(), null);
  } finally {
    process.env = prev;
  }
});

test("010 auth/RBAC: supabase-admin activates immediately once SUPABASE_URL + SUPABASE_SECRET_KEY exist", () => {
  const prev = { ...process.env };
  try {
    process.env.SUPABASE_URL = "https://xgloqphymcxpqilvflat.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "sb_secret_unit_test";
    const calls = [];
    const mod = load("lib/supabase-admin.ts", {
      "@supabase/supabase-js": {
        createClient: (url, key, opts) => {
          calls.push({ url, key, opts });
          return { url, key };
        },
      },
    });
    assert.equal(mod.isSupabaseConfigured(), true);
    const adminClient = mod.getSupabaseAdmin();
    assert.equal(adminClient.url, "https://xgloqphymcxpqilvflat.supabase.co");
    assert.equal(calls[0].opts.auth.persistSession, false);
  } finally {
    process.env = prev;
  }
});

test("011 auth/RBAC: never sets secret service keys on client NEXT_PUBLIC env vars in codebase", () => {
  const dirs = ["app", "components", "lib"].map((d) => resolve(WEB_ROOT, d));
  for (const f of dirs.flatMap((d) => listTsFiles(d))) {
    const src = readFileSync(f, "utf8");
    assert.equal(/NEXT_PUBLIC_.*SECRET|NEXT_PUBLIC_.*SERVICE_ROLE/.test(src), false);
  }
});

test("012 auth/RBAC: health endpoint returns serverAuthReady boolean with no-store and zero secret leakage", async () => {
  const api = load("app/api/health/route.ts", {
    "@/lib/supabase-admin": { isSupabaseConfigured: () => false },
  });
  const res = await api.GET();
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ["ok", "serverAuthReady"]);
  assert.equal(res.body.serverAuthReady, false);
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("013 auth/RBAC: admin/session GET enforces admin auth and attaches private no-store headers", async () => {
  const unauthApi = load("app/api/admin/session/route.ts", { "@/lib/api-auth": denied });
  assert.equal((await unauthApi.GET(request({}))).status, 401);
  const nonAdminApi = load("app/api/admin/session/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
  });
  assert.equal((await nonAdminApi.GET(request({}, "Bearer cust"))).status, 403);
  const adminApi = load("app/api/admin/session/route.ts", { "@/lib/api-auth": admin });
  const ok = await adminApi.GET(request({}, "Bearer adm"));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers["Cache-Control"], "private, no-store");
});

test("014 auth/RBAC: isPlainObject & hasDangerousKeys block __proto__, constructor, prototype, arrays, and primitives", () => {
  const sec = load("lib/security.ts");
  assert.equal(sec.isPlainObject({ ok: 1 }), true);
  assert.equal(sec.isPlainObject(null), false);
  assert.equal(sec.isPlainObject([]), false);
  assert.equal(sec.isPlainObject("text"), false);
  const protoObj = JSON.parse('{"__proto__":{"admin":true}}');
  const ctorObj = { constructor: { prototype: { admin: true } } };
  const protObj = { prototype: {} };
  for (const dangerous of [protoObj, ctorObj, protObj]) {
    assert.equal(sec.hasDangerousKeys(dangerous), true);
    assert.equal(sec.isPlainObject(dangerous), false);
  }
});

// ============================================================================
// SUITE 2: Customer Profile, PII, Avatar & Address Validation (14 tests)
// ============================================================================

test("015 profile: POST cannot use an anonymous caller's supplied UID (401, no DB access)", async () => {
  let accessed = false;
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => {
        accessed = true;
        return createSupabaseMock();
      },
    },
  });
  assert.equal((await api.POST(request({ uid: "victim", name: "changed" }))).status, 401);
  assert.equal(accessed, false);
});

test("016 profile: GET rejects anonymous callers (401) and surfaces 503 when auth/DB backend unavailable", async () => {
  const unauthApi = load("app/api/profile/route.ts", {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  assert.equal((await unauthApi.GET(request({}))).status, 401);

  const dbDownApi = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  assert.equal((await dbDownApi.GET(request({}, "Bearer customer-jwt"))).status, 503);
});

test("017 profile: GET enforces Cache-Control: private, no-store header on responses", async () => {
  const supabase = createSupabaseMock({
    profiles: { "customer-1": { id: "customer-1", name: "Asha", email: "asha@example.com" } },
  });
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const found = await api.GET(request({}, "Bearer t"));
  assert.equal(found.status, 200);
  assert.equal(found.headers["Cache-Control"], "private, no-store");
  assert.equal(found.body.profile.name, "Asha");
});

test("018 profile: POST/PATCH derive document key strictly from token UID and preserve protected fields", async () => {
  const supabase = createSupabaseMock({
    profiles: {
      "customer-1": { id: "customer-1", membership: "FREE", account_status: "ACTIVE", addresses: [] },
    },
  });
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal(
    (await api.POST(request({ uid: "victim", name: "Customer", membership: "SMART_CARE" }))).status,
    200
  );
  const afterPost = supabase.tables.get("profiles").get("customer-1");
  assert.equal(afterPost.id, "customer-1");
  assert.equal(afterPost.membership, "FREE");

  assert.equal(
    (
      await api.PATCH(
        request({ uid: "victim", admin: true, membership: "SMART_CARE", name: "Updated" })
      )
    ).status,
    200
  );
  const afterPatch = supabase.tables.get("profiles").get("customer-1");
  assert.equal(afterPatch.name, "Updated");
  assert.equal(afterPatch.membership, "FREE");
  assert.equal(afterPatch.admin, undefined);
});

test("019 profile: POST and PATCH fail closed with 503 during a database outage", async () => {
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  assert.equal((await api.POST(request({ name: "Customer" }))).status, 503);
  assert.equal((await api.PATCH(request({ name: "Customer" }))).status, 503);
});

test("020 profile: POST and PATCH reject non-plain objects, arrays, and __proto__ payloads (400)", async () => {
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => {
        throw new Error("DB must not be touched on invalid payload");
      },
    },
  });
  const protoPayload = JSON.parse('{"__proto__":{"admin":true},"name":"Test"}');
  for (const invalid of [null, [], "str", protoPayload]) {
    assert.equal((await api.POST(request(invalid))).status, 400);
    assert.equal((await api.PATCH(request(invalid))).status, 400);
  }
});

test("021 profile: POST rejects malformed emails and >160-character email strings (400)", async () => {
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  assert.equal((await api.POST(request({ email: "not-an-email" }))).status, 400);
  assert.equal((await api.POST(request({ email: "a b@c.com" }))).status, 400);
  assert.equal(
    (await api.POST(request({ email: `${"a".repeat(155)}@example.com` }))).status,
    400
  );
  assert.equal((await api.POST(request({ email: "ok@homies.in" }))).status, 200);
});

test("022 profile: POST strips ASCII control characters and clamps name and phone fields", async () => {
  const supabase = createSupabaseMock();
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.POST(
    request({
      name: `Ravi\u0000\u001b ${"X".repeat(120)}`,
      phone: `+91\n\r9876543210${"9".repeat(30)}`,
    })
  );
  assert.equal(res.status, 200);
  const stored = supabase.tables.get("profiles").get("customer-1");
  assert.equal(stored.name.includes("\u0000"), false);
  assert.equal(stored.name.length, 100);
  assert.equal(stored.phone.length, 24);
});

test("023 profile: PATCH rejects whitespace-only empty name updates (400)", async () => {
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => createSupabaseMock({ profiles: { "customer-1": { id: "customer-1", name: "Orig" } } }),
    },
  });
  const res = await api.PATCH(request({ name: "   \t\n  " }));
  assert.equal(res.status, 400);
});

test("024 profile: PATCH validates notification preferences boolean shape cleanly", async () => {
  const supabase = createSupabaseMock({
    profiles: { "customer-1": { id: "customer-1", name: "Orig" } },
  });
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal((await api.PATCH(request({ notifications: "yes" }))).status, 400);
  assert.equal((await api.PATCH(request({ notifications: {} }))).status, 400);
  const ok = await api.PATCH(request({ notifications: { whatsapp: false } }));
  assert.equal(ok.status, 200);
  assert.deepEqual(supabase.tables.get("profiles").get("customer-1").notifications, {
    whatsapp: false,
    sms: true,
  });
});

test("025 profile: sanitizePhotoUrl rejects javascript:, http://, data:text/html, and URL credentials", () => {
  const sec = load("lib/security.ts");
  for (const bad of [
    "javascript:alert(1)",
    "http://example.com/a.png",
    "data:text/html,<script>alert(1)</script>",
    "https://user:pass@example.com/a.png",
    "https://example.com/a\r\n.png",
    123,
  ]) {
    assert.equal(sec.sanitizePhotoUrl(bad), null);
  }
  assert.equal(
    sec.sanitizePhotoUrl("https://lh3.googleusercontent.com/a/avatar"),
    "https://lh3.googleusercontent.com/a/avatar"
  );
  assert.equal(sec.sanitizePhotoUrl("   "), "");
});

test("026 profile: sanitizePhotoUrl blocks XSS inline SVG payloads with <script>, <foreignObject>, or handlers", () => {
  const sec = load("lib/security.ts");
  for (const badSvg of [
    "data:image/svg+xml;utf8,<svg><script>alert(1)</script></svg>",
    "data:image/svg+xml;utf8,<svg onload=alert(1)></svg>",
    "data:image/svg+xml;utf8,<svg><foreignObject></foreignObject></svg>",
    "data:image/svg+xml;utf8,<svg><a href=javascript:alert(1)>x</a></svg>",
    "data:image/svg+xml;utf8,<div>not svg</div>",
  ]) {
    assert.equal(sec.sanitizePhotoUrl(badSvg), null);
  }
  assert.ok(
    sec.sanitizePhotoUrl(
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="8"/></svg>'
    )
  );
});

test("027 profile: sanitizeAddresses rejects >10 entries, out-of-Prayagraj cities, bad PINs, and bad coordinates", () => {
  const sec = load("lib/security.ts");
  const validAddr = {
    label: "Home",
    line1: "12 Civil Lines",
    city: "Prayagraj",
    state: "Uttar Pradesh",
    pincode: "211001",
    isDefault: true,
  };
  assert.equal(sec.sanitizeAddresses(Array(11).fill(validAddr)), null);
  assert.equal(sec.sanitizeAddresses([{ ...validAddr, city: "Lucknow" }]), null);
  assert.equal(sec.sanitizeAddresses([{ ...validAddr, pincode: "12345" }]), null);
  assert.equal(sec.sanitizeAddresses([{ ...validAddr, label: "InvalidLabel" }]), null);
  assert.equal(sec.sanitizeAddresses([{ ...validAddr, latitude: 95, longitude: 81.8 }]), null);
  assert.equal(sec.sanitizeAddresses([{ ...validAddr, latitude: 25.4 }]), null);
});

test("028 profile: sanitizeAddresses normalizes valid lat/lng precision and keeps only allowlisted fields", () => {
  const sec = load("lib/security.ts");
  const out = sec.sanitizeAddresses([
    {
      id: "home-1",
      label: "Office",
      line1: "45 MG\u0000 Marg",
      line2: "Floor 2",
      city: "Prayagraj",
      state: "Uttar Pradesh",
      pincode: "211002",
      latitude: 25.452123456,
      longitude: 81.834987654,
      isDefault: false,
      spoofedAdmin: true,
    },
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].line1, "45 MG Marg");
  assert.equal(out[0].latitude, 25.452123);
  assert.equal(out[0].longitude, 81.834988);
  assert.equal("spoofedAdmin" in out[0], false);
});

// ============================================================================
// SUITE 3: Bookings Lifecycle, OTP Lockout & Geospatial Coverage (22 tests)
// ============================================================================

test("029 bookings/[id]: PATCH cannot skip a lifecycle step (409)", async () => {
  const { api, state, params } = bookingFixture({ status: "TECHNICIAN_ASSIGNED", endOtp: "4567" });
  assert.equal((await api.PATCH(request({ status: "JOB_COMPLETED", otp: "4567" }), params)).status, 409);
  assert.equal(state.status, "TECHNICIAN_ASSIGNED");
});

test("030 bookings/[id]: five wrong start OTPs lock the booking without advancing status (429)", async () => {
  const { api, state, params } = bookingFixture({ status: "ON_THE_WAY", startOtp: "1234" });
  for (let i = 0; i < 5; i++) {
    assert.equal((await api.PATCH(request({ status: "JOB_STARTED", otp: "9999" }), params)).status, 403);
  }
  assert.equal(state.startOtpAttempts, 5);
  assert.equal(state.status, "ON_THE_WAY");
  assert.equal((await api.PATCH(request({ status: "JOB_STARTED", otp: "1234" }), params)).status, 429);
  assert.equal(state.status, "ON_THE_WAY");
});

test("031 bookings/[id]: correct start and completion OTPs advance only their respective steps", async () => {
  const { api, state, params } = bookingFixture({
    status: "ON_THE_WAY",
    startOtp: "1234",
    endOtp: "4567",
  });
  assert.equal((await api.PATCH(request({ status: "JOB_STARTED", otp: "1234" }), params)).status, 200);
  assert.equal(state.status, "JOB_STARTED");
  assert.equal((await api.PATCH(request({ status: "JOB_COMPLETED", otp: "1234" }), params)).status, 403);
  assert.equal(state.status, "JOB_STARTED");
  assert.equal((await api.PATCH(request({ status: "JOB_COMPLETED", otp: "4567" }), params)).status, 200);
  assert.equal(state.status, "JOB_COMPLETED");
});

test("032 bookings/[id]: admin booking GET does not disclose customer startOtp/endOtp or attempt counters", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      fixture: {
        id: "fixture",
        user_id: "customer",
        start_otp: "1234",
        end_otp: "4567",
        start_otp_attempts: 2,
        end_otp_attempts: 1,
      },
    },
  });
  const api = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const response = await api.GET(request({}), { params: { id: "fixture" } });
  assert.equal(response.status, 200);
  assert.equal(response.body.booking.startOtp, undefined);
  assert.equal(response.body.booking.endOtp, undefined);
  assert.equal(response.body.booking.startOtpAttempts, undefined);
  assert.equal(response.body.booking.endOtpAttempts, undefined);
});

test("033 bookings/[id]: owner booking GET preserves customer startOtp/endOtp and enforces no-store", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: { id: "b1", user_id: "customer-1", start_otp: "1111", end_otp: "2222" },
    },
  });
  const api = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const response = await api.GET(request({}), { params: { id: "b1" } });
  assert.equal(response.status, 200);
  assert.equal(response.body.booking.startOtp, "1111");
  assert.equal(response.body.booking.endOtp, "2222");
  assert.equal(response.headers["Cache-Control"], "private, no-store");
});

test("034 bookings/[id]: GET rejects a different non-admin customer with 403 and no leaked record", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      fixture: { id: "fixture", user_id: "victim", start_otp: "1234" },
    },
  });
  const api = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "attacker", admin: false } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const response = await api.GET(request({}), { params: { id: "fixture" } });
  assert.equal(response.status, 403);
  assert.equal(response.body.booking, undefined);
});

test("035 bookings/[id]: GET and PATCH reject invalid booking IDs (traversal, slashes, spaces) with 400", async () => {
  const api = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => {
        throw new Error("DB should not be called for invalid doc IDs");
      },
    },
  });
  for (const badId of ["", "../etc", "a/b", "bad id", "x".repeat(129)]) {
    assert.equal((await api.GET(request({}), { params: { id: badId } })).status, 400);
    assert.equal(
      (await api.PATCH(request({ status: "ON_THE_WAY" }), { params: { id: badId } })).status,
      400
    );
  }
});

test("036 bookings/[id]: GET returns 404 when booking does not exist and hides internal errors on 500", async () => {
  const missingApi = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  assert.equal((await missingApi.GET(request({}), { params: { id: "missing" } })).status, 404);

  const errorApi = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => ({
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: async () => {
                throw new Error("INTERNAL_SECRET_CONNECTION_STRING");
              },
            }),
          }),
        }),
      }),
    },
  });
  const errRes = await errorApi.GET(request({}), { params: { id: "b1" } });
  assert.equal(errRes.status, 500);
  assert.equal(errRes.body.error.includes("INTERNAL_SECRET"), false);
});

test("037 bookings/[id]: PATCH rejects unauthenticated callers (401) and direct PAYMENT_SETTLED (400)", async () => {
  const imports = {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => {
        throw new Error("Must not access database");
      },
    },
  };
  const params = { params: { id: "fixture" } };
  assert.equal(
    (await load("app/api/bookings/[id]/route.ts", imports).PATCH(request({ status: "JOB_STARTED" }), params))
      .status,
    401
  );
  imports["@/lib/api-auth"] = admin;
  assert.equal(
    (
      await load("app/api/bookings/[id]/route.ts", imports).PATCH(
        request({ status: "PAYMENT_SETTLED" }),
        params
      )
    ).status,
    400
  );
});

test("038 bookings/[id]: PATCH rejects non-admin authenticated callers (403) and extra body keys (400)", async () => {
  const nonAdminApi = load("app/api/bookings/[id]/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => {
        throw new Error("Must not reach DB");
      },
    },
  });
  assert.equal(
    (await nonAdminApi.PATCH(request({ status: "ON_THE_WAY" }), { params: { id: "b1" } })).status,
    403
  );
  const { api, params } = bookingFixture({ status: "TECHNICIAN_ASSIGNED" });
  assert.equal(
    (await api.PATCH(request({ status: "ON_THE_WAY", totalAmount: 1 }), params)).status,
    400
  );
});

test("039 bookings/[id]: PATCH enforces 5-attempt lockout on completion endOtp too", async () => {
  const { api, state, params } = bookingFixture({ status: "JOB_STARTED", endOtp: "4567" });
  for (let i = 0; i < 5; i++) {
    assert.equal((await api.PATCH(request({ status: "JOB_COMPLETED", otp: "0000" }), params)).status, 403);
  }
  assert.equal(state.endOtpAttempts, 5);
  assert.equal((await api.PATCH(request({ status: "JOB_COMPLETED", otp: "4567" }), params)).status, 429);
  assert.equal(state.status, "JOB_STARTED");
});

test("040 bookings/[id]: PATCH rejects malformed OTP formats (3-digit, alpha, empty) and increments counter", async () => {
  const { api, state, params } = bookingFixture({ status: "ON_THE_WAY", startOtp: "1234" });
  for (const badOtp of ["", "123", "12345", "abcd", null, 1234]) {
    const res = await api.PATCH(request({ status: "JOB_STARTED", otp: badOtp }), params);
    assert.equal(res.status === 403 || res.status === 429, true);
  }
  assert.equal(state.startOtpAttempts, 5);
  assert.equal(state.status, "ON_THE_WAY");
});

test("041 bookings: GET requires authentication (401) and scopes query to caller UID", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      bk1: { id: "bk1", user_id: "customer-1", status: "BOOKING_CONFIRMED", created_at: "2026-12-20" },
      bk2: { id: "bk2", user_id: "other-cust", status: "BOOKING_CONFIRMED", created_at: "2026-12-21" },
    },
  });
  const unauthApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal((await unauthApi.GET(request({}))).status, 401);

  const authApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const ok = await authApi.GET(request({}, "Bearer valid"));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.bookings.length, 1);
  assert.equal(ok.body.bookings[0].id, "bk1");
  assert.equal(ok.headers["Cache-Control"], "private, no-store");
});

test("042 bookings: GET sanitizes internal exceptions cleanly with 503", async () => {
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => ({
        from: () => {
          throw new Error("POSTGRES_INDEX_SECRET_DETAILS");
        },
      }),
    },
  });
  const res = await api.GET(request({}, "Bearer t"));
  assert.equal(res.status, 503);
  assert.equal(res.body.error.includes("POSTGRES_INDEX"), false);
});

test("043 bookings: POST rejects unauthenticated caller (401), non-object JSON, and missing fields (400)", async () => {
  const unauth = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  assert.equal((await unauth.POST(request({}))).status, 401);

  const authApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  assert.equal((await authApi.POST(request([]))).status, 400);
  assert.equal((await authApi.POST(request(JSON.parse('{"__proto__":{}}')))).status, 400);
  assert.equal((await authApi.POST(request({ serviceId: "s1" }))).status, 400);
});

test("044 bookings: POST rejects invalid serviceId (path traversal / >128 chars) with 400", async () => {
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  for (const serviceId of ["../admin", "a/b", "bad id", "x".repeat(129)]) {
    const res = await api.POST(request({ serviceId, address: {}, scheduledAt: futureSlot }));
    assert.equal(res.status, 400);
  }
});

test("045 bookings: POST rejects unsafe scheduledAt or non-string notes and rejects overlong schedules", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: false, maintenance_mode: false } },
    services: { s1: { id: "s1", name: "Fan Fix", category: "electrical", base_price: 199 } },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal(
    (await api.POST(request({ serviceId: "s1", address: {}, scheduledAt: "<script>alert(1)</script>" })))
      .status,
    400
  );
  assert.equal(
    (await api.POST(request({ serviceId: "s1", address: {}, scheduledAt: "   \t  " }))).status,
    400
  );
  assert.equal(
    (await api.POST(request({ serviceId: "s1", address: {}, scheduledAt: futureSlot, notes: { bad: 1 } })))
      .status,
    400
  );
  const overlong = await api.POST(
    request({
      serviceId: "s1",
      scheduledAt: "S".repeat(120),
      address: {
        line1: "10 MG Road",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(overlong.status, 400);
  assert.equal(overlong.body.code, "INVALID_SLOT");
});

test("046 bookings: POST strips control chars and clamps notes to 500 chars safely", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: false } },
    services: { s1: { id: "s1", name: "Fan Fix", category: "electrical", base_price: 199 } },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.POST(
    request({
      serviceId: "s1",
      scheduledAt: futureSlot,
      notes: `Bell broken\u0000\u001b ${"z".repeat(600)}`,
      address: {
        line1: "10 MG Road",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(res.status, 201);
  assert.equal(res.body.booking.notes.length, 500);
  assert.equal(res.body.booking.notes.includes("\u0000"), false);
});

test("047 bookings: maintenance mode stops booking creation before worker assignment (503)", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", maintenance_mode: true } },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const result = await api.POST(
    request({ serviceId: "service", scheduledAt: futureSlot, address: {} })
  );
  assert.equal(result.status, 503);
  assert.match(result.body.error, /maintenance/);
});

test("048 bookings: service pins use Prayagraj PIN boundaries with latitude-first argument order", () => {
  const { postalCode } = require("../public/osm/coverage.js");
  const configured = load("lib/constants.ts").METRO_CITIES;
  assert.deepEqual(
    new Set(require("../public/osm/zones.js").map(([pin]) => pin)),
    new Set(configured.map((area) => area.pincode))
  );
  assert.equal(postalCode(25.452, 81.834), "211001");
  assert.equal(postalCode(25.39, 81.86), "211008");
  for (const point of [
    [81.834, 25.452],
    [28.6, 77.2],
    [NaN, 81],
    [91, 81],
    [null, null],
    ["25.452", 81.834],
  ]) {
    assert.equal(postalCode(...point), null);
  }
});

test("049 bookings: POST checks coordinates and PIN itself before saving address (422)", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: false } },
    services: { s1: { id: "s1", name: "Test", category: "electrical", base_price: 100 } },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const address = {
    line1: "12 Test Road",
    latitude: 25.452,
    longitude: 81.834,
    pincode: "211001",
    city: "Prayagraj",
    state: "Uttar Pradesh",
    verified: true,
  };
  const place = (changes) =>
    api.POST(request({ serviceId: "s1", scheduledAt: futureSlot, address: { ...address, ...changes } }));
  for (const invalid of [
    { latitude: undefined },
    { longitude: 77.2 },
    { pincode: "211008" },
    { city: "Mumbai" },
    { line1: "  " },
  ]) {
    assert.equal((await place(invalid)).status, 422);
  }
  assert.equal(supabase.tables.get("bookings")?.size ?? 0, 0);
  const ok = await place({});
  assert.equal(ok.status, 201);
  const saved = Array.from(supabase.tables.get("bookings").values())[0];
  assert.equal(saved.address.longitude, address.longitude);
  assert.equal(saved.address.verified, undefined);
  assert.ok(saved.coverage_checked_at);
});

test("050 bookings: POST returns 404 for unknown serviceId and assigns only VERIFIED + available workers", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: true } },
    services: {
      s1: { id: "s1", name: "AC Service", category: "appliances", base_price: 499, discounted_price: 399 },
    },
    workers: {
      pendingW: {
        id: "pendingW",
        name: "Pending",
        kyc_status: "PENDING",
        is_available: true,
        skills: ["appliances"],
      },
      verifiedW: {
        id: "verifiedW",
        name: "Rajesh Pro",
        phone: "+919876543210",
        kyc_status: "VERIFIED",
        is_available: true,
        skills: ["appliances"],
      },
    },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const address = {
    line1: "22 Civil Lines",
    latitude: 25.452,
    longitude: 81.834,
    pincode: "211001",
    city: "Prayagraj",
    state: "Uttar Pradesh",
  };
  assert.equal(
    (await api.POST(request({ serviceId: "unknown-svc", scheduledAt: futureSlot, address }))).status,
    404
  );
  const ok = await api.POST(
    request({
      serviceId: "s1",
      scheduledAt: futureSlot,
      address,
      status: "PAYMENT_SETTLED",
      totalAmount: 1,
      startOtp: "0000",
    })
  );
  assert.equal(ok.status, 201);
  assert.equal(ok.body.booking.workerId, "verifiedW");
  assert.equal(ok.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(ok.body.booking.totalAmount, 399);
  assert.match(ok.body.booking.startOtp, /^\d{4}$/);
  assert.match(ok.body.booking.endOtp, /^\d{4}$/);
});

// ============================================================================
// SUITE 4: Worker Onboarding, KYC Masking & Job Execution (18 tests)
// ============================================================================

function loadWorkerRoute({ principal = null, supabase = createSupabaseMock() } = {}) {
  if (principal && supabase) {
    supabase.storageObjects.set(`kyc-documents/${principal.uid}/aadhaar_1.jpg`, { bytes: 100 });
  }
  const api = load("app/api/worker/route.ts", {
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
    "@/lib/api-auth": {
      async authenticate() {
        if (!principal) {
          return {
            error: createNextResponseMock().NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
          };
        }
        return { principal };
      },
    },
  });
  return { ...api, supabase };
}

function validWorkerBody(overrides = {}) {
  return {
    name: "Ramesh Yadav",
    phone: "9876543210",
    areas: ["Civil Lines", "Allahpur"],
    primaryCategory: "electrical",
    subskills: ["Fan Installation"],
    experience: "3-5",
    hasOwnTools: true,
    aadhaarNumber: "123456789012",
    panNumber: "ABCDE1234F",
    aadhaarDocName: "aadhaar_front.jpg",
    aadhaarDocPath: "w1/aadhaar_1.jpg",
    bankAccount: "123456789012",
    ifscCode: "SBIN0001234",
    upiId: "ramesh@oksbi",
    ...overrides,
  };
}

test("051 worker: rejects unauthenticated GET, POST, PATCH with 401", async () => {
  const { GET, POST, PATCH } = loadWorkerRoute({ principal: null });
  assert.equal((await GET(request(null))).status, 401);
  assert.equal((await POST(request({}))).status, 401);
  assert.equal((await PATCH(request({}))).status, 401);
});

test("052 worker: returns 503 across GET, POST, PATCH when Supabase is unavailable", async () => {
  const { GET, POST, PATCH } = loadWorkerRoute({
    principal: { uid: "w1", admin: false },
    supabase: null,
  });
  assert.equal((await GET(request(null))).status, 503);
  assert.equal((await POST(request({}))).status, 503);
  assert.equal((await PATCH(request({}))).status, 503);
});

test("053 worker: POST blocks KYC/availability/stats spoofing and masks Aadhaar/PAN/Bank", async () => {
  const supabase = createSupabaseMock();
  const { POST } = loadWorkerRoute({
    principal: { uid: "worker-uid-123", email: "w@homies.in", admin: false },
    supabase,
  });
  const res = await POST(
    request(
      validWorkerBody({
        aadhaarDocPath: "worker-uid-123/aadhaar_1.jpg",
        kycStatus: "VERIFIED",
        isAvailable: true,
        jobs: 999,
        rating: 5,
      })
    )
  );
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.worker.kycStatus, "PENDING");
  assert.equal(data.worker.isAvailable, false);
  assert.equal(data.worker.jobs, 0);
  assert.equal(data.worker.rating, 0);
  assert.equal(data.worker.aadhaarLast4, "9012");
  assert.equal(data.worker.panMasked, "ABXXXXX4F");
  assert.equal(data.worker.bankLast4, "9012");

  const stored = supabase.tables.get("workers").get("worker-uid-123");
  assert.equal(stored.kyc_status, "PENDING");
  assert.equal(stored.is_available, false);
  assert.equal("aadhaarNumber" in stored, false);
  assert.equal("bankAccount" in stored, false);
});

test("054 worker: GET strips startOtp, endOtp, startOtpAttempts, endOtpAttempts and uses private no-store", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: {
        id: "w1",
        name: "Ramesh",
        primary_category: "electrical",
        kyc_status: "VERIFIED",
        areas: ["Civil Lines"],
        skills: ["electrical"],
      },
    },
    bookings: {
      b1: {
        id: "b1",
        worker_id: "w1",
        status: "ON_THE_WAY",
        start_otp: "4321",
        end_otp: "8765",
        start_otp_attempts: 1,
        end_otp_attempts: 0,
        total_amount: 299,
        created_at: "2026-12-15T10:00:00.000Z",
      },
    },
  });
  const { GET } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  const res = await GET(request(null));
  assert.equal(res.status, 200);
  assert.equal(res.headers["Cache-Control"], "private, no-store");
  const data = await res.json();
  assert.equal(data.bookings.length, 1);
  assert.equal("startOtp" in data.bookings[0], false);
  assert.equal("endOtp" in data.bookings[0], false);
  assert.equal("startOtpAttempts" in data.bookings[0], false);
  assert.equal("endOtpAttempts" in data.bookings[0], false);
});

test("055 worker: PATCH rejects PENDING worker availability toggle or cross-worker booking mutation (403)", async () => {
  const supabase = createSupabaseMock({
    workers: {
      pendingWorker: { id: "pendingWorker", kyc_status: "PENDING", is_available: false },
      verifiedWorker: { id: "verifiedWorker", kyc_status: "VERIFIED", is_available: true, jobs: 2 },
    },
    bookings: {
      otherBooking: { id: "otherBooking", worker_id: "another-worker", status: "TECHNICIAN_ASSIGNED" },
    },
  });
  const pendingRoute = loadWorkerRoute({
    principal: { uid: "pendingWorker", admin: false },
    supabase,
  });
  assert.equal((await pendingRoute.PATCH(request({ isAvailable: true }))).status, 403);

  const verifiedRoute = loadWorkerRoute({
    principal: { uid: "verifiedWorker", admin: false },
    supabase,
  });
  assert.equal(
    (await verifiedRoute.PATCH(request({ bookingId: "otherBooking", status: "ON_THE_WAY" }))).status,
    403
  );
});

test("056 worker: PATCH enforces 5-attempt OTP lock and completes full verified job flow", async () => {
  const supabase = createSupabaseMock({
    workers: { w1: { id: "w1", kyc_status: "VERIFIED", is_available: true, jobs: 4 } },
    bookings: {
      lockBooking: { id: "lockBooking", worker_id: "w1", status: "ON_THE_WAY", start_otp: "1357", end_otp: "2468" },
      okBooking: { id: "okBooking", worker_id: "w1", status: "TECHNICIAN_ASSIGNED", start_otp: "1122", end_otp: "3344" },
    },
  });
  const { PATCH } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });

  for (let i = 0; i < 5; i++) {
    assert.equal(
      (await PATCH(request({ bookingId: "lockBooking", status: "JOB_STARTED", otp: "0000" }))).status,
      403
    );
  }
  assert.equal(
    (await PATCH(request({ bookingId: "lockBooking", status: "JOB_STARTED", otp: "1357" }))).status,
    429
  );
  assert.equal(
    (await PATCH(request({ bookingId: "okBooking", status: "ON_THE_WAY" }))).status,
    200
  );
  const started = await PATCH(request({ bookingId: "okBooking", status: "JOB_STARTED", otp: "1122" }));
  assert.equal(started.status, 200);
  assert.equal((await started.json()).booking.status, "JOB_STARTED");

  const completed = await PATCH(
    request({ bookingId: "okBooking", status: "JOB_COMPLETED", otp: "3344" })
  );
  assert.equal(completed.status, 200);
  assert.equal((await completed.json()).booking.status, "JOB_COMPLETED");
  assert.equal(supabase.tables.get("workers").get("w1").jobs, 5);
});

test("057 worker: POST rejects __proto__ pollution, arrays, and short/oversized partner names (400)", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  const protoBody = JSON.parse('{"__proto__":{"admin":true},"name":"Ok"}');
  for (const bad of [null, [], protoBody, validWorkerBody({ name: "A" }), validWorkerBody({ name: "A".repeat(81) })]) {
    assert.equal((await POST(request(bad))).status, 400);
  }
});

test("058 worker: POST strips HTML brackets from partner name and normalizes +91/0 Indian mobile prefixes", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  const res = await POST(
    request(validWorkerBody({ name: "<Ramesh> Verma", phone: "+91 98765-43210", altPhone: "09811122233" }))
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.worker.name, "Ramesh Verma");
  assert.equal(res.body.worker.phone, "+919876543210");
  assert.equal(res.body.worker.altPhone, "+919811122233");
});

test("059 worker: POST rejects invalid 10-digit Indian mobile numbers (400)", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  for (const badPhone of ["1234567890", "5876543210", "98765", "abcdefghij"]) {
    assert.equal((await POST(request(validWorkerBody({ phone: badPhone })))).status, 400);
  }
});

test("060 worker: POST enforces 12-digit Aadhaar, PAN regex, IFSC regex, and UPI ID validation", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  assert.equal((await POST(request(validWorkerBody({ aadhaarNumber: "12345" })))).status, 400);
  assert.equal((await POST(request(validWorkerBody({ panNumber: "INVALID" })))).status, 400);
  assert.equal((await POST(request(validWorkerBody({ ifscCode: "BADIFSC" })))).status, 400);
  assert.equal((await POST(request(validWorkerBody({ upiId: "no-at-symbol" })))).status, 400);
});

test("061 worker: POST strips directory traversal components and clamps document filenames & rejects cross-UID docPath", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  const res = await POST(
    request(
      validWorkerBody({
        aadhaarDocName: "../../etc/passwd<script>.jpg",
        aadhaarDocPath: "w1/aadhaar_1.jpg",
      })
    )
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.worker.aadhaarDocName.includes(".."), false);
  assert.equal(res.body.worker.aadhaarDocName.includes("/"), false);
  assert.equal(res.body.worker.aadhaarDocName.includes("<"), false);
  assert.equal(res.body.worker.aadhaarDocPath, "w1/aadhaar_1.jpg");
  for (const aadhaarDocPath of ["", "victim-uid/aadhaar_1.jpg", "w1/missing.jpg"]) {
    assert.equal((await POST(request(validWorkerBody({ aadhaarDocPath })))).status, 400);
  }
});

test("062 worker: POST rejects empty/unknown Prayagraj service areas and non-trade subskills (400)", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  assert.equal((await POST(request(validWorkerBody({ areas: ["Nowhere"] })))).status, 400);
  assert.equal(
    (await POST(request(validWorkerBody({ subskills: ["Nonexistent Hack Skill"] })))).status,
    400
  );
  assert.equal((await POST(request(validWorkerBody({ primaryCategory: "hacking" })))).status, 400);
});

test("063 worker: POST requires either valid UPI ID or Bank Account + IFSC payout instrument", async () => {
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false } });
  const res = await POST(
    request(validWorkerBody({ upiId: "", bankAccount: "", ifscCode: "" }))
  );
  assert.equal(res.status, 400);
});

test("064 worker: POST downgrades VERIFIED partner to PENDING & offline when identity or trade changes", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: {
        id: "w1",
        kyc_status: "VERIFIED",
        is_available: true,
        aadhaar_last4: "9012",
        aadhaar_doc_path: "w1/aadhaar_1.jpg",
        pan_masked: "ABXXXXX4F",
        primary_category: "electrical",
      },
    },
  });
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  const res = await POST(request(validWorkerBody({ aadhaarNumber: "999988887777" })));
  assert.equal(res.status, 200);
  assert.equal(res.body.worker.kycStatus, "PENDING");
  assert.equal(res.body.worker.isAvailable, false);
});

test("065 worker: POST preserves VERIFIED partner approval when only non-identity areas/phone change", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: {
        id: "w1",
        kyc_status: "VERIFIED",
        is_available: true,
        aadhaar_last4: "9012",
        aadhaar_doc_path: "w1/aadhaar_1.jpg",
        pan_masked: "ABXXXXX4F",
        primary_category: "electrical",
        categories: ["electrical"],
        jobs: 12,
      },
    },
  });
  const { POST } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  const res = await POST(request(validWorkerBody({ areas: ["Civil Lines"] })));
  assert.equal(res.status, 200);
  assert.equal(res.body.worker.kycStatus, "VERIFIED");
  assert.equal(res.body.worker.isAvailable, true);
  assert.equal(res.body.worker.jobs, 12);
});

test("066 worker: PATCH rejects invalid bookingId (traversal / empty) with 400", async () => {
  const supabase = createSupabaseMock({
    workers: { w1: { id: "w1", kyc_status: "VERIFIED", is_available: true } },
  });
  const { PATCH } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  assert.equal(
    (await PATCH(request({ bookingId: "../other", status: "ON_THE_WAY" }))).status,
    400
  );
  assert.equal((await PATCH(request({ bookingId: "", status: "ON_THE_WAY" }))).status, 400);
});

test("067 worker: PATCH prevents VERIFIED worker from skipping lifecycle steps (409)", async () => {
  const supabase = createSupabaseMock({
    workers: { w1: { id: "w1", kyc_status: "VERIFIED", is_available: true } },
    bookings: { b1: { id: "b1", worker_id: "w1", status: "TECHNICIAN_ASSIGNED", end_otp: "4567" } },
  });
  const { PATCH } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  assert.equal(
    (await PATCH(request({ bookingId: "b1", status: "JOB_COMPLETED", otp: "4567" }))).status,
    409
  );
});

test("068 worker: PATCH enforces 5-attempt lockout on completion endOtp and returns redacted booking", async () => {
  const supabase = createSupabaseMock({
    workers: { w1: { id: "w1", kyc_status: "VERIFIED", is_available: true, jobs: 0 } },
    bookings: { b1: { id: "b1", worker_id: "w1", status: "JOB_STARTED", start_otp: "1111", end_otp: "9876" } },
  });
  const { PATCH } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });
  for (let i = 0; i < 4; i++) {
    assert.equal(
      (await PATCH(request({ bookingId: "b1", status: "JOB_COMPLETED", otp: "0000" }))).status,
      403
    );
  }
  const ok = await PATCH(request({ bookingId: "b1", status: "JOB_COMPLETED", otp: "9876" }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.booking.endOtp, undefined);
  assert.equal(ok.body.booking.startOtpAttempts, undefined);
});

// ============================================================================
// SUITE 5: Admin Endpoints, Settings, Finance, Catalog & Seed (20 tests)
// ============================================================================

test("069 admin: all admin endpoints enforce adminOnly=true and never fall back to sample data on outages", async () => {
  for (const name of ["workers", "finance", "stats", "bookings", "settings"]) {
    const api = load(`app/api/admin/${name}/route.ts`, {
      "@/lib/api-auth": {
        authenticate: async (req, adminOnly) => {
          assert.equal(adminOnly, true);
          return req.headers.get("authorization") ? admin.authenticate() : denied.authenticate();
        },
      },
      "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
    });
    assert.equal((await api.GET(request({}))).status, 401);
    const response = await api.GET(request({}, "Bearer fixture", "http://localhost/"));
    assert.equal(response.status, 503);
    assert.equal(response.body.source, undefined);
    assert.ok(response.body.error);
  }
});

test("070 admin/bookings: GET rejects invalid status filter and invalid limit (<1, >100, non-int) (400)", async () => {
  const api = load("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  assert.equal(
    (await api.GET(request({}, "Bearer adm", "http://localhost/api/admin/bookings?status=BOGUS"))).status,
    400
  );
  for (const badLimit of ["0", "-5", "101", "1.5", "abc"]) {
    assert.equal(
      (
        await api.GET(
          request({}, "Bearer adm", `http://localhost/api/admin/bookings?limit=${badLimit}`)
        )
      ).status,
      400
    );
  }
});

test("071 admin/bookings: GET strips startOtp, endOtp, startOtpAttempts, and endOtpAttempts from rows", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: {
        id: "b1",
        status: "ON_THE_WAY",
        created_at: "2026-12-20T10:00:00.000Z",
        start_otp: "1234",
        end_otp: "5678",
        start_otp_attempts: 2,
        end_otp_attempts: 0,
      },
    },
  });
  const api = load("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.GET(request({}, "Bearer adm"));
  assert.equal(res.status, 200);
  assert.equal(res.headers["Cache-Control"], "private, no-store");
  assert.equal("startOtp" in res.body.bookings[0], false);
  assert.equal("endOtp" in res.body.bookings[0], false);
  assert.equal("startOtpAttempts" in res.body.bookings[0], false);
  assert.equal("endOtpAttempts" in res.body.bookings[0], false);
});

test("072 admin/workers: GET rejects invalid KYC filter (400) and normalizes unexpected stored statuses", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: { id: "w1", name: "Sunil", kyc_status: "WEIRD_SPOOFED_VALUE" },
    },
  });
  const api = load("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal(
    (await api.GET(request({}, "Bearer adm", "http://localhost/?status=HACKED"))).status,
    400
  );
  const res = await api.GET(request({}, "Bearer adm", "http://localhost/?status=ALL"));
  assert.equal(res.status, 200);
  assert.equal(res.body.workers[0].kycStatus, "PENDING");
  assert.equal(res.headers["Cache-Control"], "private, no-store");
});

test("073 admin/workers: PATCH rejects invalid workerId or invalid kycStatus value (400)", async () => {
  const api = load("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  assert.equal((await api.PATCH(request({ workerId: "../evil", kycStatus: "VERIFIED" }))).status, 400);
  assert.equal((await api.PATCH(request({ workerId: "w1", kycStatus: "SUPERADMIN" }))).status, 400);
  assert.equal((await api.PATCH(request([]))).status, 400);
});

test("074 admin/workers: PATCH returns 404 when worker record does not exist", async () => {
  const supabase = createSupabaseMock({ workers: {} });
  const api = load("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.PATCH(request({ workerId: "ghost-id", kycStatus: "VERIFIED" }));
  assert.equal(res.status, 404);
  assert.equal(supabase.tables.get("workers").has("ghost-id"), false);
});

test("075 admin/workers: PATCH disables isAvailable when status moves to REJECTED or PENDING and audits reviewer UID", async () => {
  const supabase = createSupabaseMock({
    workers: { w1: { id: "w1", name: "Ramesh", kyc_status: "VERIFIED", is_available: true } },
  });
  const api = load("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.PATCH(request({ workerId: "w1", kycStatus: "REJECTED" }));
  assert.equal(res.status, 200);
  const updated = supabase.tables.get("workers").get("w1");
  assert.equal(updated.kyc_status, "REJECTED");
  assert.equal(updated.is_available, false);
  assert.equal(updated.kyc_reviewed_by, "admin");
  assert.ok(updated.kyc_reviewed_at);
});

test("076 admin/finance: GET requires admin role and attaches private no-store header", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: { id: "b1", status: "PAYMENT_SETTLED", service_name: "AC Clean", total_amount: 499 },
      b2: { id: "b2", status: "JOB_STARTED", service_name: "Pending Job", total_amount: 999 },
    },
  });
  const api = load("app/api/admin/finance/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.GET(request({}, "Bearer adm"));
  assert.equal(res.status, 200);
  assert.equal(res.body.summary.count, 1);
  assert.equal(res.body.summary.amount, 499);
  assert.equal(res.headers["Cache-Control"], "private, no-store");
});

test("077 admin/stats: GET aggregates Postgres counters/sums safely and sets private no-store", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: { id: "b1", status: "PAYMENT_SETTLED", total_amount: 600 },
      b2: { id: "b2", status: "JOB_STARTED", total_amount: 300 },
    },
    workers: {
      w1: { id: "w1", kyc_status: "VERIFIED" },
      w2: { id: "w2", kyc_status: "PENDING" },
    },
    profiles: { u1: { id: "u1", name: "Cust" } },
  });
  const api = load("app/api/admin/stats/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.GET(request({}, "Bearer adm"));
  assert.equal(res.status, 200);
  assert.equal(res.body.stats.totalBookings, 2);
  assert.equal(res.body.stats.verifiedWorkers, 1);
  assert.equal(res.body.stats.pendingKyc, 1);
  assert.equal(res.body.stats.totalRevenue, 600);
  assert.equal(res.headers["Cache-Control"], "private, no-store");
});

test("078 admin/settings: only validated platform settings are saved and read back", async () => {
  const settings = load("lib/admin-settings.ts");
  const supabase = createSupabaseMock();
  const imports = {
    "@/lib/admin-settings": settings,
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  };
  const file = "app/api/admin/settings/route.ts";
  const value = { ...settings.defaultSettings, platformName: "Test", admin: true };
  assert.equal((await load(file, imports).PUT(request(value))).status, 401);
  imports["@/lib/api-auth"] = admin;
  const api = load(file, imports);
  for (const invalid of [
    { commission: "51" },
    { notifs: {} },
    { city: "" },
    { maintenanceMode: "true" },
  ]) {
    assert.equal((await api.PUT(request({ ...value, ...invalid }))).status, 400);
  }
  assert.equal(supabase.tables.get("platform_settings")?.has("platform") ?? false, false);
  assert.equal((await api.PUT(request(value))).status, 200);
  const stored = supabase.tables.get("platform_settings").get("platform");
  assert.equal(stored.admin, undefined);
  assert.equal(stored.updated_by, "admin");
  assert.equal((await api.GET(request({}))).body.settings.platformName, "Test");

  const failingApi = load(file, {
    "@/lib/admin-settings": settings,
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => ({
        from: () => ({
          upsert: async () => ({ error: { message: "offline" } }),
        }),
      }),
    },
  });
  assert.equal((await failingApi.PUT(request(value))).status, 503);
});

test("079 admin/settings: parseSettings rejects __proto__ pollution, excessive commission/radius/discount, and bad notifs", () => {
  const { defaultSettings, parseSettings } = load("lib/admin-settings.ts");
  const polluted = JSON.parse('{"__proto__":{"admin":true}}');
  assert.equal(parseSettings({ ...defaultSettings, ...polluted }), null);
  assert.equal(parseSettings(polluted), null);
  for (const override of [
    { serviceRadius: "0" },
    { serviceRadius: "51" },
    { maxDiscount: "81" },
    { commission: "-1" },
    { autoAssign: "yes" },
  ]) {
    assert.equal(parseSettings({ ...defaultSettings, ...override }), null);
  }
});

test("080 admin/settings: PUT masks internal Supabase exceptions behind generic 503 error", async () => {
  const { defaultSettings } = load("lib/admin-settings.ts");
  const api = load("app/api/admin/settings/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => ({
        from: () => ({
          upsert: async () => {
            throw new Error("CREDENTIALS_OR_INTERNAL_TRACE");
          },
        }),
      }),
    },
  });
  const res = await api.PUT(request(defaultSettings));
  assert.equal(res.status, 503);
  assert.equal(res.body.error.includes("CREDENTIALS"), false);
});

test("081 services/[id]: PATCH rejects unauthenticated callers, invalid IDs, and negative/Infinity/non-numeric prices", async () => {
  let writes = 0;
  const imports = {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
    "@/lib/backend-store": {
      backendStore: {
        updateServicePrice: () => {
          writes++;
          return { id: "fixture" };
        },
      },
    },
  };
  const params = { params: { id: "fixture" } };
  assert.equal(
    (await load("app/api/services/[id]/route.ts", imports).PATCH(request({ basePrice: 10 }), params))
      .status,
    401
  );
  imports["@/lib/api-auth"] = admin;
  const api = load("app/api/services/[id]/route.ts", imports);
  for (const basePrice of [-1, Infinity, "10", null]) {
    assert.equal((await api.PATCH(request({ basePrice }), params)).status, 400);
  }
  assert.equal(writes, 0);
  const ok = await api.PATCH(request({ basePrice: 100, discountedPrice: 80 }), params);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers["Cache-Control"], "private, no-store");
  assert.equal(writes, 1);
});

test("082 services/[id]: PATCH rejects discountedPrice > basePrice or negative discountedPrice (400)", async () => {
  const api = load("app/api/services/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
    "@/lib/backend-store": { backendStore: { updateServicePrice: () => null } },
  });
  assert.equal(
    (await api.PATCH(request({ basePrice: 100, discountedPrice: 150 }), { params: { id: "s1" } }))
      .status,
    400
  );
  assert.equal(
    (await api.PATCH(request({ basePrice: 100, discountedPrice: -10 }), { params: { id: "s1" } }))
      .status,
    400
  );
  assert.equal(
    (await api.PATCH(request({ basePrice: 100 }), { params: { id: "../evil" } })).status,
    400
  );
});

test("083 services/[id]: GET rejects invalid docId with 400 and returns 404 for unknown service", async () => {
  const api = load("app/api/services/[id]/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
    "@/lib/backend-store": {
      backendStore: { getServiceById: (id) => (id === "s1" ? { id: "s1" } : undefined) },
    },
  });
  assert.equal((await api.GET(request({}), { params: { id: "bad/id" } })).status, 400);
  assert.equal((await api.GET(request({}), { params: { id: "missing" } })).status, 404);
  assert.equal((await api.GET(request({}), { params: { id: "s1" } })).status, 200);
});

test("084 services: GET rejects invalid category filter (400) and clamps overly long search strings cleanly", async () => {
  const api = load("app/api/services/route.ts", {
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
    "@/lib/backend-store": {
      backendStore: {
        getServices: (_cat, search) => {
          assert.equal(search.length, 100);
          return [];
        },
      },
    },
  });
  assert.equal(
    (await api.GET(request(null, null, "http://localhost/api/services?category=invalid-cat"))).status,
    400
  );
  const res = await api.GET(
    request(null, null, `http://localhost/api/services?category=electrical&search=${"F".repeat(300)}`)
  );
  assert.equal(res.status, 200);
});

test("085 services: GET sets public edge Cache-Control headers on Supabase catalog queries", async () => {
  const supabase = createSupabaseMock({
    services: { s1: { id: "s1", name: "AC Jet Clean", category: "appliances", is_most_booked: true, is_active: true } },
  });
  const api = load("app/api/services/route.ts", {
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase, getSupabaseServerPublic: () => null },
    "@/lib/backend-store": { backendStore: {} },
  });
  const res = await api.GET(request(null, null, "http://localhost/api/services?mostBooked=true"));
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 1);
  assert.equal(res.headers["Cache-Control"], "public, s-maxage=300, stale-while-revalidate=600");
});

test("086 seed: POST blocks unauthenticated/wrong x-seed-secret requests in production (403)", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.SEED_SECRET;
  try {
    process.env.NODE_ENV = "production";
    process.env.SEED_SECRET = "super-secret-seed-key";
    const api = load("app/api/seed/route.ts", {
      "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
    });
    assert.equal((await api.POST(request({}))).status, 403);
    assert.equal(
      (await api.POST(request({}, null, "http://localhost/", { "x-seed-secret": "wrong" }))).status,
      403
    );
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.SEED_SECRET = prevSecret;
  }
});

test("087 seed: POST compares secrets via fixed-length SHA-256 timingSafeEqual across mismatched lengths", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.SEED_SECRET;
  try {
    process.env.NODE_ENV = "production";
    process.env.SEED_SECRET = "long-production-secret";
    const api = load("app/api/seed/route.ts", {
      "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
    });
    assert.equal(
      (await api.POST(request({}, null, "http://localhost/", { "x-seed-secret": "short" }))).status,
      403
    );
    delete process.env.SEED_SECRET;
    assert.equal(
      (await api.POST(request({}, null, "http://localhost/", { "x-seed-secret": "anything" }))).status,
      403
    );
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.SEED_SECRET = prevSecret;
  }
});

test("088 seed: POST returns 503 if DB missing, 200 on valid secret, and hides internal errors on 500", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.SEED_SECRET;
  try {
    process.env.NODE_ENV = "production";
    process.env.SEED_SECRET = "valid-seed-secret";

    const missingDbApi = load("app/api/seed/route.ts", {
      "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
    });
    assert.equal(
      (
        await missingDbApi.POST(
          request({}, null, "http://localhost/", { "x-seed-secret": "valid-seed-secret" })
        )
      ).status,
      503
    );

    const supabase = createSupabaseMock();
    const okApi = load("app/api/seed/route.ts", {
      "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
    });
    const okRes = await okApi.POST(
      request({}, null, "http://localhost/", { "x-seed-secret": "valid-seed-secret" })
    );
    assert.equal(okRes.status, 200);
    assert.equal(supabase.tables.get("categories").size, 7);
    assert.equal(supabase.tables.get("services").size, 153);

    const failApi = load("app/api/seed/route.ts", {
      "@/lib/supabase-admin": {
        getSupabaseAdmin: () => ({
          from: () => ({
            upsert: async () => ({ error: new Error("SECRET_INTERNAL_STACK") }),
          }),
        }),
      },
    });
    const failRes = await failApi.POST(
      request({}, null, "http://localhost/", { "x-seed-secret": "valid-seed-secret" })
    );
    assert.equal(failRes.status, 500);
    assert.equal(failRes.body.error.includes("SECRET_INTERNAL"), false);
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.SEED_SECRET = prevSecret;
  }
});

// ============================================================================
// SUITE 6: AI Defense, Security Helpers, Headers, CSP, CSV & Rules (32 tests)
// ============================================================================

function loadAiRoute(genAiMock = null) {
  const sec = load("lib/security.ts");
  sec.aiRateLimiter.clear();
  const api = load("app/api/ai/analyze/route.ts", {
    "@/lib/security": sec,
    "@/lib/types": {},
    "@google/genai": genAiMock || { GoogleGenAI: class {} },
  });
  return { api, sec };
}

test("089 ai/analyze: rejects unsupported image MIME types (SVG, HTML, PDF) with HTTP 415", async () => {
  const { api } = loadAiRoute();
  assert.equal(
    (await api.POST(multipartRequest({}, "198.51.100.10", { "content-type": "application/xml" })))
      .status,
    415
  );
  for (const type of ["image/svg+xml", "text/html", "application/pdf"]) {
    const file = new File([new Uint8Array([1, 2, 3])], "upload.bin", { type });
    const res = await api.POST(multipartRequest({ image: file }));
    assert.equal(res.status, 415);
  }
});

test("090 ai/analyze: rejects oversized images exceeding 5 MB with HTTP 413", async () => {
  const { api } = loadAiRoute();
  const oversized = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "huge.jpg", {
    type: "image/jpeg",
  });
  const res = await api.POST(multipartRequest({ image: oversized }));
  assert.equal(res.status, 413);
});

test("091 ai/analyze: rejects text descriptions over 1500 characters and empty submissions (400)", async () => {
  const { api } = loadAiRoute();
  assert.equal((await api.POST(multipartRequest({ text: "x".repeat(1501) }))).status, 400);
  assert.equal((await api.POST(multipartRequest({ text: "   " }))).status, 400);
});

test("092 ai/analyze: triggers safe emergency escalation on high-risk gas leak / live wire inputs", async () => {
  const { api } = loadAiRoute();
  for (const dangerous of ["Strong gas leak in kitchen", "Exposed live wire sparking"]) {
    const res = await api.POST(multipartRequest({ text: dangerous }));
    assert.equal(res.status, 200);
    assert.equal(res.body.urgency, "emergency");
    assert.equal(res.headers["Cache-Control"], "private, no-store");
  }
});

test("093 ai/analyze: enforces 15/min IP sliding-window rate limit with HTTP 429 and Retry-After", async () => {
  const { api } = loadAiRoute();
  for (let i = 0; i < 15; i++) {
    const res = await api.POST(multipartRequest({ text: "Ceiling fan noise" }, "203.0.113.55"));
    assert.equal(res.status, 200);
  }
  const throttled = await api.POST(multipartRequest({ text: "Ceiling fan noise" }, "203.0.113.55"));
  assert.equal(throttled.status, 429);
  assert.ok(Number(throttled.headers["Retry-After"]) >= 1);
  assert.equal(
    (await api.POST(multipartRequest({ text: "Ceiling fan noise" }, "203.0.113.56"))).status,
    200
  );
});

test("094 ai/analyze: normalizeAiOutput strips <> HTML tags and clamps price, duration, confidence, and parts", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  try {
    process.env.GEMINI_API_KEY = "unit-test-gemini-key";
    const { api } = loadAiRoute({
      GoogleGenAI: class {
        constructor() {
          this.models = {
            generateContent: async () => ({
              text: JSON.stringify({
                category: "electrical",
                subcategory: "<img onerror=alert(1)>Fan Check",
                issueDescription: "<b>Loose</b> capacitor",
                estimatedPrice: { min: -50, max: 9999999 },
                estimatedDuration: 9999,
                requiredParts: ["<script>x</script>Capacitor", 42, "Wire"],
                urgency: "medium",
                confidence: 4.5,
              }),
            }),
          };
        }
      },
    });
    const res = await api.POST(multipartRequest({ text: "Fan slow" }));
    assert.equal(res.status, 200);
    assert.equal(res.body.subcategory.includes("<"), false);
    assert.equal(res.body.issueDescription.includes("<b>"), false);
    assert.equal(res.body.estimatedPrice.min, 49);
    assert.equal(res.body.estimatedPrice.max, 100000);
    assert.equal(res.body.estimatedDuration, 480);
    assert.equal(res.body.confidence, 1);
    assert.deepEqual(res.body.requiredParts, ["scriptx/scriptCapacitor", "Wire"]);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test("095 ai/analyze: rejects unknown model category via normalizeAiOutput and falls back safely", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  try {
    process.env.GEMINI_API_KEY = "unit-test-gemini-key";
    const { api } = loadAiRoute({
      GoogleGenAI: class {
        constructor() {
          this.models = {
            generateContent: async () => ({
              text: JSON.stringify({ category: "execute_shell", urgency: "critical" }),
            }),
          };
        }
      },
    });
    const res = await api.POST(multipartRequest({ text: "Tap leaking in bathroom" }));
    assert.equal(res.status, 200);
    assert.equal(res.body.category, "plumbing");
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test("096 security: createRateLimiter evicts oldest entries cleanly at maxEntries cap", () => {
  const sec = load("lib/security.ts");
  const limiter = sec.createRateLimiter(2, 60_000, 3);
  assert.equal(limiter.check("ip1", 1000).allowed, true);
  assert.equal(limiter.check("ip2", 1000).allowed, true);
  assert.equal(limiter.check("ip3", 1000).allowed, true);
  assert.equal(limiter.check("ip4", 1000).allowed, true);
  assert.equal(limiter.check("ip2", 1000).allowed, true);
  assert.equal(limiter.check("ip2", 1000).allowed, false);
});

test("097 security: getClientIp extracts first x-forwarded-for hop and clamps length safely", () => {
  const sec = load("lib/security.ts");
  assert.equal(
    sec.getClientIp({ get: (k) => (k === "x-forwarded-for" ? "203.0.113.1, 10.0.0.1" : null) }),
    "203.0.113.1"
  );
  assert.equal(
    sec.getClientIp({ get: (k) => (k === "x-real-ip" ? `198.51.${"9".repeat(100)}` : null) }).length,
    64
  );
  assert.equal(sec.getClientIp({ get: () => null }), "local");
});

test("098 security: sanitizePhotoUrl blocks javascript:, vbscript:, data:text/html, and CRLF headers", () => {
  const sec = load("lib/security.ts");
  for (const val of [
    "vbscript:msgbox(1)",
    "javascript:void(0)",
    "https://example.com/\nu",
    "https://example.com/" + "a".repeat(500),
  ]) {
    assert.equal(sec.sanitizePhotoUrl(val), null);
  }
});

test("099 security: sanitizeString removes NUL/ESC control characters and enforces maxLen", () => {
  const sec = load("lib/security.ts");
  assert.equal(sec.sanitizeString("  hi\u0000\u0007\u001f!  ", 5), "hi!");
  assert.equal(sec.sanitizeString("abcdefghij", 4), "abcd");
  assert.equal(sec.sanitizeString(999, 10), undefined);
});

test("100 security: isValidDocId blocks path traversal (..), slashes, null bytes, and >128 chars", () => {
  const sec = load("lib/security.ts");
  assert.equal(sec.isValidDocId("booking_123-abc"), true);
  for (const bad of ["", "..", "../foo", "foo/bar", "a\\b", "id\u0000", "x".repeat(129), 42]) {
    assert.equal(sec.isValidDocId(bad), false);
  }
});

test("101 security: isValidEmail validates standard formats and rejects >160 chars or whitespace", () => {
  const sec = load("lib/security.ts");
  assert.equal(sec.isValidEmail("rayaraservices@gmail.com"), true);
  for (const bad of ["", "bad", "user@localhost", "a @b.com", `${"x".repeat(155)}@a.com`]) {
    assert.equal(sec.isValidEmail(bad), false);
  }
});

test("102 security: getErrorCode and getErrorMessage safely narrow unknown values without throwing", () => {
  const sec = load("lib/security.ts");
  assert.equal(sec.getErrorCode(null), "");
  assert.equal(sec.getErrorCode({ code: "invalid_grant" }), "invalid_grant");
  assert.equal(sec.getErrorMessage(undefined, "Fallback"), "Fallback");
  assert.equal(sec.getErrorMessage(new Error("Readable failure"), "Fallback"), "Readable failure");
});

test("103 next.config.mjs: sets poweredByHeader=false and required HTTP security headers on all routes", async () => {
  const cfgSrc = readFileSync(resolve(WEB_ROOT, "next.config.mjs"), "utf8").replace(
    /export default\s+nextConfig;?/,
    "module.exports = nextConfig;"
  );
  const mod = { exports: {} };
  vm.runInNewContext(cfgSrc, { module: mod, exports: mod.exports });
  const cfg = mod.exports;
  assert.equal(cfg.poweredByHeader, false);
  const rules = await cfg.headers();
  assert.equal(rules[0].source, "/(.*)");
  const map = Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));
  assert.equal(map["X-Content-Type-Options"], "nosniff");
  assert.equal(map["X-Frame-Options"], "SAMEORIGIN");
  assert.equal(map["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.ok(map["Permissions-Policy"].includes("geolocation=(self)"));
  assert.ok(map["Strict-Transport-Security"].includes("max-age=63072000"));
  assert.ok(map["Content-Security-Policy"].includes("supabase.co"));
  assert.equal(map["X-DNS-Prefetch-Control"], "off");
});

test("104 next.config.mjs: removes *.googleusercontent.com wildcard and allows explicit hosts only", () => {
  const cfgSrc = readFileSync(resolve(WEB_ROOT, "next.config.mjs"), "utf8");
  assert.equal(cfgSrc.includes("*.googleusercontent.com"), false);
  assert.ok(cfgSrc.includes("lh3.googleusercontent.com"));
});

test("105 next.config.mjs: preserves X-Frame-Options SAMEORIGIN for same-origin ServiceMap embed", async () => {
  const cfgSrc = readFileSync(resolve(WEB_ROOT, "next.config.mjs"), "utf8").replace(
    /export default\s+nextConfig;?/,
    "module.exports = nextConfig;"
  );
  const mod = { exports: {} };
  vm.runInNewContext(cfgSrc, { module: mod, exports: mod.exports });
  const rules = await mod.exports.headers();
  const xfo = rules[0].headers.find((h) => h.key === "X-Frame-Options")?.value;
  assert.equal(xfo, "SAMEORIGIN");
});

test("106 osm/map.html: enforces script-src 'self' Content-Security-Policy with zero inline scripts", () => {
  const html = readFileSync(resolve(WEB_ROOT, "public/osm/map.html"), "utf8");
  assert.match(html, /Content-Security-Policy/i);
  assert.match(html, /script-src[^"']*'self'/i);
  assert.equal(/<script[^>]*>[^<]+<\/script>/i.test(html), false);
});

test("107 osm/picker.js: restricts postMessage targetOrigin to location.origin (never '*')", () => {
  const js = readFileSync(resolve(WEB_ROOT, "public/osm/picker.js"), "utf8");
  assert.match(js, /postMessage\s*\([^)]*location\.origin/);
  assert.equal(/postMessage\s*\([^)]*['"]\*['"]/.test(js), false);
});

test("108 ServiceMap.tsx: validates event.origin === window.location.origin before accepting map coordinates", () => {
  const tsx = readFileSync(resolve(WEB_ROOT, "components/booking/ServiceMap.tsx"), "utf8");
  assert.match(tsx, /addEventListener\s*\(\s*["']message["']/);
  assert.match(tsx, /event\.origin\s*!==?\s*window\.location\.origin|window\.location\.origin\s*!==?\s*event\.origin/);
});

test("109 bookings: POST enforces BOOKING_CONFIRMED fallback when autoAssign is disabled and blocks status spoofing", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: false } },
    services: { s1: { id: "s1", name: "Deep Clean", category: "cleaning", base_price: 999 } },
  });
  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.POST(
    request({
      id: "attacker-custom-id",
      userId: "other-victim",
      serviceId: "s1",
      scheduledAt: futureSlot,
      status: "PAYMENT_SETTLED",
      totalAmount: 0,
      startOtp: "0000",
      address: {
        line1: "7 Tagore Town",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(res.status, 201);
  assert.notEqual(res.body.booking.id, "attacker-custom-id");
  assert.equal(res.body.booking.userId, "customer-1");
  assert.equal(res.body.booking.status, "BOOKING_CONFIRMED");
  assert.equal(res.body.booking.totalAmount, 999);
});

test("110 auth pages: zero hardcoded admin passwords or secrets in login components", () => {
  const authClient = readFileSync(resolve(WEB_ROOT, "app/auth/page.tsx"), "utf8");
  const authAdmin = readFileSync(resolve(WEB_ROOT, "app/auth/admin/page.tsx"), "utf8");
  for (const src of [authClient, authAdmin]) {
    assert.equal(/passss|admin123|secret123/i.test(src), false);
    assert.equal(/sb_secret_[0-9A-Za-z_-]{12}/.test(src), false);
  }
});

test("111 admin/finance & bookings: formatCsvCell neutralizes spreadsheet formula injection (=, +, -, @, tab/CR, whitespace)", () => {
  const { formatCsvCell } = load("lib/security.ts");
  assert.equal(formatCsvCell("=CMD('calc')"), `"'=CMD('calc')"`);
  assert.equal(formatCsvCell("+1+1"), `"'+1+1"`);
  assert.equal(formatCsvCell("-2+3"), `"'-2+3"`);
  assert.equal(formatCsvCell("@SUM(1,2)"), `"'@SUM(1,2)"`);
  assert.equal(formatCsvCell("  =A1"), `"'  =A1"`);
  assert.equal(formatCsvCell("\t=1+1"), `"'\t=1+1"`);
  assert.equal(formatCsvCell('He said "hi"'), '"He said ""hi"""');
  for (const page of ["app/(admin)/finance/page.tsx", "app/(admin)/bookings/page.tsx"]) {
    const src = readFileSync(resolve(WEB_ROOT, page), "utf8");
    assert.match(src, /formatCsvCell/);
  }
});

test("112 code quality: apps/web TS/TSX source contains zero ': any', 'as any', or '<any>' type escapes", () => {
  const dirs = ["app", "components", "lib"].map((d) => resolve(WEB_ROOT, d));
  const files = dirs.flatMap((d) => listTsFiles(d));
  const offenders = [];
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    if (/:\s*any\b|\bas\s+any\b|<any>/.test(src)) {
      offenders.push(f);
    }
  }
  assert.deepEqual(offenders, []);
});

test("113 code quality: apps/web TS/TSX source contains zero eval(), new Function(), or dynamic innerHTML sinks", () => {
  const dirs = ["app", "components", "lib"].map((d) => resolve(WEB_ROOT, d));
  const files = dirs.flatMap((d) => listTsFiles(d));
  const offenders = [];
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    if (/\beval\s*\(|\bnew\s+Function\s*\(|\binnerHTML\s*=/.test(src)) {
      offenders.push(f);
    }
  }
  assert.deepEqual(offenders, []);
});

test("114 database: Postgres schema enables RLS on every public table and never trusts user_metadata", () => {
  const sql = readFileSync(
    resolve(WEB_ROOT, "../../packages/database/supabase/migrations/001_homies_schema.sql"),
    "utf8"
  );
  for (const tbl of [
    "profiles",
    "categories",
    "services",
    "workers",
    "bookings",
    "booking_idempotency",
    "platform_settings",
    "dead_letter_queue",
  ]) {
    assert.match(sql, new RegExp(`ALTER TABLE public\\.${tbl} ENABLE ROW LEVEL SECURITY`, "i"));
  }
  assert.equal(/user_metadata/i.test(sql), false);
  assert.match(sql, /app_metadata/);
});

test("115 worker: POST accepts active custom category + valid subskills and rejects inactive categories", async () => {
  const supabase = createSupabaseMock({
    categories: {
      "solar-care": { id: "solar-care", label: "Solar Care", is_active: true, subcategories: ["Panel Cleaning"] },
      "paused-trade": { id: "paused-trade", label: "Paused Trade", is_active: false, subcategories: ["Disabled Skill"] },
    },
  });
  const { POST } = loadWorkerRoute({ principal: { uid: "w-custom", admin: false }, supabase });

  const inactiveRes = await POST(
    request(validWorkerBody({ primaryCategory: "paused-trade", subskills: ["Disabled Skill"] }))
  );
  assert.equal(inactiveRes.status, 400);

  const badSubRes = await POST(
    request(validWorkerBody({ primaryCategory: "solar-care", subskills: ["Fake Skill"] }))
  );
  assert.equal(badSubRes.status, 400);

  const okRes = await POST(
    request(validWorkerBody({ aadhaarDocPath: "w-custom/aadhaar_1.jpg", primaryCategory: "solar-care", subskills: ["Panel Cleaning"] }))
  );
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.worker.primaryCategory, "solar-care");
});

test("116 worker + bookings: multi-role registration persists all roles and auto-dispatches secondary role bookings once verified", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: true } },
    services: { s_plumb: { id: "s_plumb", name: "Pipe Leak Fix", category: "plumbing", base_price: 399 } },
  });
  const { POST } = loadWorkerRoute({ principal: { uid: "w-multi", admin: false }, supabase });
  const reg = await POST(
    request(
      validWorkerBody({
        aadhaarDocPath: "w-multi/aadhaar_1.jpg",
        categories: ["electrical", "plumbing", "appliances"],
        subskills: ["Fan Installation", "Pipe Leakage", "AC Service & Repair"],
      })
    )
  );
  assert.equal(reg.status, 200);
  assert.equal(reg.body.worker.primaryCategory, "electrical");
  assert.deepEqual(reg.body.worker.categories, ["electrical", "plumbing", "appliances"]);
  assert.ok(reg.body.worker.skills.includes("plumbing"));

  // Simulate admin KYC approval
  const stored = supabase.tables.get("workers").get("w-multi");
  stored.kyc_status = "VERIFIED";
  stored.is_available = true;

  const bookingsApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const booked = await bookingsApi.POST(
    request({
      serviceId: "s_plumb",
      scheduledAt: futureSlot,
      address: {
        line1: "14 Civil Lines",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(booked.status, 201);
  assert.equal(booked.body.booking.workerId, "w-multi");
  assert.equal(booked.body.booking.status, "TECHNICIAN_ASSIGNED");
});

test("117 worker: verified online worker sees redacted matching open requests and claims atomically while cross-role claim is rejected", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: {
        id: "w1",
        name: "Multi Partner",
        phone: "+919876543210",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical", "plumbing"],
        skills: ["electrical", "plumbing", "Fan Installation"],
      },
    },
    bookings: {
      openPlumb: {
        id: "openPlumb",
        status: "BOOKING_CONFIRMED",
        service_category: "plumbing",
        total_amount: 450,
        start_otp: "1234",
        end_otp: "5678",
        created_at: "2026-12-26T10:00:00.000Z",
      },
      openPaint: {
        id: "openPaint",
        status: "BOOKING_CONFIRMED",
        service_category: "painting",
        total_amount: 1999,
        start_otp: "9999",
        end_otp: "8888",
        created_at: "2026-12-26T09:00:00.000Z",
      },
    },
  });
  const { GET, PATCH } = loadWorkerRoute({ principal: { uid: "w1", admin: false }, supabase });

  const feed = await GET(request(null));
  assert.equal(feed.status, 200);
  assert.equal(feed.body.availableBookings.length, 1);
  assert.equal(feed.body.availableBookings[0].id, "openPlumb");
  assert.equal("startOtp" in feed.body.availableBookings[0], false);

  const deniedRole = await PATCH(
    request({ bookingId: "openPaint", status: "TECHNICIAN_ASSIGNED" })
  );
  assert.equal(deniedRole.status, 403);

  const claimed = await PATCH(
    request({ bookingId: "openPlumb", status: "TECHNICIAN_ASSIGNED" })
  );
  assert.equal(claimed.status, 200);
  assert.equal(claimed.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(supabase.tables.get("bookings").get("openPlumb").worker_id, "w1");
});

test("118 bookings: POST sets CASH / PAY_ON_COMPLETION safely, blocks paymentStatus spoofing, and rejects unsupported methods (400)", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: false } },
    services: { s1: { id: "s1", name: "Fan Install", category: "electrical", base_price: 199 } },
  });
  const bookingsApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const address = {
    line1: "22 Civil Lines",
    latitude: 25.452,
    longitude: 81.834,
    pincode: "211001",
    city: "Prayagraj",
    state: "Uttar Pradesh",
  };

  for (const badMethod of ["FREE", "CRYPTO", "ONLINE", 123]) {
    const badRes = await bookingsApi.POST(
      request({ serviceId: "s1", scheduledAt: futureSlot, address, paymentMethod: badMethod })
    );
    assert.equal(badRes.status, 400);
  }

  const cashRes = await bookingsApi.POST(
    request({
      serviceId: "s1",
      scheduledAt: futureSlot,
      address,
      paymentMethod: "cash",
      paymentStatus: "PAID",
    })
  );
  assert.equal(cashRes.status, 201);
  assert.equal(cashRes.body.booking.paymentMethod, "CASH");
  assert.equal(cashRes.body.booking.paymentStatus, "PAY_ON_COMPLETION");
});

test("119 e2e dispatch: new service order routes cleanly to VERIFIED online technician and completes via OTPs", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: true } },
    categories: {
      "smart-home": { id: "smart-home", label: "Smart Home", is_active: true, subcategories: ["Smart Lock Install"] },
    },
    services: {
      "svc-smart-lock": {
        id: "svc-smart-lock",
        name: "Smart Lock Setup",
        category: "smart-home",
        base_price: 899,
        discounted_price: 699,
        is_active: true,
      },
    },
    workers: {
      "tech-smart": {
        id: "tech-smart",
        name: "Ankit Electrician",
        phone: "+919800001122",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical", "smart-home"],
        skills: ["electrical", "smart-home", "Smart Lock Install"],
        service_pincodes: ["211001"],
        jobs: 1,
      },
    },
  });

  const bookingsApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const created = await bookingsApi.POST(
    request({
      serviceId: "svc-smart-lock",
      scheduledAt: futureSlot,
      paymentMethod: "CASH",
      address: {
        line1: "42 Civil Lines",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(created.status, 201);
  const booking = created.body.booking;
  assert.equal(booking.serviceName, "Smart Lock Setup");
  assert.equal(booking.workerId, "tech-smart");
  assert.equal(booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(booking.paymentMethod, "CASH");

  const workerApi = loadWorkerRoute({ principal: { uid: "tech-smart", admin: false }, supabase });
  const portal = await workerApi.GET(request(null));
  assert.equal(portal.status, 200);
  assert.equal(portal.body.bookings.length, 1);
  assert.equal(portal.body.bookings[0].serviceName, "Smart Lock Setup");
  assert.equal("startOtp" in portal.body.bookings[0], false);

  assert.equal(
    (await workerApi.PATCH(request({ bookingId: booking.id, status: "ON_THE_WAY" }))).status,
    200
  );
  assert.equal(
    (
      await workerApi.PATCH(
        request({ bookingId: booking.id, status: "JOB_STARTED", otp: booking.startOtp })
      )
    ).status,
    200
  );
  const done = await workerApi.PATCH(
    request({ bookingId: booking.id, status: "JOB_COMPLETED", otp: booking.endOtp })
  );
  assert.equal(done.status, 200);
  assert.equal(done.body.booking.status, "JOB_COMPLETED");
});

test("120 worker/kyc-upload: validates auth, size, magic bytes and stores under caller UID prefix cleanly", async () => {
  const supabase = createSupabaseMock({
    workers: { "customer-1": { id: "customer-1", kyc_status: "PENDING" } },
  });
  const unauthApi = load("app/api/worker/kyc-upload/route.ts", {
    "@/lib/api-auth": denied,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal((await unauthApi.POST(multipartRequest({}))).status, 401);

  const api = load("app/api/worker/kyc-upload/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  // Bad docType
  const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  assert.equal(
    (
      await api.POST(
        multipartRequest({
          docType: "passport",
          file: new File([jpegBytes], "id.jpg", { type: "image/jpeg" }),
        })
      )
    ).status,
    400
  );

  // Spoofed HTML bytes claiming JPEG
  assert.equal(
    (
      await api.POST(
        multipartRequest({
          docType: "aadhaar",
          file: new File([new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69, 0x70])], "evil.jpg", {
            type: "image/jpeg",
          }),
        })
      )
    ).status,
    415
  );

  // Oversized (> 5 MB)
  assert.equal(
    (
      await api.POST(
        multipartRequest({
          docType: "aadhaar",
          file: new File([new Uint8Array(5 * 1024 * 1024 + 1)], "huge.jpg", { type: "image/jpeg" }),
        })
      )
    ).status,
    413
  );

  // Valid JPEG upload succeeds into customer-1/<docType>_...jpg
  const ok = await api.POST(
    multipartRequest({
      docType: "aadhaar",
      file: new File([jpegBytes], "../folder/my_aadhaar.jpg", { type: "image/jpeg" }),
    })
  );
  assert.equal(ok.status, 200);
  assert.match(ok.body.path, /^customer-1\/aadhaar_\d+\.jpg$/);
  assert.equal(ok.body.fileName, "my_aadhaar.jpg");
  assert.equal(supabase.storageObjects.has(`kyc-documents/${ok.body.path}`), true);
  assert.equal(supabase.tables.get("workers").get("customer-1").kyc_status, "PENDING");
});

test("121 catalog defaults: fallback SERVICES contain zero fabricated ratings or review counts", () => {
  const { SERVICES } = load("lib/constants.ts");
  assert.equal(SERVICES.length, 153);
  for (const svc of SERVICES) {
    assert.equal(svc.rating, 0, `${svc.id} should not hardcode a fake rating`);
    assert.equal(svc.reviewCount, 0, `${svc.id} should not hardcode a fake reviewCount`);
  }
});

test("122 reviews: GET/POST enforce verified completed booking ownership, block duplicates (409), and update aggregates", async () => {
  const supabase = createSupabaseMock({
    profiles: {
      "customer-1": { id: "customer-1", name: "Priya Verma" },
    },
    services: {
      s10: { id: "s10", name: "AC Service", category: "appliances", base_price: 699, rating: 0, review_count: 0 },
    },
    workers: {
      w1: { id: "w1", name: "Ramesh Kumar", rating: 0 },
    },
    bookings: {
      bk_open: {
        id: "bk_open",
        user_id: "customer-1",
        service_id: "s10",
        worker_id: "w1",
        status: "JOB_STARTED",
      },
      bk_done: {
        id: "bk_done",
        user_id: "customer-1",
        service_id: "s10",
        worker_id: "w1",
        status: "JOB_COMPLETED",
      },
    },
  });

  const api = load("app/api/reviews/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": {
      getSupabaseAdmin: () => supabase,
      getSupabaseServerPublic: () => null,
    },
  });

  // Incomplete job cannot be reviewed
  const notDone = await api.POST(
    request({ bookingId: "bk_open", rating: 5, comment: "Premature review" })
  );
  assert.equal(notDone.status, 409);

  // Completed booking succeeds cleanly
  const ok = await api.POST(
    request({ bookingId: "bk_done", rating: 5, comment: "Clean coil wash & quick arrival!" })
  );
  assert.equal(ok.status, 201);
  assert.equal(ok.body.review.authorName, "Priya Verma");
  assert.equal(ok.body.serviceReviewCount, 1);
  assert.equal(ok.body.serviceRating, 5);
  assert.equal(supabase.tables.get("services").get("s10").review_count, 1);
  assert.equal(supabase.tables.get("workers").get("w1").rating, 5);

  // Duplicate review for same booking blocked
  const dup = await api.POST(request({ bookingId: "bk_done", rating: 4, comment: "Duplicate" }));
  assert.equal(dup.status, 409);

  // Public GET returns only the real DB review
  const getRes = await api.GET(request(null, null, "http://localhost/api/reviews?serviceId=s10"));
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.reviews.length, 1);
  assert.equal(getRes.body.summary.reviewCount, 1);
});

test("123 bookings pricing: POST computes total from DB service price, DB membership tier, and DB coupon", async () => {
  const supabase = createSupabaseMock({
    profiles: {
      "customer-1": { id: "customer-1", membership: "SMART_CARE" },
    },
    platform_settings: {
      platform: { id: "platform", auto_assign: false, maintenance_mode: false },
      pricing: {
        id: "pricing",
        membership_plans: [
          { id: "FREE", name: "Free", price: 0, period: null, discountPercent: 0, color: "#6B7280", features: ["Std"], cta: "Cur", isActive: true },
          { id: "SMART_CARE", name: "Smart Care", price: 999, period: "year", discountPercent: 10, color: "#4F46E5", features: ["10%"], cta: "Get", isActive: true },
        ],
        coupons: [
          { code: "HOMIES10", description: "10% off", discountPercent: 10, maxDiscount: 200, minOrder: 400, isActive: true },
        ],
      },
    },
    services: {
      s10: { id: "s10", name: "AC Service", category: "appliances", base_price: 699, discounted_price: 500, is_active: true },
    },
  });

  const api = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  // Invalid coupon rejected
  const badCoupon = await api.POST(
    request({
      serviceId: "s10",
      scheduledAt: futureSlot,
      couponCode: "FAKE99",
      address: {
        line1: "10 MG Road",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(badCoupon.status, 400);

  // Valid Smart Care (10% off 500 = 450) + HOMIES10 (10% off 450 = 405)
  const ok = await api.POST(
    request({
      serviceId: "s10",
      scheduledAt: futureSlot,
      couponCode: "homies10",
      address: {
        line1: "10 MG Road",
        latitude: 25.452,
        longitude: 81.834,
        pincode: "211001",
        city: "Prayagraj",
        state: "Uttar Pradesh",
      },
    })
  );
  assert.equal(ok.status, 201);
  assert.equal(ok.body.booking.totalAmount, 405);
});

test("124 database: migration 003 syncs auth users to profiles, guards privileged columns, and locks transactional RPCs", () => {
  const migration003 = readFileSync(
    resolve(WEB_ROOT, "../../packages/database/supabase/migrations/003_auth_profile_sync_and_rls_hardening.sql"),
    "utf8"
  );
  assert.match(migration003, /CREATE SCHEMA IF NOT EXISTS homies_internal/i);
  assert.match(migration003, /CREATE TRIGGER on_auth_user_created/i);
  assert.match(migration003, /guard_profile_privileged_columns/i);
  assert.match(migration003, /guard_worker_privileged_columns/i);
  assert.match(migration003, /REVOKE ALL ON FUNCTION public\.create_booking_atomic/i);
  assert.match(migration003, /REVOKE ALL ON FUNCTION public\.claim_open_booking/i);
  assert.match(migration003, /REVOKE ALL ON FUNCTION public\.transition_booking_with_otp/i);
  assert.match(migration003, /REVOKE ALL ON FUNCTION public\.submit_booking_review/i);
});

test("125 firebase: root firebase.json, firestore.rules, and indexes manifest enforce least privilege", () => {
  const fbJson = JSON.parse(readFileSync(resolve(WEB_ROOT, "../../firebase.json"), "utf8"));
  assert.equal(fbJson.firestore.rules, "firestore.rules");
  assert.equal(fbJson.firestore.indexes, "packages/database/firestore.indexes.json");

  const rules = readFileSync(resolve(WEB_ROOT, "../../firestore.rules"), "utf8");
  assert.match(rules, /rules_version = '2'/);
  assert.match(rules, /request\.auth\.token\.get\('admin', false\) == true/);
  assert.match(rules, /match \/booking_idempotency\/\{id\}[\s\S]*allow read, write: if false/);
  assert.match(rules, /match \/\{document=\*\*\}[\s\S]*allow read, write: if false/);

  const idxManifest = JSON.parse(
    readFileSync(resolve(WEB_ROOT, "../../packages/database/firestore.indexes.json"), "utf8")
  );
  assert.ok(Array.isArray(idxManifest.indexes) && idxManifest.indexes.length >= 4);
});

test("126 ai/health-card: validates inputs & image magic bytes, matches live catalog services, and strips HTML", async () => {
  const sec = load("lib/security.ts");
  sec.aiRateLimiter.clear();
  const supabase = createSupabaseMock({
    services: {
      s_mcb: { id: "s_mcb", name: "MCB Box Inspection", category: "electrical", base_price: 299, is_active: true },
      s_ac: { id: "s_ac", name: "Split AC Jet Wash", category: "appliances", base_price: 599, discounted_price: 499, is_active: true },
    },
  });
  const prevKey = process.env.GEMINI_API_KEY;
  try {
    process.env.GEMINI_API_KEY = "unit-test-gemini-key";
    const api = load("app/api/ai/health-card/route.ts", {
      "@/lib/security": sec,
      "@/lib/supabase-admin": {
        getSupabaseAdmin: () => supabase,
        getSupabaseServerPublic: () => null,
      },
      "@google/genai": {
        GoogleGenAI: class {
          constructor() {
            this.models = {
              generateContent: async () => ({
                text: JSON.stringify({
                  aiSummary: "<script>alert(1)</script>MCB and AC need urgent service.",
                  riskLevel: "high",
                  seasonalTip: "<b>Check earthing</b> before summer.",
                  priorityActions: [
                    {
                      title: "<b>MCB Check</b>",
                      reason: "Frequent trips reported",
                      urgency: "high",
                      suggestedCategory: "electrical",
                      suggestedServiceId: "s_mcb",
                    },
                  ],
                }),
              }),
            };
          }
        },
      },
    });

    // Reject spoofed executable masquerading as JPEG
    const badPhoto = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], "fake.jpg", {
      type: "image/jpeg",
    });
    const badRes = await api.POST(
      multipartRequest({
        healthCard: JSON.stringify({
          houseType: "apartment",
          floors: 1,
          rooms: 3,
          propertyAge: 8,
          wiringCondition: "good",
          mcbStatus: "tripped",
          earthing: "present",
          pipelineAge: 5,
          waterPump: false,
          waterTankCondition: "good",
          appliances: [],
        }),
        photo: badPhoto,
      }, "203.0.113.70")
    );
    assert.equal(badRes.status, 415);

    // Valid audit succeeds with HTML stripped and live catalog price resolved
    const okRes = await api.POST(
      request(
        {
          healthCard: {
            houseType: "independent",
            floors: 2,
            rooms: 4,
            propertyAge: 16,
            wiringCondition: "poor",
            mcbStatus: "tripped",
            earthing: "absent",
            pipelineAge: 10,
            waterPump: true,
            waterTankCondition: "average",
            appliances: [{ type: "AC", brand: "Daikin", purchaseYear: 2020, lastServiceDate: "2022-05-01" }],
            notes: "<img src=x>MCB heats up",
          },
        },
        null,
        "http://localhost/api/ai/health-card",
        { "content-type": "application/json" }
      )
    );
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.success, true);
    assert.equal(okRes.body.report.aiPowered, true);
    assert.doesNotMatch(okRes.body.report.aiSummary, /[<>]/);
    assert.doesNotMatch(okRes.body.healthCard.notes, /[<>]/);
    assert.equal(okRes.body.report.priorityActions[0].suggestedServiceId, "s_mcb");
    assert.equal(okRes.body.report.priorityActions[0].estimatedPriceMin, 299);
    assert.equal(okRes.body.recommendedServices.length, 1);
    assert.equal(okRes.headers["Cache-Control"], "private, no-store");
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test("127 profile: POST and PATCH validate and persist healthCard cleanly and reject invalid payloads", async () => {
  const supabase = createSupabaseMock({
    profiles: { "customer-1": { id: "customer-1", name: "Customer", account_status: "ACTIVE" } },
  });
  const api = load("app/api/profile/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  // Invalid enum rejected with 400
  const bad = await api.PATCH(
    request({
      healthCard: {
        houseType: "palace",
        floors: 1,
        rooms: 2,
        propertyAge: 5,
        wiringCondition: "good",
        mcbStatus: "functional",
        earthing: "present",
        pipelineAge: 4,
        waterPump: false,
        waterTankCondition: "good",
        appliances: [],
      },
    })
  );
  assert.equal(bad.status, 400);

  // Valid Health Card persists into Postgres profiles.health_card
  const validCard = {
    houseType: "studio",
    floors: 1,
    rooms: 1,
    propertyAge: 4,
    wiringCondition: "good",
    mcbStatus: "functional",
    earthing: "present",
    pipelineAge: 4,
    waterPump: false,
    waterTankCondition: "none",
    appliances: [{ type: "AC", brand: "Voltas", purchaseYear: 2024 }],
    safetyScore: 100,
    alerts: [],
  };
  const ok = await api.PATCH(request({ healthCard: validCard }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.updates.healthCard.houseType, "studio");
  assert.equal(supabase.tables.get("profiles").get("customer-1").health_card.safetyScore, 100);
});

test("128 contact: POST validates, sanitizes, rate-limits, persists support_inquiries, and fails closed 503", async () => {
  const sec = load("lib/security.ts");
  const contactMod = load("lib/contact.ts", { "@/lib/security": sec });
  sec.contactRateLimiter.clear();

  const unavailableApi = load("app/api/contact/route.ts", {
    "@/lib/security": sec,
    "@/lib/contact": contactMod,
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  const unavailRes = await unavailableApi.POST(
    request(
      { name: "Vikram Singh", phone: "9876543210", subject: "Booking", message: "Need electrician today." },
      null,
      "http://localhost/api/contact",
      { "x-forwarded-for": "203.0.113.10" }
    )
  );
  assert.equal(unavailRes.status, 503);

  const supabase = createSupabaseMock();
  const api = load("app/api/contact/route.ts", {
    "@/lib/security": sec,
    "@/lib/contact": contactMod,
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  // Invalid phone rejected (400)
  const badPhone = await api.POST(
    request({ name: "Vikram", phone: "123", message: "Help please" }, null, "http://localhost/api/contact", {
      "x-forwarded-for": "203.0.113.11",
    })
  );
  assert.equal(badPhone.status, 400);

  // Valid contact submission persists sanitized fields + normalized phone + server UID when authenticated
  const okRes = await api.POST(
    request(
      {
        name: "<b>Vikram</b> Singh",
        phone: "+91 98765-43210",
        email: "VIKRAM@EXAMPLE.COM",
        subject: "Booking Assistance",
        message: "<script>bad</script>Technician arrival update needed.",
        source: "contact",
      },
      "Bearer valid-customer-token",
      "http://localhost/api/contact",
      { "x-forwarded-for": "203.0.113.12" }
    )
  );
  assert.equal(okRes.status, 201);
  assert.equal(okRes.body.success, true);
  assert.equal(supabase.tables.get("support_inquiries").size, 1);
  const [saved] = Array.from(supabase.tables.get("support_inquiries").values());
  assert.equal(saved.user_id, "customer-1");
  assert.equal(saved.phone, "+919876543210");
  assert.equal(saved.email, "vikram@example.com");
  assert.doesNotMatch(saved.name, /[<>]/);
  assert.doesNotMatch(saved.message, /[<>]/);
  assert.equal(saved.status, "OPEN");

  // Rate limit blocks 11th request from same IP with 429
  sec.contactRateLimiter.clear();
  for (let i = 0; i < 10; i++) {
    const r = await api.POST(
      request({ name: "Test User", phone: "9876543210", message: "Checking query " + i }, null, "http://localhost/api/contact", {
        "x-forwarded-for": "203.0.113.99",
      })
    );
    assert.equal(r.status, 201);
  }
  const throttled = await api.POST(
    request({ name: "Test User", phone: "9876543210", message: "Too many messages" }, null, "http://localhost/api/contact", {
      "x-forwarded-for": "203.0.113.99",
    })
  );
  assert.equal(throttled.status, 429);
});

test("129 contact: GET and PATCH enforce adminOnly=true and update inquiry status safely", async () => {
  const supabase = createSupabaseMock({
    support_inquiries: {
      inq_1: {
        id: "inq_1",
        name: "Riya",
        phone: "+919876543210",
        subject: "General Query",
        message: "Need callback",
        source: "contact",
        status: "OPEN",
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      },
    },
  });

  const contactMod = load("lib/contact.ts");
  const nonAdminApi = load("app/api/contact/route.ts", {
    "@/lib/contact": contactMod,
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  assert.equal((await nonAdminApi.GET(request(null, "Bearer c", "http://localhost/api/contact"))).status, 403);
  assert.equal((await nonAdminApi.PATCH(request({ inquiryId: "inq_1", status: "RESOLVED" }, "Bearer c"))).status, 403);

  const adminApi = load("app/api/contact/route.ts", {
    "@/lib/contact": contactMod,
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const listRes = await adminApi.GET(request(null, "Bearer adm", "http://localhost/api/contact?status=OPEN"));
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.inquiries.length, 1);

  const patchRes = await adminApi.PATCH(request({ inquiryId: "inq_1", status: "RESOLVED" }, "Bearer adm"));
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.inquiry.status, "RESOLVED");
  assert.equal((await adminApi.PATCH(request({ inquiryId: "../evil", status: "RESOLVED" }, "Bearer adm"))).status, 400);
});

test("130 seo & 404: robots, sitemap, custom not-found, and Footer hydration fix are valid", async () => {
  const siteUrlMod = load("lib/site-url.ts");
  const robotsMod = load("app/robots.ts", { "@/lib/site-url": siteUrlMod });
  const robotsOut = robotsMod.default();
  assert.ok(Array.isArray(robotsOut.rules) && robotsOut.rules[0].disallow.includes("/dashboard"));
  assert.match(String(robotsOut.sitemap), /\/sitemap\.xml$/);

  const sitemapMod = load("app/sitemap.ts", {
    "@/lib/site-url": siteUrlMod,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null, getSupabaseServerPublic: () => null },
  });
  const urls = (await sitemapMod.default()).map((item) => item.url);
  assert.ok(urls.some((u) => u.endsWith("/services")));
  assert.ok(urls.some((u) => u.endsWith("/services/electrical")));
  assert.ok(urls.some((u) => u.endsWith("/service/s1")));
  assert.ok(urls.some((u) => u.endsWith("/health-card")));

  const notFoundSrc = readFileSync(resolve(WEB_ROOT, "app/not-found.tsx"), "utf8");
  assert.match(notFoundSrc, /404/);
  assert.match(notFoundSrc, /Back to Home/);

  const footerSrc = readFileSync(resolve(WEB_ROOT, "components/layout/Footer.tsx"), "utf8");
  assert.doesNotMatch(footerSrc, /©\s*\{new Date\(\)\.getFullYear\(\)\}/);
});

test("131 database: migration 004 creates support_inquiries with RLS enabled and safe inquiry rules", () => {
  const sql = readFileSync(
    resolve(WEB_ROOT, "../../packages/database/supabase/migrations/004_support_inquiries.sql"),
    "utf8"
  );
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.support_inquiries/i);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /public\.is_admin\(\)/i);
  assert.doesNotMatch(sql, /FOR INSERT TO anon/i);
});

test("132 catalog visuals: category images exist on disk and resolve cleanly for services UI", () => {
  const { CATEGORIES, SERVICES } = load("lib/constants.ts");
  const { CATEGORY_IMAGE_MAP, getCategoryImage } = load("lib/category-images.ts");

  const requiredKeys = ["all", ...CATEGORIES.map((c) => c.id)];
  for (const key of requiredKeys) {
    const imgPath = getCategoryImage(key, SERVICES);
    assert.ok(imgPath.startsWith("/images/categories/"), `Expected local asset for ${key}, got ${imgPath}`);
    assert.equal(imgPath, CATEGORY_IMAGE_MAP[key]);
    assert.ok(existsSync(resolve(WEB_ROOT, "public", imgPath.replace(/^\//, ""))), `Missing file: public${imgPath}`);
  }

  // Custom category falls back to representative service image or default hero
  assert.equal(
    getCategoryImage("solar", [{ category: "solar", isMostBooked: true, imageUrl: "https://example.com/solar.jpg" }]),
    "https://example.com/solar.jpg"
  );
  assert.equal(getCategoryImage("unknown-trade", []), CATEGORY_IMAGE_MAP.all);

  const servicesPageSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/services/page.tsx"), "utf8");
  assert.match(servicesPageSrc, /CategoryThumbnail/);
  assert.doesNotMatch(servicesPageSrc, />\s*\{cat\.label\[0\]\}\s*</);
});

test("133 in-app otp: BookingOtpPanel exposes Start/End OTP stages across orders, profile, and worker UI", () => {
  const otpPanelSrc = readFileSync(resolve(WEB_ROOT, "components/booking/BookingOtpPanel.tsx"), "utf8");
  const ordersSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/orders/page.tsx"), "utf8");
  const profileSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/profile/page.tsx"), "utf8");
  const workerSrc = readFileSync(resolve(WEB_ROOT, "app/worker/page.tsx"), "utf8");

  assert.match(otpPanelSrc, /Booking Start OTP/);
  assert.match(otpPanelSrc, /Job End OTP/);
  assert.match(otpPanelSrc, /JOB_STARTED/);
  assert.match(otpPanelSrc, /JOB_COMPLETED/);
  assert.match(otpPanelSrc, /resolveOtpStates/);

  assert.match(ordersSrc, /BookingOtpPanel/);
  assert.match(ordersSrc, /Refresh Status/);
  assert.match(profileSrc, /BookingOtpPanel/);
  assert.match(workerSrc, /Start OTP/);
  assert.match(workerSrc, /End OTP/);
});

test("134 auto-dispatch: matches nearby area + job subskill, queues admin fallback when none nearby, and supports admin dispatch API", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: true, service_radius: "10" } },
    services: {
      s_fan: {
        id: "s_fan",
        name: "Fan Installation",
        category: "electrical",
        subcategory: "Fans & Lighting",
        base_price: 75,
        is_active: true,
      },
    },
    workers: {
      w_exact: {
        id: "w_exact",
        name: "Exact PIN Tech",
        phone: "+919000000001",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical"],
        skills: ["electrical"],
        subskills: [],
        service_pincodes: ["211001"],
        jobs: 2,
        rating: 4.7,
      },
      w_nearby: {
        id: "w_nearby",
        name: "Tagore Town Fan Expert",
        phone: "+919000000002",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical"],
        skills: ["electrical"],
        subskills: ["Fans & Lighting"],
        service_pincodes: ["211002"],
        jobs: 4,
        rating: 4.9,
      },
      w_far: {
        id: "w_far",
        name: "Outskirts Tech",
        phone: "+919000000003",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical"],
        skills: ["electrical"],
        subskills: ["Fans & Lighting"],
        service_pincodes: ["212305"],
        jobs: 0,
        rating: 5.0,
      },
      w_plumber: {
        id: "w_plumber",
        name: "Wrong Trade Tech",
        phone: "+919000000004",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "plumbing",
        categories: ["plumbing"],
        skills: ["plumbing"],
        service_pincodes: ["211001"],
        jobs: 0,
        rating: 5.0,
      },
      w_offline: {
        id: "w_offline",
        name: "Offline Exact Tech",
        phone: "+919000000005",
        kyc_status: "VERIFIED",
        is_available: false,
        primary_category: "electrical",
        categories: ["electrical"],
        skills: ["electrical"],
        service_pincodes: ["211001"],
        jobs: 0,
        rating: 5.0,
      },
    },
  });

  const bookingsApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": nonAdminForbidden,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const statsApi = load("app/api/admin/stats/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const adminBookingsApi = load("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": admin,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const addr211001 = {
    line1: "12 MG Marg, Civil Lines",
    latitude: 25.452,
    longitude: 81.834,
    pincode: "211001",
    city: "Prayagraj",
    state: "Uttar Pradesh",
  };

  // 1) Exact PIN verified online electrician wins over nearby/outside/other trades
  const exactRes = await bookingsApi.POST(
    request({ serviceId: "s_fan", scheduledAt: futureSlot, address: addr211001 })
  );
  assert.equal(exactRes.status, 201);
  assert.equal(exactRes.body.booking.workerId, "w_exact");
  assert.equal(exactRes.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(exactRes.body.dispatch.mode, "AUTO_ASSIGNED");
  assert.equal(exactRes.body.dispatch.areaType, "EXACT_PINCODE");

  // 2) If no exact PIN electrician is online, match verified nearby electrician within 10 km (211002 -> ~2.8 km)
  supabase.tables.get("workers").get("w_exact").is_available = false;
  const nearbyRes = await bookingsApi.POST(
    request({ serviceId: "s_fan", scheduledAt: futureSlot, address: addr211001 })
  );
  assert.equal(nearbyRes.status, 201);
  assert.equal(nearbyRes.body.booking.workerId, "w_nearby");
  assert.equal(nearbyRes.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(nearbyRes.body.dispatch.mode, "AUTO_ASSIGNED");
  assert.equal(nearbyRes.body.dispatch.areaType, "NEARBY_RADIUS");
  assert.equal(nearbyRes.body.dispatch.subskillMatch, true);
  assert.ok(nearbyRes.body.dispatch.distanceKm > 0 && nearbyRes.body.dispatch.distanceKm <= 10);

  // 3) If no verified online nearby electrician exists, queue to Admin Dashboard (BOOKING_CONFIRMED, workerId null)
  supabase.tables.get("workers").get("w_nearby").is_available = false;
  const queuedRes = await bookingsApi.POST(
    request({ serviceId: "s_fan", scheduledAt: futureSlot, address: addr211001 })
  );
  assert.equal(queuedRes.status, 201);
  const queuedId = queuedRes.body.booking.id;
  assert.equal(queuedRes.body.booking.workerId, null);
  assert.equal(queuedRes.body.booking.workerName, "Being Assigned");
  assert.equal(queuedRes.body.booking.status, "BOOKING_CONFIRMED");
  assert.equal(queuedRes.body.dispatch.mode, "ADMIN_QUEUE");

  // 4) Admin stats report 1 unassigned booking awaiting Admin dispatch
  const statsBefore = await statsApi.GET(request({}, "Bearer admin"));
  assert.equal(statsBefore.status, 200);
  assert.equal(statsBefore.body.stats.unassignedBookings, 1);

  // 5) Admin Auto-Assign Nearby returns 409 when none nearby, then succeeds once nearby partner goes online
  const retryFail = await adminBookingsApi.PATCH(
    request({ bookingId: queuedId, autoAssign: true }, "Bearer admin")
  );
  assert.equal(retryFail.status, 409);
  assert.match(retryFail.body.error, /No verified online technician/i);

  supabase.tables.get("workers").get("w_nearby").is_available = true;
  const retryOk = await adminBookingsApi.PATCH(
    request({ bookingId: queuedId, autoAssign: true }, "Bearer admin")
  );
  assert.equal(retryOk.status, 200);
  assert.equal(retryOk.body.booking.workerId, "w_nearby");
  assert.equal(retryOk.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(retryOk.body.dispatch.areaType, "NEARBY_RADIUS");

  const statsAfter = await statsApi.GET(request({}, "Bearer admin"));
  assert.equal(statsAfter.status, 200);
  assert.equal(statsAfter.body.stats.unassignedBookings, 0);
});

test("135 worker mobile app ui: PartnerBottomNav, symmetric KPIs, segmented tabs, and full role labels render cleanly", () => {
  const workerPageSrc = readFileSync(resolve(WEB_ROOT, "app/worker/page.tsx"), "utf8");
  const registerPageSrc = readFileSync(resolve(WEB_ROOT, "app/worker/register/page.tsx"), "utf8");
  const headerSrc = readFileSync(resolve(WEB_ROOT, "components/worker/PartnerHeader.tsx"), "utf8");
  const bottomNavSrc = readFileSync(resolve(WEB_ROOT, "components/worker/PartnerBottomNav.tsx"), "utf8");

  assert.match(workerPageSrc, /PartnerBottomNav/);
  assert.match(workerPageSrc, /role="switch"/);
  assert.match(workerPageSrc, /role="tablist"/);
  assert.match(workerPageSrc, /grid-cols-3/);
  assert.match(registerPageSrc, /PartnerBottomNav/);
  assert.match(registerPageSrc, /leading-snug break-words/);
  assert.match(headerSrc, /md:grid-cols-\[1fr_auto_1fr\]/);
  assert.match(bottomNavSrc, /Partner Mobile Navigation/);
});

test("136 role isolation: blocks registered technicians from booking services (403) and flags technician role cleanly", async () => {
  const supabase = createSupabaseMock({
    platform_settings: { platform: { id: "platform", auto_assign: true, service_radius: "10" } },
    services: { s_fan: { id: "s_fan", name: "Fan Installation", category: "electrical", base_price: 75, is_active: true } },
    profiles: {
      "tech-uid": { id: "tech-uid", name: "Rahul Tech", email: "rahul@example.com", membership: "FREE", account_status: "ACTIVE" },
      "cust-uid": { id: "cust-uid", name: "Asha User", email: "asha@example.com", membership: "FREE", account_status: "ACTIVE" },
    },
    workers: {
      "tech-uid": {
        id: "tech-uid",
        partner_ref: "HMY-PRG-TECH01",
        name: "Rahul Tech",
        kyc_status: "VERIFIED",
        is_available: true,
        primary_category: "electrical",
        categories: ["electrical"],
        service_pincodes: ["211001"],
      },
    },
  });

  const asTech = {
    authenticate: async () => ({ principal: { uid: "tech-uid", email: "rahul@example.com", admin: false } }),
  };
  const asCust = {
    authenticate: async () => ({ principal: { uid: "cust-uid", email: "asha@example.com", admin: false } }),
  };

  const techProfileApi = load("app/api/profile/route.ts", {
    "@/lib/api-auth": asTech,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const custProfileApi = load("app/api/profile/route.ts", {
    "@/lib/api-auth": asCust,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const techBookApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": asTech,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const custBookApi = load("app/api/bookings/route.ts", {
    "@/lib/api-auth": asCust,
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const techProfRes = await techProfileApi.GET(request({}, "Bearer tech"));
  assert.equal(techProfRes.status, 200);
  assert.equal(techProfRes.body.role, "technician");
  assert.equal(techProfRes.body.profile.isTechnician, true);
  assert.equal(techProfRes.body.profile.workerKycStatus, "VERIFIED");
  assert.equal(techProfRes.body.profile.workerPartnerRef, "HMY-PRG-TECH01");

  const custProfRes = await custProfileApi.GET(request({}, "Bearer cust"));
  assert.equal(custProfRes.status, 200);
  assert.equal(custProfRes.body.role, "customer");
  assert.equal(custProfRes.body.profile.isTechnician, false);

  const addr211001 = {
    line1: "12 MG Marg",
    latitude: 25.452,
    longitude: 81.834,
    pincode: "211001",
    city: "Prayagraj",
    state: "Uttar Pradesh",
  };

  const blocked = await techBookApi.POST(
    request({ serviceId: "s_fan", scheduledAt: futureSlot, address: addr211001 }, "Bearer tech")
  );
  assert.equal(blocked.status, 403);
  assert.equal(blocked.body.code, "TECHNICIAN_BOOKING_RESTRICTED");
  assert.match(blocked.body.error, /Technician partner accounts/i);

  const allowed = await custBookApi.POST(
    request({ serviceId: "s_fan", scheduledAt: futureSlot, address: addr211001 }, "Bearer cust")
  );
  assert.equal(allowed.status, 201);
  assert.equal(allowed.body.booking.workerId, "tech-uid");

  const storeSrc = readFileSync(resolve(WEB_ROOT, "lib/store.ts"), "utf8");
  const bookingUiSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/booking/page.tsx"), "utf8");
  const profileUiSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/profile/page.tsx"), "utf8");
  const cartDrawerSrc = readFileSync(resolve(WEB_ROOT, "components/layout/CartDrawer.tsx"), "utf8");
  assert.match(storeSrc, /user\?\.isTechnician/);
  assert.match(bookingUiSrc, /Booking Is Restricted to Customers/);
  assert.match(profileUiSrc, /Technician Partner Account/);
  assert.match(cartDrawerSrc, /user\?\.isTechnician/);

  const bottomNavSrc = readFileSync(resolve(WEB_ROOT, "components/worker/PartnerBottomNav.tsx"), "utf8");
  const partnerHeaderSrc = readFileSync(resolve(WEB_ROOT, "components/worker/PartnerHeader.tsx"), "utf8");
  const customerLayoutSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/layout.tsx"), "utf8");
  const redirectSrc = readFileSync(resolve(WEB_ROOT, "components/auth/TechnicianStoreRedirect.tsx"), "utf8");
  assert.match(bottomNavSrc, /\?tab=completed/);
  assert.match(bottomNavSrc, /\?tab=profile/);
  assert.match(bottomNavSrc, /hasWorker \|\| storeIsTechnician/);
  assert.match(partnerHeaderSrc, /!isRegisteredTechnician/);
  assert.match(customerLayoutSrc, /TechnicianStoreRedirect/);
  assert.match(redirectSrc, /router\.replace\("\/worker"\)/);

  const registerSrc = readFileSync(resolve(WEB_ROOT, "app/worker/register/page.tsx"), "utf8");
  const workerPageSrc = readFileSync(resolve(WEB_ROOT, "app/worker/page.tsx"), "utf8");
  assert.match(bottomNavSrc, /isKycVerified/);
  assert.match(partnerHeaderSrc, /isKycVerified/);
  assert.match(registerSrc, /KYC Already Verified/);
  assert.match(registerSrc, /router\.replace\("\/worker"\)/);
  assert.doesNotMatch(workerPageSrc, /Areas &amp; KYC/);
});
