import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { backendStore } from "@/lib/backend-store";

// GET /api/admin/bookings?status=&search=&limit=50
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const limitN = parseInt(searchParams.get("limit") ?? "50");

    const db = getAdminDb();
    if (!db) {
      const bookings = backendStore.getBookings();
      return NextResponse.json({ success: true, count: bookings.length, bookings, source: "backendStore" });
    }

    let query: FirebaseFirestore.Query = db.collection("bookings").orderBy("createdAt", "desc");

    if (status && status !== "ALL") {
      query = query.where("status", "==", status);
    }

    const snapshot = await query.limit(limitN).get();
    const bookings = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return NextResponse.json({ success: true, count: bookings.length, bookings });
  } catch (error: any) {
    return NextResponse.json({ success: true, bookings: backendStore.getBookings(), source: "fallback" });
  }
}
