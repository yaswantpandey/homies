import { NextResponse } from "next/server";
import { CITY_CONFIG, MEMBERSHIP_PLANS } from "@/lib/constants";
import { parsePricingConfig } from "@/lib/admin-catalog";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const [{ data: pricingRow, error }, { data: platformRow }] = await Promise.all([
        supabase
          .from("platform_settings")
          .select("membership_plans, coupons")
          .eq("id", "pricing")
          .maybeSingle(),
        supabase
          .from("platform_settings")
          .select("support_email, support_phone, city")
          .eq("id", "platform")
          .maybeSingle(),
      ]);

      const platformObj = platformRow as Record<string, unknown> | null;
      const supportEmail =
        typeof platformObj?.support_email === "string" && platformObj.support_email.trim()
          ? platformObj.support_email.trim()
          : "rayaraservices@gmail.com";
      const supportPhone =
        typeof platformObj?.support_phone === "string" && platformObj.support_phone.trim()
          ? platformObj.support_phone.trim()
          : "+91 91980 65478";
      const city =
        typeof platformObj?.city === "string" && platformObj.city.trim()
          ? platformObj.city.trim()
          : CITY_CONFIG.city;

      if (!error && pricingRow) {
        const parsed = parsePricingConfig({
          membershipPlans: (pricingRow as Record<string, unknown>).membership_plans,
          coupons: (pricingRow as Record<string, unknown>).coupons,
        });
        if (parsed.data) {
          return NextResponse.json(
            {
              success: true,
              offers: parsed.data.membershipPlans.filter((p) => p.isActive),
              coupons: parsed.data.coupons.filter((c) => c.isActive),
              supportEmail,
              supportPhone,
              city,
              source: "supabase",
            },
            { headers: { "Cache-Control": "private, no-store" } }
          );
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        offers: MEMBERSHIP_PLANS,
        coupons: [],
        supportEmail: "rayaraservices@gmail.com",
        supportPhone: "+91 91980 65478",
        city: CITY_CONFIG.city,
        source: "fallback",
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        success: true,
        offers: MEMBERSHIP_PLANS,
        coupons: [],
        supportEmail: "rayaraservices@gmail.com",
        supportPhone: "+91 91980 65478",
        city: CITY_CONFIG.city,
        source: "fallback",
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
