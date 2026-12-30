import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { mapProfileRow } from "@/lib/mappers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  isPlainObject,
  isValidEmail,
  sanitizeAddresses,
  sanitizePhotoUrl,
  sanitizeString,
} from "@/lib/security";

function sanitizeNotifications(
  value: unknown
): { whatsapp: boolean; sms: boolean } | null | undefined {
  if (value === undefined) return undefined;
  if (!isPlainObject(value)) return null;
  if (typeof value.whatsapp !== "boolean" && typeof value.sms !== "boolean") return null;
  return {
    whatsapp: typeof value.whatsapp === "boolean" ? value.whatsapp : true,
    sms: typeof value.sms === "boolean" ? value.sms : true,
  };
}

// GET /api/profile — Get current user's profile
export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: row, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", auth.principal.uid)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Unable to load profile" }, { status: 500 });
    }
    if (!row) {
      return NextResponse.json(
        { success: true, profile: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return NextResponse.json(
      { success: true, profile: mapProfileRow(row as Record<string, unknown>) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to load profile" }, { status: 500 });
  }
}

// POST /api/profile — Create or update user profile (upsert)
export async function POST(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;
  const userId = auth.principal.uid;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Expected a valid profile object" }, { status: 400 });
  }

  const name = sanitizeString(body.name, 100);
  const email = sanitizeString(body.email, 160);
  if (email !== undefined && email !== "" && !isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
  }

  const phone = sanitizeString(body.phone, 24);
  const photoURL = sanitizePhotoUrl(body.photoURL);
  if (photoURL === null) {
    return NextResponse.json({ error: "Invalid profile photo URL" }, { status: 400 });
  }

  const notifications = sanitizeNotifications(body.notifications);
  if (notifications === null) {
    return NextResponse.json({ error: "Invalid notification preferences" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data: existingRow } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    const existing = existingRow as Record<string, unknown> | null;
    if (existing?.account_status === "SUSPENDED") {
      return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    }

    const now = new Date().toISOString();
    const record = {
      id: userId,
      name: name !== undefined ? name || String(existing?.name ?? "User") : String(existing?.name ?? "User"),
      email: email !== undefined ? email : String(existing?.email ?? auth.principal.email ?? ""),
      phone: phone !== undefined ? phone : String(existing?.phone ?? ""),
      photo_url: photoURL !== undefined ? photoURL : String(existing?.photo_url ?? ""),
      membership: typeof existing?.membership === "string" ? existing.membership : "FREE",
      account_status: existing?.account_status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
      addresses: Array.isArray(existing?.addresses) ? existing.addresses : [],
      notifications:
        notifications ??
        (existing?.notifications && typeof existing.notifications === "object"
          ? existing.notifications
          : { whatsapp: true, sms: true }),
      created_at:
        typeof existing?.created_at === "string" && existing.created_at
          ? existing.created_at
          : now,
      updated_at: now,
    };

    const { data: saved, error } = await supabase
      .from("profiles")
      .upsert(record, { onConflict: "id" })
      .select("*")
      .single();

    if (error || !saved) {
      return NextResponse.json({ error: "Unable to save profile" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, profile: mapProfileRow(saved as Record<string, unknown>) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to save profile" }, { status: 500 });
  }
}

// PATCH /api/profile — Update specific fields
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;
  const uid = auth.principal.uid;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Expected a valid profile object" }, { status: 400 });
  }

  const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const clientUpdates: Record<string, unknown> = { updatedAt: dbUpdates.updated_at };

  const name = sanitizeString(body.name, 100);
  const phone = sanitizeString(body.phone, 24);
  const photoURL = sanitizePhotoUrl(body.photoURL);
  const notifications = sanitizeNotifications(body.notifications);

  if (name !== undefined) {
    if (!name) return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
    dbUpdates.name = name;
    clientUpdates.name = name;
  }
  if (phone !== undefined) {
    dbUpdates.phone = phone;
    clientUpdates.phone = phone;
  }
  if (photoURL === null) {
    return NextResponse.json({ error: "Invalid profile photo URL" }, { status: 400 });
  }
  if (photoURL !== undefined) {
    dbUpdates.photo_url = photoURL;
    clientUpdates.photoURL = photoURL;
  }

  if ("addresses" in body) {
    const addresses = sanitizeAddresses(body.addresses);
    if (!addresses) {
      return NextResponse.json({ error: "Invalid service addresses payload" }, { status: 400 });
    }
    dbUpdates.addresses = addresses;
    clientUpdates.addresses = addresses;
  }

  if (notifications === null) {
    return NextResponse.json({ error: "Invalid notification preferences" }, { status: 400 });
  }
  if (notifications !== undefined) {
    dbUpdates.notifications = notifications;
    clientUpdates.notifications = notifications;
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { error } = await supabase
      .from("profiles")
      .update(dbUpdates)
      .eq("id", uid);

    if (error) {
      return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, updates: clientUpdates },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
  }
}
