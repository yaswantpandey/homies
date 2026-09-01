import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyToken } from "@/lib/firebase-admin";

// GET /api/profile — Get current user's profile
export async function GET(req: NextRequest) {
  try {
    const uid = await verifyToken(req.headers.get("authorization"));
    if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = getAdminDb();
    if (!db) return NextResponse.json({ success: true, profile: null, source: "no-db" });

    const doc = await db.collection("users").doc(uid).get();

    if (!doc.exists) {
      return NextResponse.json({ success: true, profile: null });
    }

    return NextResponse.json({ success: true, profile: { id: doc.id, ...doc.data() } });
  } catch (error: any) {
    console.error("[GET /api/profile]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/profile — Create or update user profile (upsert)
export async function POST(req: NextRequest) {
  try {
    const uid = await verifyToken(req.headers.get("authorization"));
    const body = await req.json();

    // Use uid from token or from body (for initial creation)
    const userId = uid ?? body.uid;
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = getAdminDb();
    if (!db) {
      // In-memory / client fallback mode response when db is not configured
      return NextResponse.json({ success: true, profile: { uid: userId, name: body.name ?? "User", email: body.email ?? "", phone: body.phone ?? "" }, source: "fallback" });
    }

    const ref = db.collection("users").doc(userId);
    const existing = await ref.get();

    const profile = {
      uid: userId,
      name: body.name ?? existing.data()?.name ?? "User",
      email: body.email ?? existing.data()?.email ?? "",
      phone: body.phone ?? existing.data()?.phone ?? "",
      photoURL: body.photoURL ?? existing.data()?.photoURL ?? "",
      membership: existing.data()?.membership ?? "FREE",
      addresses: existing.data()?.addresses ?? [],
      updatedAt: new Date().toISOString(),
      ...(existing.exists ? {} : { createdAt: new Date().toISOString() }),
    };

    await ref.set(profile, { merge: true });
    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error("[POST /api/profile]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH /api/profile — Update specific fields
export async function PATCH(req: NextRequest) {
  try {
    const uid = await verifyToken(req.headers.get("authorization"));
    if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const allowed = ["name", "phone", "photoURL", "addresses", "membership"];
    const updates: Record<string, any> = { updatedAt: new Date().toISOString() };

    for (const key of allowed) {
      if (key in body) updates[key] = body[key];
    }

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ success: true, updates, source: "fallback" });
    }

    await db.collection("users").doc(uid).update(updates);

    return NextResponse.json({ success: true, updates });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
