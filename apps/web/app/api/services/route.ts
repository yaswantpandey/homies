import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { backendStore } from "@/lib/backend-store";
import { SERVICES } from "@/lib/constants";

// GET /api/services?category=&search=&mostBooked=true
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category    = searchParams.get("category");
    const search      = searchParams.get("search")?.toLowerCase();
    const mostBooked  = searchParams.get("mostBooked") === "true";

    const db = getAdminDb();
    if (!db) {
      const services = backendStore.getServices(category ?? undefined, search, mostBooked);
      return NextResponse.json({ success: true, count: services.length, services, source: "backendStore" });
    }

    let query: FirebaseFirestore.Query = db.collection("services");

    if (category && category !== "all") {
      query = query.where("category", "==", category);
    }

    if (mostBooked) {
      query = query.where("isMostBooked", "==", true);
    }

    const snapshot = await query.get();
    let services = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (search) {
      services = services.filter(
        (s: any) =>
          s.name?.toLowerCase().includes(search) ||
          s.subcategory?.toLowerCase().includes(search) ||
          s.description?.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      success: true,
      count: services.length,
      services,
    }, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: true, count: SERVICES.length, services: SERVICES, source: "fallback" });
  }
}
