import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyToken } from "@/lib/firebase-admin";
import { backendStore } from "@/lib/backend-store";

// GET /api/bookings — User's bookings (auth required)
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req.headers.get("authorization"));

    const db = getAdminDb();
    if (!db) {
      const bookings = backendStore.getBookings();
      return NextResponse.json({ success: true, count: bookings.length, bookings, source: "backendStore" });
    }

    let query: FirebaseFirestore.Query = db.collection("bookings");

    if (uid) {
      query = query.where("userId", "==", uid).orderBy("createdAt", "desc");
    } else {
      query = query.where("userId", "==", "demo").orderBy("createdAt", "desc");
    }

    const snapshot = await query.limit(20).get();
    const bookings = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return NextResponse.json({ success: true, count: bookings.length, bookings });
  } catch (error: any) {
    return NextResponse.json({ success: true, bookings: backendStore.getBookings(), source: "fallback" });
  }
}

// POST /api/bookings — Create a new booking
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req.headers.get("authorization"));
    const body = await req.json();
    const { serviceId, address, scheduledAt, notes } = body;

    if (!serviceId || !address || !scheduledAt) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: serviceId, address, scheduledAt" },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    if (!db) {
      const booking = backendStore.createBooking({ serviceId, address, scheduledAt });
      return NextResponse.json({ success: true, booking, source: "backendStore" }, { status: 201 });
    }

    const serviceDoc = await db.collection("services").doc(serviceId).get();
    if (!serviceDoc.exists) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }
    const service = serviceDoc.data() as any;

    const workersSnap = await db
      .collection("workers")
      .where("kycStatus", "==", "VERIFIED")
      .where("isAvailable", "==", true)
      .where("skills", "array-contains", service.category)
      .limit(1)
      .get();

    let workerName = "Being Assigned";
    let workerPhone = "";
    let workerId = null;
    if (!workersSnap.empty) {
      const worker = workersSnap.docs[0].data();
      workerName = worker.name;
      workerPhone = worker.phone;
      workerId = workersSnap.docs[0].id;
    }

    const bookingId = `bkg-${Date.now()}`;
    const booking = {
      id: bookingId,
      userId: uid ?? "demo",
      serviceId,
      serviceName: service.name,
      serviceCategory: service.category,
      serviceImage: service.image ?? null,
      status: workerId ? "TECHNICIAN_ASSIGNED" : "BOOKING_CONFIRMED",
      workerName,
      workerPhone,
      workerId,
      address,
      scheduledAt,
      notes: notes ?? "",
      totalAmount: service.discountedPrice ?? service.basePrice,
      startOtp: Math.floor(1000 + Math.random() * 9000).toString(),
      endOtp: Math.floor(1000 + Math.random() * 9000).toString(),
      createdAt: new Date().toISOString(),
    };

    await db.collection("bookings").doc(bookingId).set(booking);

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create booking" },
      { status: 500 }
    );
  }
}
