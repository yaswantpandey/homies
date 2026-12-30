import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { SERVICES, CATEGORIES } from "@/lib/constants";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

function matchesSecret(supplied: string | null, expected: string | undefined): boolean {
  if (!supplied || !expected) return false;
  const a = createHash("sha256").update(supplied, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

// POST /api/seed — Seeds Supabase Postgres with initial catalog data (services & categories only)
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-seed-secret");
  if (
    process.env.NODE_ENV === "production" &&
    !matchesSecret(secret, process.env.SEED_SECRET)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database not configured" },
        { status: 503 }
      );
    }

    const now = new Date().toISOString();
    const catRows = CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      label: cat.label,
      color: cat.color,
      bg_color: cat.bgColor,
      subcategories: cat.subcategories,
      sort_order: idx,
      is_active: true,
      updated_at: now,
    }));
    const { error: catErr } = await supabase
      .from("categories")
      .upsert(catRows, { onConflict: "id" });
    if (catErr) throw catErr;

    const svcRows = SERVICES.map((svc) => ({
      id: svc.id,
      category: svc.category,
      subcategory: svc.subcategory,
      name: svc.name,
      description: svc.description,
      base_price: svc.basePrice,
      discounted_price: svc.discountedPrice ?? null,
      duration: svc.duration,
      rating: svc.rating,
      review_count: svc.reviewCount,
      inclusions: svc.inclusions,
      exclusions: svc.exclusions,
      image_url: svc.imageUrl ?? null,
      is_most_booked: svc.isMostBooked === true,
      is_active: true,
      updated_at: now,
    }));
    const { error: svcErr } = await supabase
      .from("services")
      .upsert(svcRows, { onConflict: "id" });
    if (svcErr) throw svcErr;

    return NextResponse.json({
      success: true,
      results: [
        `Seeded ${CATEGORIES.length} categories`,
        `Seeded ${SERVICES.length} services`,
      ],
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Seed operation failed" },
      { status: 500 }
    );
  }
}
