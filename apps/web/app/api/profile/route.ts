import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { mapProfileRow } from "@/lib/mappers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  isPlainObject,
  isValidEmail,
  sanitizeAddresses,
  sanitizeHealthCard,
  sanitizePhotoUrl,
  sanitizeString,
} from "@/lib/security";

function customerProfile(row: Record<string, unknown>) {
  const { adminNotes: _internal, ...profile } = mapProfileRow(row);
  return profile;
}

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

    const [{ data: row, error }, { data: workerRow, error: workerError }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", auth.principal.uid).maybeSingle(),
      supabase
        .from("workers")
        .select("id, kyc_status, partner_ref")
        .eq("id", auth.principal.uid)
        .maybeSingle(),
    ]);

    if (error || workerError) {
      return NextResponse.json({ error: "Unable to load profile" }, { status: 500 });
    }
    const workerObj = workerRow as Record<string, unknown> | null;
    const isTechnician = Boolean(workerObj);
    const role = isTechnician ? "technician" : "customer";
    if (!row) {
      return NextResponse.json(
        { success: true, role, profile: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        role,
        profile: {
          ...customerProfile(row as Record<string, unknown>),
          isTechnician,
          ...(workerObj
            ? {
                workerKycStatus: String(workerObj.kyc_status ?? "PENDING"),
                workerPartnerRef: String(workerObj.partner_ref ?? ""),
              }
            : {}),
        },
      },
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

  const healthCard = sanitizeHealthCard(body.healthCard);
  if ("healthCard" in body && healthCard === null) {
    return NextResponse.json({ error: "Invalid Home Health Card payload" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data: existingRow, error: lookupError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (lookupError) return NextResponse.json({ error: "Unable to check profile" }, { status: 503 });
    const existing = existingRow as Record<string, unknown> | null;
    if (existing?.account_status === "SUSPENDED") {
      return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    }

    const now = new Date().toISOString();
    // Only write customer-editable columns. Do not put an old plan or status back
    // if an admin changes the account between the profile read and save.
    const record = {
      id: userId,
      ...(name !== undefined && name ? { name } : {}),
      ...(email !== undefined ? { email } : !existing ? { email: auth.principal.email } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(photoURL !== undefined ? { photo_url: photoURL } : {}),
      ...(notifications ? { notifications } : {}),
      ...(healthCard ? { health_card: healthCard } : {}),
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
      { success: true, profile: customerProfile(saved as Record<string, unknown>) },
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

  if ("healthCard" in body) {
    const healthCard = sanitizeHealthCard(body.healthCard);
    if (healthCard === null) {
      return NextResponse.json({ error: "Invalid Home Health Card payload" }, { status: 400 });
    }
    if (healthCard !== undefined) {
      dbUpdates.health_card = healthCard;
      clientUpdates.healthCard = healthCard;
    }
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data: saved, error } = await supabase
      .from("profiles")
      .update(dbUpdates)
      .eq("id", uid)
      .select("id")
      .maybeSingle();
    if (!error && !saved) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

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
