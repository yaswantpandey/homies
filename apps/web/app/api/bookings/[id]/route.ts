import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyToken } from "@/lib/firebase-admin";

const VALID_STATUSES = [
  "BOOKING_CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "JOB_STARTED",
  "JOB_COMPLETED",
  "PAYMENT_SETTLED",
];

// GET /api/bookings/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error("Firestore not configured");
    const doc = await db.collection("bookings").doc(params.id).get();

    if (!doc.exists) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, booking: { id: doc.id, ...doc.data() } });
  } catch (error: any) {
    console.error("[GET /api/bookings/[id]]", error);
    // Fallback
    const { backendStore } = await import("@/lib/backend-store");
    const booking = backendStore.getBookingById(params.id);
    if (!booking) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, booking });
  }
}

// PATCH /api/bookings/[id] — Update booking status
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: any = {};
  try {
    body = await req.json();
    const { status, workerName, workerPhone } = body;

    if (status && !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }

    const db = getAdminDb();
    if (!db) throw new Error("Firestore not configured");
    const ref = db.collection("bookings").doc(params.id);
    const doc = await ref.get();

    if (!doc.exists) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    const updates: Record<string, any> = { updatedAt: new Date().toISOString() };
    if (status) updates.status = status;
    if (workerName) updates.workerName = workerName;
    if (workerPhone) updates.workerPhone = workerPhone;

    await ref.update(updates);

    const updated = await ref.get();
    return NextResponse.json({ success: true, booking: { id: updated.id, ...updated.data() } });
  } catch (error: any) {
    console.error("[PATCH /api/bookings/[id]]", error);
    const { backendStore } = await import("@/lib/backend-store");
    const updated = backendStore.updateBookingStatus(params.id, body?.status);
    if (!updated) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, booking: updated });
  }
}
