import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

const MOCK_WORKERS = [
  { id: "w1", name: "Ramesh Kumar", phone: "9876543210", skills: ["electrical", "appliances"], city: "Prayagraj", pincode: "211001", rating: 4.9, jobs: 2341, kycStatus: "PENDING", idType: "Aadhaar", submittedAt: "2026-08-21" },
  { id: "w2", name: "Suresh Patel", phone: "9123456780", skills: ["plumbing"], city: "Delhi", pincode: "110001", rating: 4.7, jobs: 1102, kycStatus: "PENDING", idType: "PAN", submittedAt: "2026-08-20" },
  { id: "w3", name: "Mohan Singh", phone: "9987654321", skills: ["cleaning"], city: "Bangalore", pincode: "560001", rating: 4.8, jobs: 987, kycStatus: "VERIFIED", idType: "Aadhaar", submittedAt: "2026-08-15" },
  { id: "w4", name: "Arjun Reddy", phone: "9001234567", skills: ["carpentry", "painting"], city: "Hyderabad", pincode: "500001", rating: 4.6, jobs: 543, kycStatus: "REJECTED", idType: "DL", submittedAt: "2026-08-18" },
  { id: "w5", name: "Kavya Nair", phone: "9111223344", skills: ["cleaning", "appliances"], city: "Chennai", pincode: "600001", rating: 4.95, jobs: 1876, kycStatus: "VERIFIED", idType: "Aadhaar", submittedAt: "2026-08-10" },
];

// GET /api/admin/workers?status=&search=
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase();

    const db = getAdminDb();
    if (!db) {
      let filtered = [...MOCK_WORKERS];
      if (status && status !== "ALL") filtered = filtered.filter((w) => w.kycStatus === status);
      if (search) filtered = filtered.filter((w) => w.name.toLowerCase().includes(search) || w.phone.includes(search));
      return NextResponse.json({ success: true, count: filtered.length, workers: filtered, source: "mock" });
    }

    let query: FirebaseFirestore.Query = db.collection("workers").orderBy("createdAt", "desc");

    if (status && status !== "ALL") {
      query = query.where("kycStatus", "==", status);
    }

    const snapshot = await query.limit(100).get();
    let workers = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (search) {
      workers = workers.filter(
        (w: any) =>
          w.name?.toLowerCase().includes(search) ||
          w.phone?.includes(search)
      );
    }

    return NextResponse.json({ success: true, count: workers.length, workers });
  } catch (error: any) {
    return NextResponse.json({ success: true, workers: MOCK_WORKERS, source: "fallback" });
  }
}

// PATCH /api/admin/workers — Update KYC status
export async function PATCH(req: NextRequest) {
  try {
    const { workerId, kycStatus } = await req.json();
    if (!workerId || !kycStatus) {
      return NextResponse.json({ success: false, error: "workerId and kycStatus required" }, { status: 400 });
    }

    const db = getAdminDb();
    if (db) {
      await db.collection("workers").doc(workerId).update({
        kycStatus,
        kycReviewedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true, workerId, kycStatus });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
