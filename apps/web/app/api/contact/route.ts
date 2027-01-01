import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { authenticate } from "@/lib/api-auth";
import {
  INQUIRY_STATUSES,
  sanitizeInquiryPayload,
  type InquiryStatus,
} from "@/lib/contact";
import { recordDeadLetter } from "@/lib/dead-letter";
import {
  contactRateLimiter,
  getClientIp,
  isPlainObject,
  isValidDocId,
} from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };
const VALID_STATUSES = new Set<string>(INQUIRY_STATUSES);

function mapInquiryRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ""),
    userId: typeof row.user_id === "string" ? row.user_id : null,
    name: String(row.name ?? ""),
    phone: typeof row.phone === "string" ? row.phone : null,
    email: typeof row.email === "string" ? row.email : null,
    subject: String(row.subject ?? "General Query"),
    message: String(row.message ?? ""),
    source: String(row.source ?? "contact"),
    status: String(row.status ?? "OPEN"),
    referenceUrl: typeof row.reference_url === "string" ? row.reference_url : null,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

// POST /api/contact — Persist customer support, membership, careers, or press inquiries
export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rate = contactRateLimiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute and try again." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const rawBody: unknown = await req.json().catch(() => null);
  const parsed = sanitizeInquiryPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400, headers: NO_STORE });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Support desk storage is temporarily unavailable. Call +91 91980 65478 or email rayaraservices@gmail.com.",
      },
      { status: 503, headers: NO_STORE }
    );
  }

  let userId: string | null = null;
  if (req.headers.get("authorization")?.startsWith("Bearer ")) {
    const auth = await authenticate(req);
    if (auth.principal?.uid) {
      userId = auth.principal.uid;
    }
  }

  const nowIso = new Date().toISOString();
  const inquiryId = `inq_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;

  try {
    const { data, error } = await supabase
      .from("support_inquiries")
      .insert({
        id: inquiryId,
        user_id: userId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        source: parsed.data.source,
        status: "OPEN",
        reference_url: parsed.data.referenceUrl,
        client_ip: clientIp,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select("id, source, status, created_at")
      .single();

    if (error || !data) {
      await recordDeadLetter(supabase, {
        topic: "contact.inquiry",
        correlationId: inquiryId,
        payloadSummary: { source: parsed.data.source, subject: parsed.data.subject },
        error: error ?? new Error("Insert returned no inquiry row"),
      });
      return NextResponse.json(
        {
          error:
            "Could not save your inquiry right now. Please retry or call +91 91980 65478.",
        },
        { status: 503, headers: NO_STORE }
      );
    }

    return NextResponse.json(
      {
        success: true,
        inquiry: {
          id: String((data as Record<string, unknown>).id ?? inquiryId),
          source: String((data as Record<string, unknown>).source ?? parsed.data.source),
          status: String((data as Record<string, unknown>).status ?? "OPEN"),
          createdAt: String((data as Record<string, unknown>).created_at ?? nowIso),
        },
      },
      { status: 201, headers: NO_STORE }
    );
  } catch (err) {
    await recordDeadLetter(supabase, {
      topic: "contact.inquiry",
      correlationId: inquiryId,
      payloadSummary: { source: parsed.data.source, subject: parsed.data.subject },
      error: err,
    });
    return NextResponse.json(
      { error: "Could not save your inquiry right now. Please retry." },
      { status: 503, headers: NO_STORE }
    );
  }
}

// GET /api/contact — Admin inbox view of submitted inquiries
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503, headers: NO_STORE });
  }

  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get("status")?.trim().toUpperCase();
  if (statusFilter && !VALID_STATUSES.has(statusFilter)) {
    return NextResponse.json({ error: "Invalid inquiry status filter" }, { status: 400, headers: NO_STORE });
  }

  try {
    let query = supabase
      .from("support_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Failed to load inquiries" }, { status: 503, headers: NO_STORE });
    }

    const inquiries = (data ?? []).map((row) => mapInquiryRow(row as Record<string, unknown>));
    return NextResponse.json({ success: true, inquiries }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Failed to load inquiries" }, { status: 503, headers: NO_STORE });
  }
}

// PATCH /api/contact — Admin status update
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body) || !isValidDocId(body.inquiryId)) {
    return NextResponse.json({ error: "Valid inquiryId is required" }, { status: 400, headers: NO_STORE });
  }

  const status = typeof body.status === "string" ? body.status.trim().toUpperCase() : "";
  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid inquiry status" }, { status: 400, headers: NO_STORE });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503, headers: NO_STORE });
  }

  try {
    const { data, error } = await supabase
      .from("support_inquiries")
      .update({
        status: status as InquiryStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.inquiryId)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Failed to update inquiry" }, { status: 503, headers: NO_STORE });
    }
    if (!data) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404, headers: NO_STORE });
    }

    return NextResponse.json(
      { success: true, inquiry: mapInquiryRow(data as Record<string, unknown>) },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Failed to update inquiry" }, { status: 503, headers: NO_STORE });
  }
}
