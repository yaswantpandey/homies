import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { defaultSettings, parseSettings } from "@/lib/admin-settings";
import { mapSettingsRow } from "@/lib/mappers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const unavailable = () => NextResponse.json({ error: "Settings unavailable" }, { status: 503 });

export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return unavailable();

    const { data: row, error } = await supabase
      .from("platform_settings")
      .select("*")
      .eq("id", "platform")
      .maybeSingle();

    if (error) return unavailable();
    const settings = row
      ? parseSettings(mapSettingsRow(row as Record<string, unknown>))
      : defaultSettings;
    if (!settings) return unavailable();

    return NextResponse.json({ settings }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return unavailable();
  }
}

export async function PUT(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const settings = parseSettings(await req.json().catch(() => null));
  if (!settings) {
    return NextResponse.json(
      { error: "Check the platform name, city and numeric limits." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return unavailable();

    const { error } = await supabase.from("platform_settings").upsert(
      {
        id: "platform",
        platform_name: settings.platformName,
        city: settings.city,
        commission: settings.commission,
        service_radius: settings.serviceRadius,
        min_payout: settings.minPayout,
        max_discount: settings.maxDiscount,
        auto_assign: settings.autoAssign,
        maintenance_mode: settings.maintenanceMode,
        notifs: settings.notifs,
        updated_by: auth.principal.uid,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) return unavailable();
    return NextResponse.json({ settings }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return unavailable();
  }
}
