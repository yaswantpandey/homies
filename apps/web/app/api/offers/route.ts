import { NextResponse } from "next/server";
import { MEMBERSHIP_PLANS } from "@/lib/constants";
import { parsePricingConfig } from "@/lib/admin-catalog";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data: row, error } = await supabase
        .from("platform_settings")
        .select("membership_plans, coupons")
        .eq("id", "pricing")
        .maybeSingle();
      if (!error && row) {
        const parsed = parsePricingConfig({
          membershipPlans: (row as Record<string, unknown>).membership_plans,
          coupons: (row as Record<string, unknown>).coupons,
        });
        if (parsed.data) {
          return NextResponse.json(
            {
              success: true,
              offers: parsed.data.membershipPlans.filter((p) => p.isActive),
              coupons: parsed.data.coupons.filter((c) => c.isActive),
            },
            { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } }
          );
        }
      }
    }
    return NextResponse.json({
      success: true,
      offers: MEMBERSHIP_PLANS,
      coupons: [],
    });
  } catch {
    return NextResponse.json({
      success: true,
      offers: MEMBERSHIP_PLANS,
      coupons: [],
      source: "fallback",
    });
  }
}
