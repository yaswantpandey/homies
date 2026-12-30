import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { mapDeadLetterRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const NO_STORE = { "Cache-Control": "private, no-store" };
const VALID_DLQ_STATUS = new Set(["FAILED", "RETRYING", "RESOLVED"]);

// GET /api/admin/dead-letters — Inspect failed background jobs queued for recovery
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data, error } = await supabase
      .from("dead_letter_queue")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: "Unable to read dead-letter queue" }, { status: 503 });
    }

    const entries = (data ?? []).map((row) =>
      mapDeadLetterRow(row as Record<string, unknown>)
    );

    return NextResponse.json({ success: true, count: entries.length, entries }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Unable to read dead-letter queue" }, { status: 503 });
  }
}

// PATCH /api/admin/dead-letters — Update DLQ item status (RESOLVED / RETRYING / FAILED)
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (
    !isPlainObject(body) ||
    !isValidDocId(body.id) ||
    typeof body.status !== "string" ||
    !VALID_DLQ_STATUS.has(body.status)
  ) {
    return NextResponse.json({ error: "Valid dead-letter id and status required" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("dead_letter_queue")
      .select("id")
      .eq("id", body.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Dead-letter entry not found" }, { status: 404 });
    }

    const { error } = await supabase
      .from("dead_letter_queue")
      .update({
        status: body.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);

    if (error) {
      return NextResponse.json({ error: "Unable to update dead-letter entry" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: body.id, status: body.status }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Unable to update dead-letter entry" }, { status: 500 });
  }
}
