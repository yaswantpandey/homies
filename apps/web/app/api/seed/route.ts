import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { SERVICES, CATEGORIES, MEMBERSHIP_PLANS } from "@/lib/constants";

// POST /api/seed — Seeds Firestore with initial data (run once)
export async function POST(req: NextRequest) {
  // Basic protection: only allow in development or with a secret
  const secret = req.headers.get("x-seed-secret");
  if (
    process.env.NODE_ENV === "production" &&
    secret !== process.env.SEED_SECRET
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ success: false, error: "Database not configured" }, { status: 500 });
    }
    const results: string[] = [];

    // ── Seed Services ──────────────────────────────────────────────────────────
    const servicesBatch = db.batch();
    for (const svc of SERVICES) {
      const ref = db.collection("services").doc(svc.id);
      servicesBatch.set(ref, {
        ...svc,
        createdAt: new Date().toISOString(),
      });
    }
    await servicesBatch.commit();
    results.push(`✓ ${SERVICES.length} services seeded`);

    // ── Seed Categories ────────────────────────────────────────────────────────
    const catBatch = db.batch();
    for (const cat of CATEGORIES) {
      const ref = db.collection("categories").doc(cat.id);
      catBatch.set(ref, cat);
    }
    await catBatch.commit();
    results.push(`✓ ${CATEGORIES.length} categories seeded`);

    // ── Seed Workers ───────────────────────────────────────────────────────────
    const workers = [
      { id: "w1", name: "Ramesh Kumar",  phone: "9876543210", skills: ["electrical", "appliances"], city: "Prayagraj", pincode: "211001", rating: 4.9,  jobs: 2341, kycStatus: "VERIFIED", idType: "Aadhaar", lat: 25.4358, lng: 81.8463, isAvailable: true },
      { id: "w2", name: "Suresh Patel",  phone: "9123456780", skills: ["plumbing"],                city: "Prayagraj", pincode: "211002", rating: 4.7,  jobs: 1102, kycStatus: "VERIFIED", idType: "PAN",     lat: 25.4280, lng: 81.8450, isAvailable: true },
      { id: "w3", name: "Mohan Singh",   phone: "9987654321", skills: ["cleaning"],               city: "Prayagraj", pincode: "211003", rating: 4.8,  jobs: 987,  kycStatus: "PENDING",  idType: "Aadhaar", lat: 25.4400, lng: 81.8500, isAvailable: false },
      { id: "w4", name: "Arjun Reddy",   phone: "9001234567", skills: ["carpentry", "painting"],  city: "Prayagraj", pincode: "211004", rating: 4.6,  jobs: 543,  kycStatus: "PENDING",  idType: "DL",      lat: 25.4200, lng: 81.8400, isAvailable: true },
      { id: "w5", name: "Kavya Nair",    phone: "9111223344", skills: ["cleaning", "appliances"], city: "Prayagraj", pincode: "211001", rating: 4.95, jobs: 1876, kycStatus: "VERIFIED", idType: "Aadhaar", lat: 25.4350, lng: 81.8480, isAvailable: true },
    ];

    const workerBatch = db.batch();
    for (const w of workers) {
      const ref = db.collection("workers").doc(w.id);
      workerBatch.set(ref, { ...w, createdAt: new Date().toISOString() });
    }
    await workerBatch.commit();
    results.push(`✓ ${workers.length} workers seeded`);

    // ── Seed Sample Bookings (demo) ────────────────────────────────────────────
    const sampleBookings = [
      {
        id: "bkg-demo-1",
        userId: "demo",
        serviceId: "s10",
        serviceName: "AC Service (1.5 Ton Split)",
        serviceCategory: "appliances",
        status: "ON_THE_WAY",
        workerName: "Ramesh Kumar",
        workerPhone: "+91 98765 43210",
        workerId: "w1",
        address: { label: "Home", line1: "14, Thornhill Road", city: "Prayagraj", state: "Uttar Pradesh", pincode: "211001" },
        scheduledAt: "2026-08-26 10:00 AM",
        totalAmount: 499,
        startOtp: "4821",
        endOtp: "9102",
        createdAt: new Date().toISOString(),
      },
    ];

    const bkgBatch = db.batch();
    for (const b of sampleBookings) {
      const ref = db.collection("bookings").doc(b.id);
      bkgBatch.set(ref, b);
    }
    await bkgBatch.commit();
    results.push(`✓ ${sampleBookings.length} sample bookings seeded`);

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error("[Seed] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
