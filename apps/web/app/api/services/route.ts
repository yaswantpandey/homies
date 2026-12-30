import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";
import { backendStore } from "@/lib/backend-store";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { mapServiceRow } from "@/lib/mappers";
import { isValidDocId } from "@/lib/security";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = new Set<string>(["all", ...CATEGORIES.map((c) => c.id)]);

// GET /api/services?category=&search=&mostBooked=true&fresh=1
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.trim();
    const search = searchParams.get("search")?.trim().slice(0, 100).toLowerCase();
    const mostBooked = searchParams.get("mostBooked") === "true";
    const fresh = searchParams.get("fresh") === "1";

    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();

    if (category && !VALID_CATEGORIES.has(category)) {
      let customCategoryExists = false;
      if (supabase && isValidDocId(category)) {
        const { data } = await supabase
          .from("categories")
          .select("id")
          .eq("id", category)
          .eq("is_active", true)
          .maybeSingle();
        customCategoryExists = Boolean(data);
      }
      if (!customCategoryExists) {
        return NextResponse.json(
          { success: false, error: "Invalid category filter" },
          { status: 400 }
        );
      }
    }

    if (!supabase) {
      const services = backendStore.getServices(category ?? undefined, search, mostBooked);
      return NextResponse.json(
        {
          success: true,
          count: services.length,
          services,
          source: "backendStore",
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    let query = supabase.from("services").select("*").eq("is_active", true);
    if (category && category !== "all") {
      query = query.eq("category", category);
    }
    if (mostBooked) {
      query = query.eq("is_most_booked", true);
    }

    const { data, error } = await query;
    if (error || !Array.isArray(data)) {
      return NextResponse.json(
        {
          success: true,
          count: SERVICES.length,
          services: SERVICES,
          source: "fallback",
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    let services = data
      .map((row) => mapServiceRow(row as Record<string, unknown>))
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));

    if (search) {
      services = services.filter((s) => {
        const name = s.name.toLowerCase();
        const sub = s.subcategory.toLowerCase();
        const desc = s.description.toLowerCase();
        return name.includes(search) || sub.includes(search) || desc.includes(search);
      });
    }

    return NextResponse.json(
      {
        success: true,
        count: services.length,
        services,
        source: "supabase",
      },
      {
        headers: {
          "Cache-Control": fresh
            ? "private, no-store"
            : "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: true,
        count: SERVICES.length,
        services: SERVICES,
        source: "fallback",
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
