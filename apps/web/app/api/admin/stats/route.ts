import { authenticate } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

// GET /api/admin/stats — Live dashboard metrics from Supabase Postgres
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const [
      totalBookingsRes,
      activeBookingsRes,
      unassignedBookingsRes,
      completedRes,
      settledRes,
      disputesRes,
      totalWorkersRes,
      verifiedWorkersRes,
      pendingKycRes,
      totalCustomersRes,
      totalServicesRes,
      totalCategoriesRes,
    ] = await Promise.all([
      supabase.from("bookings").select("id", { count: "exact", head: true }),
      supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .in("status", [
          "BOOKING_CONFIRMED",
          "TECHNICIAN_ASSIGNED",
          "ON_THE_WAY",
          "JOB_STARTED",
        ]),
      supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "BOOKING_CONFIRMED")
        .is("worker_id", null),
      supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "JOB_COMPLETED"),
      supabase
        .from("bookings")
        .select("total_amount", { count: "exact" })
        .eq("status", "PAYMENT_SETTLED")
        .limit(1000),
      supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .in("status", ["DISPUTE", "DISPUTED"]),
      supabase.from("workers").select("id", { count: "exact", head: true }),
      supabase
        .from("workers")
        .select("id", { count: "exact", head: true })
        .eq("kyc_status", "VERIFIED"),
      supabase
        .from("workers")
        .select("id", { count: "exact", head: true })
        .eq("kyc_status", "PENDING"),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("services").select("id", { count: "exact", head: true }),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]);

    if ([totalBookingsRes, activeBookingsRes, unassignedBookingsRes, completedRes, settledRes,
      disputesRes, totalWorkersRes, verifiedWorkersRes, pendingKycRes, totalCustomersRes,
      totalServicesRes, totalCategoriesRes].some((result) => result.error)) {
      return NextResponse.json({ error: "Unable to read dashboard statistics" }, { status: 503 });
    }
    const settledRows = (settledRes.data ?? []) as Array<Record<string, unknown>>;
    const totalRevenue = settledRows.reduce(
      (sum, r) => sum + (Number(r.total_amount ?? r.totalAmount) || 0),
      0
    );

    const stats = {
      totalBookings: totalBookingsRes.count ?? 0,
      activeBookings: activeBookingsRes.count ?? 0,
      unassignedBookings: unassignedBookingsRes.count ?? 0,
      completedBookings: (completedRes.count ?? 0) + (settledRes.count ?? settledRows.length),
      totalWorkers: totalWorkersRes.count ?? 0,
      verifiedWorkers: verifiedWorkersRes.count ?? 0,
      pendingKyc: pendingKycRes.count ?? 0,
      openDisputes: disputesRes.count ?? 0,
      totalRevenue,
      totalCustomers: totalCustomersRes.count ?? 0,
      totalServices: totalServicesRes.count ?? 0,
      totalCategories: totalCategoriesRes.count ?? 0,
    };

    return NextResponse.json(
      { success: true, stats },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to read dashboard statistics" },
      { status: 503 }
    );
  }
}
