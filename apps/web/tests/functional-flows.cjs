const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createSupabaseMock, loadWebModule: load } = require("./helpers/supabase-mock.cjs");

function request(body = {}, key) {
  return {
    headers: new Headers(key ? { "Idempotency-Key": key } : {}),
    json: async () => body,
  };
}

function route(name, db, uid = "buyer") {
  const principal = { uid, email: uid + "@example.invalid", admin: uid === "admin" };
  return load("app/api/" + name + "/route.ts", {
    "@/lib/api-auth": { authenticate: async () => ({ principal }) },
    "@/lib/supabase-admin": { getSupabaseAdmin: () => db },
  });
}

function fixture(options) {
  const tech = { name: "Test partner", kyc_status: "VERIFIED", is_available: true, primary_category: "electrical" };
  return createSupabaseMock({
    profiles: { buyer: { name: "Test customer", phone: "9000000000", admin_notes: "internal", membership: "SMART_CARE" } },
    services: { s1: { name: "Fan installation", category: "electrical", base_price: 299 } },
    platform_settings: { platform: { auto_assign: false } },
    workers: {
      outside: { ...tech, service_pincodes: ["211002"] },
      tech: { ...tech, service_pincodes: ["211001"] },
    },
  }, options);
}

function checkout() {
  return request({
    serviceId: "s1",
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    address: {
      line1: "Test house", latitude: 25.452, longitude: 81.834,
      city: "Prayagraj", state: "Uttar Pradesh", pincode: "211001",
    },
  }, "checkout_0123456789");
}

test("Slots follow IST midnight, exact start time and seven calendar days", () => {
  const { validSchedule } = load("lib/service-schedule.ts");
  const now = Date.parse("2026-12-30T19:00:00Z");
  assert.equal(validSchedule("2026-12-30 05:00 PM", now), false);
  assert.equal(validSchedule("2026-12-31 08:00 AM - 10:00 AM", now), true);
  assert.equal(validSchedule("2027-01-06 10:00 AM", now), true);
  assert.equal(validSchedule("2027-01-07 10:00 AM", now), false);
  assert.equal(validSchedule("2026-12-31 05:00 PM", Date.parse("2026-12-31T11:30:00Z")), false);
  assert.equal(validSchedule("2026-12-31T08:00:00+05:30", now), true);
  assert.equal(validSchedule("2026-12-31T08:00:00", now), false);
});

test("Checkout retry, area filtering, admin assignment, OTPs and customer history agree", async () => {
  const db = fixture();
  const customer = route("bookings", db);
  const worker = route("worker", db, "tech");
  const admin = route("admin/bookings", db, "admin");
  const created = await customer.POST(checkout());
  assert.equal(created.status, 201);
  const { id: bookingId, startOtp, endOtp } = created.body.booking;
  const retry = await customer.POST(checkout());
  assert.equal(retry.body.booking.id, bookingId);
  assert.equal(retry.body.idempotentReplay, true);
  assert.equal(db.tables.get("bookings").size, 1);
  const [open] = (await worker.GET(request())).body.availableBookings;
  assert.equal(open.id, bookingId);
  assert.equal(open.address.line1, undefined);
  assert.equal(open.customerPhone, undefined);
  assert.equal(open.startOtp, undefined);
  assert.equal((await route("worker", db, "outside").GET(request())).body.availableBookings.length, 0);
  const assigned = await admin.PATCH(request({ bookingId, workerId: "tech", status: "BOOKING_CONFIRMED" }));
  assert.equal(assigned.body.booking.status, "TECHNICIAN_ASSIGNED");
  assert.equal(assigned.body.booking.startOtp, undefined);
  assert.equal((await worker.GET(request())).body.bookings[0].customerPhone, "9000000000");
  const conflict = await admin.PATCH(request({ bookingId, workerId: "", expectedUpdatedAt: "stale" }));
  assert.equal(conflict.status, 409);
  for (const [status, otp] of [["ON_THE_WAY"], ["JOB_STARTED", startOtp], ["JOB_COMPLETED", endOtp]]) {
    const result = await worker.PATCH(request({ bookingId, status, otp }));
    assert.equal(result.body.booking.status, status);
    assert.equal(result.body.booking.endOtp, undefined);
  }
  assert.equal((await customer.GET(request())).body.bookings[0].status, "JOB_COMPLETED");
});

test("Auto dispatch only picks a technician covering the address", async () => {
  const db = fixture();
  db.tables.get("platform_settings").get("platform").auto_assign = true;
  const result = await route("bookings", db).POST(checkout());
  assert.equal(result.body.booking.workerId, "tech");
});

test("A catalog outage cannot create an order or show misleading dashboard totals", async () => {
  const db = fixture({ onQuery: ({ tableName }) => tableName === "services" ? { message: "offline" } : null });
  assert.equal((await route("bookings", db).POST(checkout())).status, 503);
  assert.equal(db.tables.get("bookings")?.size ?? 0, 0);
  assert.equal((await route("admin/stats", db, "admin").GET(request())).status, 503);
});

test("Customer updates preserve membership and keep internal notes private", async () => {
  const db = fixture();
  const profile = route("profile", db);
  const result = await profile.POST(request({ name: "Edited" }));
  assert.equal(result.body.profile.name, "Edited");
  assert.equal(result.body.profile.membership, "SMART_CARE");
  assert.equal(result.body.profile.adminNotes, undefined);
  assert.equal((await profile.GET(request())).body.profile.adminNotes, undefined);
  assert.equal(db.tables.get("profiles").get("buyer").admin_notes, "internal");
});

test("An existing session cannot continue using a suspended profile", async () => {
  const db = fixture({ getUser: async () => ({ data: { user: { id: "buyer" } }, error: null }) });
  const { authenticate } = load("lib/api-auth.ts", { "./supabase-admin": { getSupabaseAdmin: () => db } });
  const req = { headers: new Headers({ authorization: "Bearer fixture" }) };
  assert.equal((await authenticate(req)).principal.uid, "buyer");
  db.tables.get("profiles").get("buyer").account_status = "SUSPENDED";
  assert.equal((await authenticate(req)).error.status, 403);
});

test("Health reflects runtime configuration even after a build without a secret", async () => {
  let configured = false;
  const health = load("app/api/health/route.ts", {
    "@/lib/supabase-admin": { isSupabaseConfigured: () => configured },
  });
  assert.equal(health.dynamic, "force-dynamic");
  assert.equal((await health.GET()).body.serverAuthReady, false);
  configured = true;
  assert.equal((await health.GET()).body.serverAuthReady, true);
});

test("Recovery link opens the password form on the public origin behind a proxy", async (t) => {
  const env = { NEXT_PUBLIC_APP_URL: "https://homies.example", NEXT_PUBLIC_SUPABASE_URL: "https://fixture.example",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "fixture" };
  for (const [key, value] of Object.entries(env)) {
    const before = process.env[key];
    t.after(() => { if (before === undefined) delete process.env[key]; else process.env[key] = before; });
    process.env[key] = value;
  }
  const { GET } = load("app/auth/callback/route.ts", {
    "next/server": { NextResponse: { redirect: (url) => ({ url, headers: new Headers() }) } },
    "@supabase/ssr": { createServerClient: () => ({ auth: { verifyOtp: async () => ({ error: null }) } }) },
  });
  const response = await GET({ url: "http://localhost:3000/auth/callback?token_hash=fixture&type=recovery" });
  assert.equal(response.url, "https://homies.example/auth/update-password");
  assert.match(response.headers.get("Cache-Control"), /no-store/);
});
