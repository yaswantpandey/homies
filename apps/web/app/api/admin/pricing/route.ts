import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { defaultPricingConfig, parsePricingConfig } from "@/lib/admin-catalog";
import { isPlainObject } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const NO_STORE = { "Cache-Control": "private, no-store" };

// GET /api/admin/pricing — Read membership plans, coupons & catalog pricing summary
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const [{ data: pricingRow }, { data: svcRows }, { data: catRows }] = await Promise.all([
      supabase
        .from("platform_settings")
        .select("membership_plans, coupons, updated_at")
        .eq("id", "pricing")
        .maybeSingle(),
      supabase.from("services").select("base_price, discounted_price"),
      supabase.from("categories").select("id, label"),
    ]);

    const defaults = defaultPricingConfig();
    const rawPricing = pricingRow as Record<string, unknown> | null;
    const parsed = rawPricing
      ? parsePricingConfig({
          membershipPlans: rawPricing.membership_plans,
          coupons: rawPricing.coupons,
        })
      : null;
    const pricing = parsed?.data ?? defaults;

    let discountedCount = 0;
    let totalEffective = 0;
    let serviceCount = 0;
    for (const row of svcRows ?? []) {
      const s = row as Record<string, unknown>;
      const base = Number(s.base_price ?? s.basePrice) || 0;
      const rawDisc = s.discounted_price ?? s.discountedPrice;
      const disc = typeof rawDisc === "number" && rawDisc < base ? rawDisc : null;
      if (disc !== null) discountedCount++;
      totalEffective += disc ?? base;
      serviceCount++;
    }

    const categories = (catRows ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return {
        id: String(r.id),
        label: String(r.label || r.id),
      };
    });

    return NextResponse.json(
      {
        success: true,
        pricing: {
          ...pricing,
          updatedAt:
            typeof rawPricing?.updated_at === "string" ? rawPricing.updated_at : undefined,
        },
        summary: {
          serviceCount,
          discountedCount,
          averageEffectivePrice: serviceCount ? Math.round(totalEffective / serviceCount) : 0,
        },
        categories,
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read pricing settings" }, { status: 503 });
  }
}

// PUT /api/admin/pricing — Save membership plans and promo coupon rules
export async function PUT(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  const parsed = parsePricingConfig(body);
  if (!parsed.data) {
    return NextResponse.json({ error: parsed.error || "Invalid pricing config" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const now = new Date().toISOString();
    const { error } = await supabase.from("platform_settings").upsert(
      {
        id: "pricing",
        membership_plans: parsed.data.membershipPlans,
        coupons: parsed.data.coupons,
        updated_at: now,
        updated_by: auth.principal.uid,
      },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json({ error: "Unable to save pricing configuration" }, { status: 503 });
    }

    return NextResponse.json(
      {
        success: true,
        pricing: { ...parsed.data, updatedAt: now, updatedBy: auth.principal.uid },
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to save pricing configuration" }, { status: 503 });
  }
}

// PATCH /api/admin/pricing — Bulk category/catalog pricing adjustments or discounts
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid pricing adjustment payload" }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action : "";
  const category = typeof body.category === "string" ? body.category.trim().toLowerCase() : "all";
  if (category !== "all" && !/^[a-z0-9-]{2,40}$/.test(category)) {
    return NextResponse.json({ error: "Invalid category filter" }, { status: 400 });
  }

  const percent = body.percent;
  if (action === "apply_discount") {
    if (typeof percent !== "number" || !Number.isFinite(percent) || percent < 1 || percent > 80) {
      return NextResponse.json({ error: "Discount must be between 1% and 80%." }, { status: 400 });
    }
  } else if (action === "adjust_base") {
    if (
      typeof percent !== "number" ||
      !Number.isFinite(percent) ||
      percent < -50 ||
      percent > 100 ||
      percent === 0
    ) {
      return NextResponse.json(
        { error: "Price adjustment must be -50% to +100% (non-zero)." },
        { status: 400 }
      );
    }
  } else if (action !== "clear_discounts") {
    return NextResponse.json({ error: "Unsupported bulk pricing action" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    let query = supabase.from("services").select("id, base_price, discounted_price");
    if (category !== "all") {
      query = query.eq("category", category);
    }

    const { data: rows, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Unable to apply bulk pricing update" }, { status: 500 });
    }
    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: true, updated: 0 }, { headers: NO_STORE });
    }

    const now = new Date().toISOString();
    const updates: Array<Promise<unknown>> = [];

    for (const row of rows) {
      const s = row as Record<string, unknown>;
      const id = String(s.id);
      const base = Number(s.base_price ?? s.basePrice) || 0;
      if (base <= 0) continue;

      if (action === "apply_discount" && typeof percent === "number") {
        const nextDisc = Math.max(1, Math.round(base * (1 - percent / 100)));
        updates.push(
          Promise.resolve(
            supabase
              .from("services")
              .update({
                discounted_price: nextDisc < base ? nextDisc : null,
                updated_at: now,
                updated_by: auth.principal.uid,
              })
              .eq("id", id)
          )
        );
      } else if (action === "clear_discounts") {
        updates.push(
          Promise.resolve(
            supabase
              .from("services")
              .update({
                discounted_price: null,
                updated_at: now,
                updated_by: auth.principal.uid,
              })
              .eq("id", id)
          )
        );
      } else if (action === "adjust_base" && typeof percent === "number") {
        const nextBase = Math.min(1000000, Math.max(1, Math.round(base * (1 + percent / 100))));
        const currDisc =
          typeof (s.discounted_price ?? s.discountedPrice) === "number"
            ? Number(s.discounted_price ?? s.discountedPrice)
            : null;
        const nextDisc =
          currDisc !== null
            ? Math.min(nextBase, Math.max(1, Math.round(currDisc * (1 + percent / 100))))
            : null;
        updates.push(
          Promise.resolve(
            supabase
              .from("services")
              .update({
                base_price: nextBase,
                ...(currDisc !== null
                  ? { discounted_price: nextDisc && nextDisc < nextBase ? nextDisc : null }
                  : {}),
                updated_at: now,
                updated_by: auth.principal.uid,
              })
              .eq("id", id)
          )
        );
      }
    }

    if (updates.length > 0) {
      await Promise.all(updates);
    }

    return NextResponse.json({ success: true, updated: updates.length }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Unable to apply bulk pricing update" }, { status: 500 });
  }
}
