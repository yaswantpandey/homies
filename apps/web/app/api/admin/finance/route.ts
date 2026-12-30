import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data, error } = await supabase
      .from("bookings")
      .select("id, service_name, total_amount, created_at", { count: "exact" })
      .eq("status", "PAYMENT_SETTLED")
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      return NextResponse.json({ error: "Unable to load settlements" }, { status: 503 });
    }

    const rows = (data ?? []) as Array<Record<string, unknown>>;
    let amount = 0;
    for (const row of rows) {
      amount += Number(row.total_amount ?? row.totalAmount) || 0;
    }

    const payments = rows.slice(0, 100).map((row) => ({
      id: String(row.id),
      service: String(row.service_name ?? row.serviceName ?? "—"),
      amount: Number(row.total_amount ?? row.totalAmount) || 0,
      createdAt: (row.created_at ?? row.createdAt ?? null) as string | null,
    }));

    return NextResponse.json(
      { summary: { count: rows.length, amount }, payments },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to load settlements" }, { status: 503 });
  }
}
