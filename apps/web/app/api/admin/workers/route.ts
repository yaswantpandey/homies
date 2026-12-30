import { authenticate } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import { mapWorkerRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const VALID_KYC_STATUSES = new Set(["PENDING", "VERIFIED", "REJECTED"]);

// GET /api/admin/workers?status=&search=
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    if (status && status !== "ALL" && !VALID_KYC_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid KYC status filter" }, { status: 400 });
    }

    const search = searchParams.get("search")?.trim().slice(0, 80).toLowerCase();

    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    let query = supabase
      .from("workers")
      .select("*")
      .order("submitted_at", { ascending: false })
      .limit(100);

    if (status && status !== "ALL") {
      query = query.eq("kyc_status", status);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Unable to read workers" }, { status: 503 });
    }

    let workers = (data ?? []).map((row) => mapWorkerRow(row as Record<string, unknown>));

    if (search) {
      workers = workers.filter(
        (w) => w.name.toLowerCase().includes(search) || w.phone.includes(search)
      );
    }

    // Generate short-lived signed preview URLs for KYC documents stored in private bucket
    const withUrls = await Promise.all(
      workers.map(async (w) => {
        let aadhaarDocUrl = "";
        let panDocUrl = "";
        if (w.aadhaarDocPath && typeof supabase.storage?.from === "function") {
          const { data: signed } = await supabase.storage
            .from("kyc-documents")
            .createSignedUrl(w.aadhaarDocPath, 600)
            .catch(() => ({ data: null }));
          aadhaarDocUrl = signed?.signedUrl ?? "";
        }
        if (w.panDocPath && typeof supabase.storage?.from === "function") {
          const { data: signed } = await supabase.storage
            .from("kyc-documents")
            .createSignedUrl(w.panDocPath, 600)
            .catch(() => ({ data: null }));
          panDocUrl = signed?.signedUrl ?? "";
        }
        return {
          ...w,
          ...(aadhaarDocUrl ? { aadhaarDocUrl } : {}),
          ...(panDocUrl ? { panDocUrl } : {}),
        };
      })
    );

    return NextResponse.json(
      { success: true, count: withUrls.length, workers: withUrls },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read workers" }, { status: 503 });
  }
}

// PATCH /api/admin/workers — Update KYC status
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ success: false, error: "Invalid request payload" }, { status: 400 });
  }

  const { workerId, kycStatus } = body;
  if (
    !isValidDocId(workerId) ||
    typeof kycStatus !== "string" ||
    !VALID_KYC_STATUSES.has(kycStatus)
  ) {
    return NextResponse.json(
      { success: false, error: "Valid workerId and kycStatus required" },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("workers")
      .select("id")
      .eq("id", workerId)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ success: false, error: "Worker not found" }, { status: 404 });
    }

    const now = new Date().toISOString();
    const { error } = await supabase
      .from("workers")
      .update({
        kyc_status: kycStatus,
        is_available: kycStatus === "VERIFIED",
        kyc_reviewed_by: auth.principal.uid,
        kyc_reviewed_at: now,
        updated_at: now,
      })
      .eq("id", workerId);

    if (error) {
      return NextResponse.json({ error: "Unable to update worker" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, workerId, kycStatus },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update worker" }, { status: 500 });
  }
}
