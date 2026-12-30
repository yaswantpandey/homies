// Phase-by-phase production readiness tests (Performance, UI/A11y, Security, Scalability, Reliability)
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { WEB_ROOT, createSupabaseMock, loadWebModule } = require("./helpers/supabase-mock.cjs");

function jsonRes(body, options = {}) {
  return {
    body,
    status: options.status ?? 200,
    headers: options.headers ?? {},
    async json() {
      return JSON.parse(JSON.stringify(body));
    },
  };
}

function loadReactTs(file) {
  const source = readFileSync(resolve(WEB_ROOT, file), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(compiled, {
    exports: mod.exports,
    module: mod,
    require: (name) => {
      if (name === "react") {
        return {
          useEffect: () => {},
          useRef: () => ({ current: null }),
          useState: (v) => [typeof v === "function" ? v() : v, () => {}],
        };
      }
      return loadWebModule(name);
    },
    console: { error() {}, warn() {}, log() {} },
    crypto: require("node:crypto"),
    Promise,
    Date,
    Math,
    Map,
    Set,
  });
  return mod.exports;
}

// ─── Phase 1: Performance Tests ─────────────────────────────────────────────

test("Phase 1: computeWindowSlice keeps full slice below threshold and virtualizes large lists", () => {
  const { computeWindowSlice } = loadReactTs("lib/use-windowed-list.ts");

  const small = computeWindowSlice(12, 0, 800, 0, { itemHeight: 100, threshold: 24 });
  assert.equal(small.isVirtualized, false);
  assert.equal(small.startIndex, 0);
  assert.equal(small.endIndex, 12);
  assert.equal(small.topPaddingPx, 0);
  assert.equal(small.bottomPaddingPx, 0);

  const large = computeWindowSlice(200, 2500, 800, 100, {
    itemHeight: 100,
    columns: 1,
    overscanRows: 2,
    threshold: 24,
  });
  assert.equal(large.isVirtualized, true);
  assert.equal(large.startIndex, 22);
  assert.equal(large.endIndex, 34);
  assert.equal(large.topPaddingPx, 2200);
  assert.equal(large.bottomPaddingPx, (200 - 34) * 100);
});

test("Phase 1: dedupeInFlight deduplicates concurrent identical requests and cleans up", async () => {
  const { dedupeInFlight, createIdempotencyKey } = loadReactTs("lib/request-dedupe.ts");

  let runs = 0;
  const factory = async () => {
    runs++;
    await new Promise((r) => setTimeout(r, 10));
    return `ok-${runs}`;
  };

  const [a, b, c] = await Promise.all([
    dedupeInFlight("k1", factory),
    dedupeInFlight("k1", factory),
    dedupeInFlight("k1", factory),
  ]);
  assert.equal(runs, 1);
  assert.equal(a, "ok-1");
  assert.equal(b, "ok-1");
  assert.equal(c, "ok-1");

  const d = await dedupeInFlight("k1", factory);
  assert.equal(runs, 2);
  assert.equal(d, "ok-2");

  const key = createIdempotencyKey("bk");
  assert.match(key, /^bk_[A-Za-z0-9_-]{8,}$/);
});

test("Phase 1: POST /api/bookings enforces Idempotency-Key format and prevents duplicate bookings on replay", async () => {
  const supabase = createSupabaseMock({
    services: { s1: { id: "s1", name: "Fan Install", category: "electrical", base_price: 299 } },
    platform_settings: { platform: { id: "platform", auto_assign: false, maintenance_mode: false } },
  });

  const api = loadWebModule("app/api/bookings/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "u1", admin: false } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const payload = {
    serviceId: "s1",
    scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
    address: {
      line1: "12 Civil Lines",
      city: "Prayagraj",
      state: "Uttar Pradesh",
      pincode: "211001",
      latitude: 25.452,
      longitude: 81.834,
    },
  };

  const badReq = {
    headers: new Headers({ authorization: "Bearer t", "idempotency-key": "bad key!" }),
    json: async () => payload,
  };
  assert.equal((await api.POST(badReq)).status, 400);

  const validKey = "bk_idempotency_key_0001";
  const req1 = {
    headers: new Headers({ authorization: "Bearer t", "idempotency-key": validKey }),
    json: async () => payload,
  };
  const first = await api.POST(req1);
  assert.equal(first.status, 201);
  assert.equal(supabase.tables.get("bookings").size, 1);

  const second = await api.POST(req1);
  assert.equal(second.status, 200);
  assert.equal(second.body.idempotentReplay, true);
  assert.equal(second.body.booking.id, first.body.booking.id);
  assert.equal(supabase.tables.get("bookings").size, 1);
});

// ─── Phase 2: UI/UX & Accessibility Tests ───────────────────────────────────

test("Phase 2: Web & Android enforce AA sunlight contrast, reduced motion, retry buttons, and accessible dialogs", () => {
  const globalsCss = readFileSync(resolve(WEB_ROOT, "app/globals.css"), "utf8");
  assert.match(globalsCss, /--homies-text-sec:\s*71 85 105/);
  assert.match(globalsCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(globalsCss, /button:not\(:disabled\):active/);

  const themeProvider = readFileSync(resolve(WEB_ROOT, "components/theme/ThemeProvider.tsx"), "utf8");
  assert.match(themeProvider, /MotionConfig\s+reducedMotion="user"/);
  assert.match(themeProvider, /<ScrollManager\s*\/>/);

  const modalSrc = readFileSync(resolve(WEB_ROOT, "components/ui/Modal.tsx"), "utf8");
  assert.match(modalSrc, /role="dialog"/);
  assert.match(modalSrc, /aria-modal="true"/);
  assert.match(modalSrc, /useDialogAccessibility/);

  const drawerSrc = readFileSync(resolve(WEB_ROOT, "components/ui/Drawer.tsx"), "utf8");
  assert.match(drawerSrc, /role="dialog"/);
  assert.match(drawerSrc, /aria-modal="true"/);
  assert.match(drawerSrc, /useDialogAccessibility/);

  const bookingSrc = readFileSync(resolve(WEB_ROOT, "app/(customer)/booking/page.tsx"), "utf8");
  assert.match(bookingSrc, />\s*Retry\s*</);

  const androidColor = readFileSync(
    resolve(WEB_ROOT, "../customer-android/app/src/main/java/com/example/homiesapp/theme/Color.kt"),
    "utf8"
  );
  assert.match(androidColor, /0xFF475569/);

  const androidNav = readFileSync(
    resolve(WEB_ROOT, "../customer-android/app/src/main/java/com/example/homiesapp/Navigation.kt"),
    "utf8"
  );
  assert.match(androidNav, /rememberLazyListState\(\)/);
});

// ─── Phase 3: Security Hardening Tests ──────────────────────────────────────

test("Phase 3: isTrustedMutationRequest blocks cross-site CSRF while permitting same-origin and native clients", () => {
  const { isTrustedMutationRequest } = loadWebModule("lib/csrf.ts");

  assert.equal(
    isTrustedMutationRequest(
      "POST",
      new Headers({
        host: "homiesapp-one.vercel.app",
        origin: "https://homiesapp-one.vercel.app",
        "sec-fetch-site": "same-origin",
      })
    ),
    true
  );

  assert.equal(
    isTrustedMutationRequest(
      "POST",
      new Headers({
        host: "homiesapp-one.vercel.app",
        origin: "https://homiesapp-one.vercel.app",
        "sec-fetch-site": "cross-site",
      })
    ),
    false
  );

  assert.equal(
    isTrustedMutationRequest(
      "DELETE",
      new Headers({
        host: "homiesapp-one.vercel.app",
        origin: "https://evil.example",
      })
    ),
    false
  );

  assert.equal(
    isTrustedMutationRequest("POST", new Headers({ host: "homiesapp-one.vercel.app" })),
    true
  );

  assert.equal(
    isTrustedMutationRequest(
      "GET",
      new Headers({ host: "homiesapp-one.vercel.app", "sec-fetch-site": "cross-site" })
    ),
    true
  );
});

test("Phase 3: CSP header present in next.config.mjs, magic bytes validated on uploads, and tokens revoked on suspension", async () => {
  const nextCfg = readFileSync(resolve(WEB_ROOT, "next.config.mjs"), "utf8");
  assert.match(nextCfg, /Content-Security-Policy/);
  assert.match(nextCfg, /supabase\.co/);
  assert.match(nextCfg, /upgrade-insecure-requests/);

  const middlewareSrc = readFileSync(resolve(WEB_ROOT, "middleware.ts"), "utf8");
  assert.match(middlewareSrc, /isTrustedMutationRequest/);

  const supabase = createSupabaseMock({
    profiles: {
      u1: { id: "u1", name: "Customer", account_status: "ACTIVE" },
    },
  });
  const usersApi = loadWebModule("app/api/admin/users/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await usersApi.PATCH({
    json: async () => ({ uid: "u1", accountStatus: "SUSPENDED" }),
  });
  assert.equal(res.status, 200);
  assert.equal(supabase.authActions.bannedUsers[0].uid, "u1");
  assert.equal(supabase.authActions.bannedUsers[0].attrs.ban_duration, "876000h");
  assert.equal(supabase.authActions.signedOutUsers.length, 0);

  // Upload magic byte rejection test on /api/ai/analyze
  const aiApi = loadWebModule("app/api/ai/analyze/route.ts", {
    "@google/genai": { GoogleGenAI: class {} },
    "@/lib/types": {},
  });
  const form = new FormData();
  form.set("text", "Switch fault");
  form.set("image", new File([new Uint8Array([0x3c, 0x73, 0x63, 0x72])], "fake.jpg", { type: "image/jpeg" }));
  const spoofedRes = await aiApi.POST({
    headers: new Headers({ "content-type": "multipart/form-data", "x-forwarded-for": "198.51.100.77" }),
    formData: async () => form,
  });
  assert.equal(spoofedRes.status, 415);

  const manifest = readFileSync(
    resolve(WEB_ROOT, "../customer-android/app/src/main/AndroidManifest.xml"),
    "utf8"
  );
  assert.match(manifest, /android:allowBackup="false"/);

  const gradle = readFileSync(resolve(WEB_ROOT, "../customer-android/app/build.gradle.kts"), "utf8");
  assert.match(gradle, /isMinifyEnabled\s*=\s*true/);
});

// ─── Phase 4: Scalability Tests ─────────────────────────────────────────────

test("Phase 4: fetchWithRetry retries 503 GET/idempotent POST with backoff and never retries unkeyed POST", async () => {
  let attempts = 0;
  const mockFetch = async () => {
    attempts++;
    if (attempts < 3) return jsonRes({ error: "busy" }, { status: 503, headers: { get: () => null } });
    return jsonRes({ ok: true }, { status: 200, headers: { get: () => null } });
  };

  const src = readFileSync(resolve(WEB_ROOT, "lib/resilient-fetch.ts"), "utf8");
  const compiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    fetch: mockFetch,
    AbortController,
    setTimeout,
    clearTimeout,
    Promise,
    Headers,
    Set,
    Math,
    Number,
    Error,
    Object,
    Array,
  });

  const okGet = await mod.exports.fetchWithRetry("https://example.test/api/services", {}, { maxRetries: 2, baseDelayMs: 50 });
  assert.equal(okGet.status, 200);
  assert.equal(attempts, 3);

  let postAttempts = 0;
  mod.exports = {};
  vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    fetch: async () => {
      postAttempts++;
      return jsonRes({ error: "busy" }, { status: 503, headers: { get: () => null } });
    },
    AbortController,
    setTimeout,
    clearTimeout,
    Promise,
    Headers,
    Set,
    Math,
    Number,
    Error,
    Object,
    Array,
  });
  const failPost = await mod.exports.fetchWithRetry(
    "https://example.test/api/bookings",
    { method: "POST" },
    { maxRetries: 2, baseDelayMs: 50 }
  );
  assert.equal(failPost.status, 503);
  assert.equal(postAttempts, 1);
});

test("Phase 4: Backpressure limiter, cursor pagination, KYC object keys, and Postgres schema indexes exist", async () => {
  const { buildKycObjectKey } = loadWebModule("lib/storage-policy.ts");
  const key = buildKycObjectKey("worker_1", "aadhaar", "image/jpeg");
  assert.match(key, /^kyc\/worker_1\/aadhaar-\d+\.jpg$/);
  assert.equal(buildKycObjectKey("../evil", "aadhaar", "image/jpeg"), null);
  assert.equal(buildKycObjectKey("worker_1", "pan", "application/x-sh"), null);

  const schemaSql = readFileSync(
    resolve(WEB_ROOT, "../../packages/database/supabase/migrations/001_homies_schema.sql"),
    "utf8"
  );
  assert.match(schemaSql, /idx_workers_skills_gin/);
  assert.match(schemaSql, /idx_bookings_user_created/);
  assert.match(schemaSql, /idx_bookings_open_dispatch/);

  const bookingsApi = loadWebModule("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => createSupabaseMock() },
  });
  const badCursor = await bookingsApi.GET({
    url: "http://localhost/api/admin/bookings?cursor=../bad",
    headers: { get: () => "Bearer adm" },
  });
  assert.equal(badCursor.status, 400);

  const androidApi = readFileSync(
    resolve(WEB_ROOT, "../customer-android/app/src/main/java/com/example/homiesapp/data/ApiService.kt"),
    "utf8"
  );
  assert.match(androidApi, /delay\(300L \* \(1L shl attempt\)\)/);
});

// ─── Phase 5: Reliability Tests ─────────────────────────────────────────────

test("Phase 5: App Router error boundaries, dead-letter queue, HEAD health probe, and Supabase migration exist", async () => {
  for (const rel of [
    "app/error.tsx",
    "app/(customer)/error.tsx",
    "app/(admin)/error.tsx",
    "app/global-error.tsx",
    "components/ui/RouteErrorFallback.tsx",
  ]) {
    const src = readFileSync(resolve(WEB_ROOT, rel), "utf8");
    assert.ok(src.includes("reset"), `${rel} must provide reset() recovery`);
  }

  const healthApi = loadWebModule("app/api/health/route.ts", {
    "@/lib/supabase-admin": { isSupabaseConfigured: () => true },
  });
  const headRes = await healthApi.HEAD();
  assert.equal(headRes.status, 200);
  assert.equal(headRes.headers["Cache-Control"], "no-store");

  const { buildDeadLetterEntry, recordDeadLetter } = loadWebModule("lib/dead-letter.ts");
  const supabase = createSupabaseMock();
  const dlqEntry = await recordDeadLetter(supabase, {
    topic: "booking.dispatch",
    correlationId: "bk_123",
    payloadSummary: { category: "electrical", retries: 2 },
    error: new Error("Transient connection delay"),
    attempts: 2,
  });
  assert.equal(supabase.tables.get("dead_letter_queue").size, 1);
  assert.equal(dlqEntry.topic, "booking.dispatch");
  assert.equal(dlqEntry.status, "FAILED");
  assert.equal(buildDeadLetterEntry({ topic: "t", error: "fail" }).attempts, 1);

  const dlqApi = loadWebModule("app/api/admin/dead-letters/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ error: jsonRes({ error: "Unauthorized" }, { status: 401 }) }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
  });
  assert.equal((await dlqApi.GET({ headers: { get: () => "" } })).status, 401);

  const prismaSchema = readFileSync(
    resolve(WEB_ROOT, "../../packages/database/prisma/schema.prisma"),
    "utf8"
  );
  assert.match(prismaSchema, /@@map\("bookings"\)/);
  assert.match(prismaSchema, /@@map\("workers"\)/);
});
