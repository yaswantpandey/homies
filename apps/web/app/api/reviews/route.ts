import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { authenticate } from "@/lib/api-auth";
import { mapReviewRow } from "@/lib/mappers";
import {
  getClientIp,
  isPlainObject,
  isValidDocId,
  mutationRateLimiter,
  sanitizeString,
} from "@/lib/security";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

// GET /api/reviews?serviceId=<id> OR /api/reviews?mine=1
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mine = searchParams.get("mine") === "1";

  if (mine) {
    const auth = await authenticate(req);
    if (auth.error) return auth.error;

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", auth.principal.uid)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) {
        return NextResponse.json({ error: "Unable to load your reviews" }, { status: 503 });
      }

      const reviews = (data ?? []).map((row) => mapReviewRow(row as Record<string, unknown>));
      return NextResponse.json({ success: true, reviews }, { headers: NO_STORE });
    } catch {
      return NextResponse.json({ error: "Unable to load your reviews" }, { status: 503 });
    }
  }

  const serviceId = searchParams.get("serviceId")?.trim() || "";
  if (!isValidDocId(serviceId)) {
    return NextResponse.json({ error: "Valid serviceId is required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
  if (!supabase) {
    return NextResponse.json(
      {
        success: true,
        reviews: [],
        summary: { rating: 0, reviewCount: 0 },
        source: "fallback",
      },
      { headers: NO_STORE }
    );
  }

  try {
    const [{ data: reviewRows, error: revErr }, { data: svcRow }] = await Promise.all([
      supabase
        .from("reviews")
        .select("*")
        .eq("service_id", serviceId)
        .eq("is_visible", true)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("services")
        .select("rating, review_count")
        .eq("id", serviceId)
        .maybeSingle(),
    ]);

    if (revErr) {
      return NextResponse.json({ error: "Unable to read service reviews" }, { status: 503 });
    }

    const reviews = (reviewRows ?? []).map((row) => mapReviewRow(row as Record<string, unknown>));
    const svcObj = svcRow as Record<string, unknown> | null;
    const reviewCount =
      typeof svcObj?.review_count === "number" && Number.isFinite(svcObj.review_count)
        ? svcObj.review_count
        : reviews.length;
    const rating =
      reviewCount > 0 && svcObj?.rating !== undefined && Number.isFinite(Number(svcObj.rating))
        ? Number(svcObj.rating)
        : 0;

    return NextResponse.json(
      {
        success: true,
        reviews,
        summary: { rating, reviewCount },
        source: "supabase",
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read service reviews" }, { status: 503 });
  }
}

// POST /api/reviews — Customer submits verified rating & review for their completed booking
export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rate = mutationRateLimiter.check(`review:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
  if (Object.keys(body).some((key) => !["bookingId", "rating", "comment"].includes(key))) {
    return NextResponse.json({ error: "Only bookingId, rating, and comment are allowed" }, { status: 400 });
  }

  const bookingId = typeof body.bookingId === "string" ? body.bookingId.trim() : "";
  if (!isValidDocId(bookingId)) {
    return NextResponse.json({ error: "Invalid bookingId" }, { status: 400 });
  }

  const rating = body.rating;
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be an integer from 1 to 5" }, { status: 400 });
  }

  if (body.comment !== undefined && typeof body.comment !== "string") {
    return NextResponse.json({ error: "Review comment must be text" }, { status: 400 });
  }
  const comment = sanitizeString(body.comment, 600) ?? "";

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", auth.principal.uid)
      .maybeSingle();

    const profileName =
      typeof (profileRow as Record<string, unknown> | null)?.name === "string"
        ? sanitizeString((profileRow as Record<string, unknown>).name, 60)
        : null;
    const emailFallback = auth.principal.email
      ? sanitizeString(auth.principal.email.split("@")[0], 40)
      : null;
    const authorName = profileName || emailFallback || "Verified Customer";

    const reviewId = `rev_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;
    const { data: rpcResult, error: rpcError } = await supabase.rpc("submit_booking_review", {
      p_review_id: reviewId,
      p_booking_id: bookingId,
      p_user_id: auth.principal.uid,
      p_author_name: authorName,
      p_rating: rating,
      p_comment: comment,
    });

    if (rpcError || !rpcResult || typeof rpcResult !== "object") {
      return NextResponse.json({ error: "Unable to submit review" }, { status: 500 });
    }

    const res = rpcResult as Record<string, unknown>;
    if (res.ok !== true || !res.review || typeof res.review !== "object") {
      return NextResponse.json(
        { error: typeof res.error === "string" ? res.error : "Unable to submit review" },
        { status: typeof res.status === "number" ? res.status : 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        review: mapReviewRow(res.review as Record<string, unknown>),
        serviceRating: Number(res.serviceRating ?? rating),
        serviceReviewCount: Number(res.serviceReviewCount ?? 1),
      },
      { status: 201, headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to submit review" }, { status: 500 });
  }
}
