// Unit and contract tests for Admin Dashboard APIs, helpers, and UI components (Supabase).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { WEB_ROOT, createSupabaseMock, loadWebModule } = require("./helpers/supabase-mock.cjs");

test("admin/workers GET exposes safe masked KYC evidence and signed doc URLs without raw secrets", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: {
        id: "w1",
        partner_ref: "HMY-PRG-W10001",
        name: "Ramesh Kumar",
        phone: "+919876543210",
        city: "Civil Lines, Prayagraj",
        pincode: "211001",
        id_type: "Aadhaar + PAN",
        primary_category: "electrical",
        skills: ["electrical", "Fan Installation"],
        areas: ["Civil Lines", "Tagore Town"],
        experience: "3-5",
        aadhaar_last4: "9012",
        pan_masked: "ABXXXXX4F",
        bank_last4: "5678",
        ifsc_code: "SBIN0001234",
        upi_id: "ramesh@oksbi",
        aadhaar_doc_name: "aadhaar.jpg",
        aadhaar_doc_path: "w1/aadhaar_1.jpg",
        pan_doc_name: "pan.pdf",
        pan_doc_path: "w1/pan_1.pdf",
        is_available: true,
        kyc_status: "PENDING",
      },
    },
  });

  const api = loadWebModule("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "admin-1", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const res = await api.GET({
    url: "http://localhost/api/admin/workers",
    headers: { get: () => "Bearer adm" },
  });
  assert.equal(res.status, 200);
  const w = res.body.workers[0];
  assert.equal(w.partnerRef, "HMY-PRG-W10001");
  assert.equal(w.aadhaarLast4, "9012");
  assert.equal(w.panMasked, "ABXXXXX4F");
  assert.equal(w.bankLast4, "5678");
  assert.equal(w.ifscCode, "SBIN0001234");
  assert.equal(w.upiId, "ramesh@oksbi");
  assert.equal(w.aadhaarDocName, "aadhaar.jpg");
  assert.ok(w.aadhaarDocUrl.includes("kyc-documents/w1/aadhaar_1.jpg"));
  assert.ok(w.panDocUrl.includes("kyc-documents/w1/pan_1.pdf"));
  assert.equal(w.experience, "3-5");
  assert.equal(w.isAvailable, true);
  assert.equal(w.areas.length, 2);
  assert.equal("aadhaarNumber" in w, false);
  assert.equal("bankAccount" in w, false);
});

test("admin/workers PATCH allows revoking VERIFIED -> REJECTED and re-approving REJECTED -> VERIFIED", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w1: { id: "w1", kyc_status: "VERIFIED", is_available: true },
    },
  });
  const api = loadWebModule("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm-2", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const revoke = await api.PATCH({
    json: async () => ({ workerId: "w1", kycStatus: "REJECTED" }),
  });
  assert.equal(revoke.status, 200);
  const updated1 = supabase.tables.get("workers").get("w1");
  assert.equal(updated1.kyc_status, "REJECTED");
  assert.equal(updated1.is_available, false);
  assert.equal(updated1.kyc_reviewed_by, "adm-2");

  const reapprove = await api.PATCH({
    json: async () => ({ workerId: "w1", kycStatus: "VERIFIED" }),
  });
  assert.equal(reapprove.status, 200);
  const updated2 = supabase.tables.get("workers").get("w1");
  assert.equal(updated2.kyc_status, "VERIFIED");
  assert.equal(updated2.is_available, true);
});

test("lib/admin-bookings bookingRow extracts fullAddress, pincode, workerPhone, notes, and safe OSM pin", () => {
  const { bookingRow } = loadWebModule("lib/admin-bookings.ts");
  const full = bookingRow({
    id: "bk_101",
    userId: "cust_1",
    customerName: "Ananya Tiwari",
    customerPhone: "+919876540000",
    workerName: "Ramesh Kumar",
    workerPhone: "+919811112222",
    serviceName: "Split AC Servicing",
    serviceCategory: "appliances",
    address: {
      line1: "24 Tashkent Marg",
      line2: "Near High Court",
      city: "Prayagraj",
      pincode: "211001",
      latitude: 25.452,
      longitude: 81.834,
    },
    scheduledAt: "Today 11 AM",
    notes: "Call before arrival",
    createdAt: "2026-12-24T09:00:00.000Z",
    totalAmount: 499,
    status: "ON_THE_WAY",
  });

  assert.equal(full.customer, "Ananya Tiwari");
  assert.equal(full.initials, "AN");
  assert.equal(full.worker, "Ramesh Kumar");
  assert.equal(full.workerPhone, "+919811112222");
  assert.equal(full.pincode, "211001");
  assert.equal(full.notes, "Call before arrival");
  assert.equal(full.paymentMethod, "CASH");
  assert.equal(full.paymentStatus, "PAY_ON_COMPLETION");
  assert.equal(full.fullAddress, "24 Tashkent Marg, Near High Court, Prayagraj, 211001");
  assert.ok(full.mapUrl.includes("openstreetmap.org"));

  const missingGeo = bookingRow({
    id: "bk_102",
    address: { latitude: 999, longitude: 81.8, pincode: "bad" },
    totalAmount: 0,
    status: "BOOKING_CONFIRMED",
  });
  assert.equal(missingGeo.mapUrl, null);
  assert.equal(missingGeo.customer, "Unknown");
});

test("admin settings client validation matches server parseSettings bounds cleanly", () => {
  const settingsSrc = readFileSync(resolve(WEB_ROOT, "app/(admin)/settings/page.tsx"), "utf8");
  const match = settingsSrc.match(/function validateSettingsForm[\s\S]*?\n\}/);
  assert.ok(match, "validateSettingsForm helper must exist");
  const fnJs = ts.transpileModule(`${match[0]}\nmodule.exports = { validateSettingsForm };`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(fnJs, { module: mod, exports: mod.exports });
  const { validateSettingsForm } = mod.exports;
  const { defaultSettings } = loadWebModule("lib/admin-settings.ts");

  assert.equal(validateSettingsForm(defaultSettings), null);
  assert.ok(validateSettingsForm({ ...defaultSettings, commission: "55" }));
  assert.ok(validateSettingsForm({ ...defaultSettings, maxDiscount: "90" }));
  assert.ok(validateSettingsForm({ ...defaultSettings, serviceRadius: "0" }));
  assert.ok(validateSettingsForm({ ...defaultSettings, minPayout: "-10" }));
  assert.ok(validateSettingsForm({ ...defaultSettings, platformName: "   " }));
});

test("admin UI modules include upgraded DISPUTE pill, customer KPI, KYC queue, storefront link, and direct sign-out", () => {
  const layout = readFileSync(resolve(WEB_ROOT, "app/(admin)/layout.tsx"), "utf8");
  assert.match(layout, /href="\/"/);
  assert.match(layout, /aria-label="Sign out"/);
  assert.match(layout, /onKeyDown/);

  const dash = readFileSync(resolve(WEB_ROOT, "app/(admin)/dashboard/page.tsx"), "utf8");
  assert.match(dash, /Registered customers/);
  assert.match(dash, /Pending KYC Queue/);
  assert.match(dash, /totalCustomers/);

  const bookings = readFileSync(resolve(WEB_ROOT, "app/(admin)/bookings/page.tsx"), "utf8");
  assert.match(bookings, /"DISPUTE"/);
  assert.match(bookings, /Export CSV/);
  assert.match(bookings, /Copy ID/);

  const workers = readFileSync(resolve(WEB_ROOT, "app/(admin)/workers/page.tsx"), "utf8");
  assert.match(workers, /Revoke \/ Reject/);
  assert.match(workers, /Re-Approve KYC/);
  assert.match(workers, /Refresh/);

  const finance = readFileSync(resolve(WEB_ROOT, "app/(admin)/finance/page.tsx"), "utf8");
  assert.match(finance, /Est\. platform cut/);
  assert.match(finance, /formatCsvCell/);
});

test("admin finance, stats, bookings, and customer bookings paginate and aggregate cleanly via Supabase", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: {
        id: "b1",
        user_id: "cust-1",
        service_name: "AC",
        status: "PAYMENT_SETTLED",
        total_amount: 499,
        created_at: "2026-12-20T10:00:00.000Z",
      },
      b2: {
        id: "b2",
        user_id: "cust-1",
        service_name: "Fan",
        status: "PAYMENT_SETTLED",
        total_amount: 299,
        created_at: "2026-12-21T10:00:00.000Z",
      },
      b3: {
        id: "b3",
        user_id: "cust-1",
        service_name: "Switch",
        status: "DISPUTE",
        total_amount: 199,
        start_otp: "1234",
        created_at: "2026-12-22T10:00:00.000Z",
      },
    },
    workers: { w1: { id: "w1", kyc_status: "VERIFIED" } },
    profiles: { u1: { id: "u1", name: "Cust" } },
    services: { s1: { id: "s1", category: "electrical", base_price: 299 } },
    categories: { electrical: { id: "electrical", label: "Electrician" } },
  });

  const finApi = loadWebModule("app/api/admin/finance/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const finRes = await finApi.GET({ headers: { get: () => "Bearer adm" } });
  assert.equal(finRes.status, 200);
  assert.equal(finRes.body.summary.count, 2);
  assert.equal(finRes.body.summary.amount, 798);

  const statsApi = loadWebModule("app/api/admin/stats/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const statsRes = await statsApi.GET({ headers: { get: () => "Bearer adm" } });
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.body.stats.totalRevenue, 798);
  assert.equal(statsRes.body.stats.openDisputes, 1);

  const admBkApi = loadWebModule("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const admBkRes = await admBkApi.GET({
    url: "http://localhost/api/admin/bookings?status=DISPUTE",
    headers: { get: () => "Bearer adm" },
  });
  assert.equal(admBkRes.status, 200);
  assert.equal(admBkRes.body.bookings[0].id, "b3");
  assert.equal("startOtp" in admBkRes.body.bookings[0], false);

  const bkApi = loadWebModule("app/api/bookings/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "cust-1", admin: false } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const bkRes = await bkApi.GET({ headers: { get: () => "Bearer t" } });
  assert.equal(bkRes.status, 200);
  assert.equal(bkRes.body.bookings[0].id, "b3");
});

test("new admin APIs (catalog, categories, pricing, users) enforce adminOnly=true and fail closed 503", async () => {
  for (const name of ["catalog", "categories", "pricing", "users"]) {
    const deniedApi = loadWebModule(`app/api/admin/${name}/route.ts`, {
      "@/lib/api-auth": {
        authenticate: async (_req, adminOnly) => {
          assert.equal(adminOnly, true);
          return {
            error: {
              status: 401,
              body: { error: "Unauthorized" },
              async json() {
                return this.body;
              },
            },
          };
        },
      },
      "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
    });
    assert.equal((await deniedApi.GET({ url: "http://localhost/", headers: { get: () => "" } })).status, 401);

    const outageApi = loadWebModule(`app/api/admin/${name}/route.ts`, {
      "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
      "@/lib/supabase-admin": { getSupabaseAdmin: () => null },
    });
    assert.equal(
      (await outageApi.GET({ url: "http://localhost/", headers: { get: () => "Bearer adm" } })).status,
      503
    );
  }
});

test("admin/catalog supports create, partial price update, validation, and delete", async () => {
  const supabase = createSupabaseMock({
    services: {
      s1: { id: "s1", name: "Fan Install", category: "electrical", base_price: 299, is_active: true },
    },
    categories: {
      electrical: { id: "electrical", label: "Electrician" },
    },
  });
  const api = loadWebModule("app/api/admin/catalog/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const created = await api.POST({
    json: async () => ({
      id: "ac-custom",
      name: "Split AC Foam Jet",
      category: "electrical",
      subcategory: "AC",
      description: "Complete foam jet wash and coil check.",
      basePrice: 799,
      discountedPrice: 599,
      duration: 60,
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(supabase.tables.get("services").get("ac-custom").base_price, 799);

  const badPrice = await api.PATCH({
    json: async () => ({ id: "ac-custom", discountedPrice: 999 }),
  });
  assert.equal(badPrice.status, 400);

  const patched = await api.PATCH({
    json: async () => ({ id: "ac-custom", discountedPrice: null, isMostBooked: true }),
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.service.discountedPrice, undefined);
  assert.equal(patched.body.service.isMostBooked, true);

  const deleted = await api.DELETE({ url: "http://localhost/api/admin/catalog?id=ac-custom" });
  assert.equal(deleted.status, 200);
  assert.equal(supabase.tables.get("services").has("ac-custom"), false);
});

test("admin/categories blocks deleting categories that still own services", async () => {
  const supabase = createSupabaseMock({
    categories: { solar: { id: "solar", label: "Solar", sort_order: 8, is_active: true } },
    services: { s_solar: { id: "s_solar", category: "solar", name: "Panel Clean", base_price: 499 } },
  });
  const api = loadWebModule("app/api/admin/categories/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const conflict = await api.DELETE({ url: "http://localhost/api/admin/categories?id=solar" });
  assert.equal(conflict.status, 409);
  assert.equal(supabase.tables.get("categories").has("solar"), true);
});

test("admin/users PATCH updates membership, accountStatus, and bans the user without passing a UID as a JWT", async () => {
  const supabase = createSupabaseMock({
    profiles: {
      u1: { id: "u1", name: "Riya", email: "riya@example.com", membership: "FREE", account_status: "ACTIVE" },
    },
  });
  const api = loadWebModule("app/api/admin/users/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const res = await api.PATCH({
    json: async () => ({
      uid: "u1",
      membership: "FAMILY_CARE_PLUS",
      accountStatus: "SUSPENDED",
      adminNotes: "Test suspension note",
    }),
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.membership, "FAMILY_CARE_PLUS");
  assert.equal(res.body.user.accountStatus, "SUSPENDED");
  assert.equal(supabase.authActions.bannedUsers[0].uid, "u1");
  assert.equal(supabase.authActions.bannedUsers[0].attrs.ban_duration, "876000h");
  assert.equal(supabase.authActions.signedOutUsers.length, 0);
});

test("admin/bookings PATCH assigns verified worker, rejects unverified worker, and strips OTPs", async () => {
  const supabase = createSupabaseMock({
    bookings: {
      b1: { id: "b1", status: "BOOKING_CONFIRMED", start_otp: "1234", end_otp: "5678", total_amount: 499 },
    },
    workers: {
      w_ok: { id: "w_ok", name: "Ramesh", phone: "+919800000001", kyc_status: "VERIFIED" },
      w_bad: { id: "w_bad", name: "Pending Tech", phone: "+919800000002", kyc_status: "PENDING" },
    },
  });
  const api = loadWebModule("app/api/admin/bookings/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });

  const rejected = await api.PATCH({
    json: async () => ({ bookingId: "b1", workerId: "w_bad" }),
  });
  assert.equal(rejected.status, 409);

  const ok = await api.PATCH({
    json: async () => ({
      bookingId: "b1",
      workerId: "w_ok",
      totalAmount: 549,
      adminNote: "Assigned nearest electrician",
    }),
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(ok.body.booking.workerName, "Ramesh");
  assert.equal(ok.body.booking.totalAmount, 549);
  assert.equal("startOtp" in ok.body.booking, false);
  assert.equal("endOtp" in ok.body.booking, false);
});

test("admin console UI includes catalog, categories, pricing, users, and booking management", () => {
  const layout = readFileSync(resolve(WEB_ROOT, "app/(admin)/layout.tsx"), "utf8");
  for (const href of ["/catalog", "/categories", "/pricing", "/users", "/bookings", "/workers"]) {
    assert.ok(layout.includes(href), `Sidebar missing link ${href}`);
  }
  const catalogSrc = readFileSync(resolve(WEB_ROOT, "app/(admin)/catalog/page.tsx"), "utf8");
  assert.match(catalogSrc, /Add Service/);
  const usersSrc = readFileSync(resolve(WEB_ROOT, "app/(admin)/users/page.tsx"), "utf8");
  assert.match(usersSrc, /Membership Tier/);
  const pricingSrc = readFileSync(resolve(WEB_ROOT, "app/(admin)/pricing/page.tsx"), "utf8");
  assert.match(pricingSrc, /Bulk Service Pricing Tool/);
});

test("admin/workers GET exposes multi-role categories array alongside primaryCategory", async () => {
  const supabase = createSupabaseMock({
    workers: {
      w_multi: {
        id: "w_multi",
        name: "Suresh",
        primary_category: "electrical",
        categories: ["electrical", "appliances", "plumbing"],
        skills: ["electrical", "appliances", "plumbing"],
        kyc_status: "PENDING",
      },
    },
  });
  const api = loadWebModule("app/api/admin/workers/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal: { uid: "adm", admin: true } }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => supabase },
  });
  const res = await api.GET({
    url: "http://localhost/api/admin/workers",
    headers: { get: () => "Bearer adm" },
  });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.workers[0].categories, ["electrical", "appliances", "plumbing"]);
});
