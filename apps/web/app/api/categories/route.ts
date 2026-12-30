import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/constants";
import { mapCategoryRow } from "@/lib/mappers";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase) {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        const categories = data
          .map((row) => mapCategoryRow(row as Record<string, unknown>))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
        return NextResponse.json(
          { success: true, categories, source: "supabase" },
          { headers: { "Cache-Control": "private, no-store" } }
        );
      }
    }
    return NextResponse.json(
      {
        success: true,
        categories: CATEGORIES,
        source: "fallback",
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { success: true, categories: CATEGORIES, source: "fallback" },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
