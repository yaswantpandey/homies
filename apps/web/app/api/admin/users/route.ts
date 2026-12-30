import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { mapProfileRow } from "@/lib/mappers";
import {
  isPlainObject,
  isValidDocId,
  isValidEmail,
  sanitizeAddresses,
  sanitizeString,
} from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { Address } from "@/lib/types";

const NO_STORE = { "Cache-Control": "private, no-store" };
const VALID_MEMBERSHIPS = new Set(["FREE", "SMART_CARE", "FAMILY_CARE_PLUS"]);
const VALID_ACCOUNT_STATUS = new Set(["ACTIVE", "SUSPENDED"]);

function serializeUserRow(
  row: Record<string, unknown>,
  bookingStats?: { count: number; totalSpent: number }
) {
  const mapped = mapProfileRow(row);
  const membership = VALID_MEMBERSHIPS.has(mapped.membership) ? mapped.membership : "FREE";
  const accountStatus = VALID_ACCOUNT_STATUS.has(mapped.accountStatus)
    ? mapped.accountStatus
    : "ACTIVE";

  return {
    id: mapped.id,
    uid: mapped.uid,
    name: mapped.name || "Unnamed Customer",
    email: mapped.email,
    phone: mapped.phone,
    photoURL: mapped.photoURL,
    membership,
    accountStatus,
    addressesCount: mapped.addresses.length,
    addresses: mapped.addresses.slice(0, 5),
    adminNotes: mapped.adminNotes,
    bookingCount: bookingStats?.count ?? 0,
    totalSpent: bookingStats?.totalSpent ?? 0,
    createdAt: mapped.createdAt,
    updatedAt: mapped.updatedAt,
  };
}

// GET /api/admin/users?search=&membership=&status=
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const membershipFilter = searchParams.get("membership")?.trim();
    const statusFilter = searchParams.get("status")?.trim();
    const search = searchParams.get("search")?.trim().slice(0, 80).toLowerCase();

    if (membershipFilter && membershipFilter !== "ALL" && !VALID_MEMBERSHIPS.has(membershipFilter)) {
      return NextResponse.json({ error: "Invalid membership filter" }, { status: 400 });
    }
    if (statusFilter && statusFilter !== "ALL" && !VALID_ACCOUNT_STATUS.has(statusFilter)) {
      return NextResponse.json({ error: "Invalid account status filter" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const [{ data: profileRows, error: profileErr }, { data: bookingRows }] = await Promise.all([
      supabase.from("profiles").select("*").limit(100),
      supabase.from("bookings").select("user_id, status, total_amount").limit(400),
    ]);

    if (profileErr) {
      return NextResponse.json({ error: "Unable to read customers" }, { status: 503 });
    }

    const bookingStatsMap = new Map<string, { count: number; totalSpent: number }>();
    for (const bRaw of bookingRows ?? []) {
      const b = bRaw as Record<string, unknown>;
      const uid = String(b.user_id ?? b.userId ?? "");
      if (!uid) continue;
      const curr = bookingStatsMap.get(uid) ?? { count: 0, totalSpent: 0 };
      curr.count += 1;
      if (b.status === "PAYMENT_SETTLED" || b.status === "JOB_COMPLETED") {
        curr.totalSpent += Number(b.total_amount ?? b.totalAmount) || 0;
      }
      bookingStatsMap.set(uid, curr);
    }

    let users = (profileRows ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return serializeUserRow(r, bookingStatsMap.get(String(r.id)));
    });

    if (membershipFilter && membershipFilter !== "ALL") {
      users = users.filter((u) => u.membership === membershipFilter);
    }
    if (statusFilter && statusFilter !== "ALL") {
      users = users.filter((u) => u.accountStatus === statusFilter);
    }
    if (search) {
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.phone.toLowerCase().includes(search) ||
          u.id.toLowerCase().includes(search)
      );
    }

    users.sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));

    return NextResponse.json(
      { success: true, count: users.length, users },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read customers" }, { status: 503 });
  }
}

// POST /api/admin/users — Admin pre-register / create a customer CRM record
export async function POST(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid customer payload" }, { status: 400 });
  }

  const name = sanitizeString(body.name, 100);
  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Customer name must be 2 to 100 characters." }, { status: 400 });
  }
  const email = sanitizeString(body.email, 160) ?? "";
  if (email && !isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid customer email format." }, { status: 400 });
  }
  const phone = sanitizeString(body.phone, 24) ?? "";
  const membership =
    typeof body.membership === "string" && VALID_MEMBERSHIPS.has(body.membership)
      ? body.membership
      : "FREE";
  const adminNotes = sanitizeString(body.adminNotes, 500) ?? "";

  let addresses: Address[] = [];
  if (body.addresses !== undefined) {
    const clean = sanitizeAddresses(body.addresses);
    if (!clean) {
      return NextResponse.json({ error: "Invalid Prayagraj customer address." }, { status: 422 });
    }
    addresses = clean;
  }

  const rawUid =
    typeof body.uid === "string" && body.uid.trim()
      ? body.uid.trim()
      : `cust_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  if (!isValidDocId(rawUid)) {
    return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", rawUid)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "Customer record with this ID already exists." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const record = {
      id: rawUid,
      name,
      email: email || null,
      phone,
      photo_url: "",
      membership,
      account_status: "ACTIVE",
      addresses,
      notifications: { whatsapp: true, sms: true },
      admin_notes: adminNotes,
      created_at: now,
      updated_at: now,
    };

    const { data: savedRow, error } = await supabase
      .from("profiles")
      .insert(record)
      .select("*")
      .single();

    if (error || !savedRow) {
      return NextResponse.json({ error: "Unable to create customer" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, user: serializeUserRow(savedRow as Record<string, unknown>) },
      { status: 201, headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to create customer" }, { status: 500 });
  }
}

// PATCH /api/admin/users — Manage customer membership, status, contact info & CRM notes
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body) || !isValidDocId(body.uid)) {
    return NextResponse.json({ error: "Valid customer uid is required" }, { status: 400 });
  }

  const dbPatch: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const name = sanitizeString(body.name, 100);
    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Customer name must be 2 to 100 characters." }, { status: 400 });
    }
    dbPatch.name = name;
  }
  if (body.phone !== undefined) {
    const phone = sanitizeString(body.phone, 24);
    if (phone === undefined) return NextResponse.json({ error: "Invalid phone value." }, { status: 400 });
    dbPatch.phone = phone;
  }
  if (body.membership !== undefined) {
    if (typeof body.membership !== "string" || !VALID_MEMBERSHIPS.has(body.membership)) {
      return NextResponse.json({ error: "Invalid membership tier." }, { status: 400 });
    }
    dbPatch.membership = body.membership;
  }
  if (body.accountStatus !== undefined) {
    if (typeof body.accountStatus !== "string" || !VALID_ACCOUNT_STATUS.has(body.accountStatus)) {
      return NextResponse.json({ error: "Invalid account status." }, { status: 400 });
    }
    dbPatch.account_status = body.accountStatus;
  }
  if (body.adminNotes !== undefined) {
    if (typeof body.adminNotes !== "string") {
      return NextResponse.json({ error: "Admin notes must be text." }, { status: 400 });
    }
    dbPatch.admin_notes = sanitizeString(body.adminNotes, 500) ?? "";
  }

  if (Object.keys(dbPatch).length === 0) {
    return NextResponse.json({ error: "No editable customer fields provided." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", body.uid)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (body.uid === auth.principal.uid && dbPatch.account_status === "SUSPENDED") {
      return NextResponse.json({ error: "You cannot suspend your own account." }, { status: 409 });
    }
    dbPatch.updated_at = new Date().toISOString();
    const { data: updatedRow, error } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", body.uid)
      .select("*")
      .single();

    if (error || !updatedRow) {
      return NextResponse.json({ error: "Unable to update customer" }, { status: 500 });
    }

    // CRM-only contacts have no Supabase Auth identity. signOut requires an access token,
    // so check account_status in authenticate() even for sessions created before the ban.
    if (dbPatch.account_status && !body.uid.startsWith("cust_")) {
      const { error: authError } = await supabase.auth.admin.updateUserById(body.uid, {
        ban_duration: dbPatch.account_status === "SUSPENDED" ? "876000h" : "none",
      });
      if (authError) {
        return NextResponse.json(
          { error: "Profile saved, but the sign-in status could not be synced. Retry the status update." },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { success: true, user: serializeUserRow(updatedRow as Record<string, unknown>) },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update customer" }, { status: 500 });
  }
}
