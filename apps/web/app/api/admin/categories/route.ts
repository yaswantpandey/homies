import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { parseCategoryCreate, parseCategoryPatch } from "@/lib/admin-catalog";
import { mapCategoryRow } from "@/lib/mappers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const NO_STORE = { "Cache-Control": "private, no-store" };

// GET /api/admin/categories — List Postgres categories with live service counts
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const [{ data: catRows, error: catErr }, { data: svcRows }] = await Promise.all([
      supabase.from("categories").select("*"),
      supabase.from("services").select("category"),
    ]);

    if (catErr) {
      return NextResponse.json({ error: "Unable to read categories" }, { status: 503 });
    }

    const counts = new Map<string, number>();
    for (const row of svcRows ?? []) {
      const category = String((row as Record<string, unknown>).category || "");
      if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
    }

    const categories = (catRows ?? [])
      .map((row) => {
        const r = row as Record<string, unknown>;
        return mapCategoryRow(r, counts.get(String(r.id)) ?? 0);
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));

    return NextResponse.json(
      { success: true, count: categories.length, categories },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read categories" }, { status: 503 });
  }
}

// POST /api/admin/categories — Create a new service category
export async function POST(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  const parsed = parseCategoryCreate(body);
  if (!parsed.data) {
    return NextResponse.json({ error: parsed.error || "Invalid category" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: `Category '${parsed.data.id}' already exists.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const { data: savedRow, error } = await supabase
      .from("categories")
      .insert({
        id: parsed.data.id,
        label: parsed.data.label,
        color: parsed.data.color,
        bg_color: parsed.data.bgColor,
        subcategories: parsed.data.subcategories,
        sort_order: parsed.data.sortOrder,
        is_active: parsed.data.isActive,
        created_at: now,
        updated_at: now,
        updated_by: auth.principal.uid,
      })
      .select("*")
      .single();

    if (error || !savedRow) {
      return NextResponse.json({ error: "Unable to create category" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, category: mapCategoryRow(savedRow as Record<string, unknown>, 0) },
      { status: 201, headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to create category" }, { status: 500 });
  }
}

// PATCH /api/admin/categories — Update an existing category
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  const parsed = parseCategoryPatch(body);
  if (!parsed.id || !parsed.patch) {
    return NextResponse.json({ error: parsed.error || "Invalid update payload" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("id", parsed.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const dbPatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
      updated_by: auth.principal.uid,
    };
    if (parsed.patch.label !== undefined) dbPatch.label = parsed.patch.label;
    if (parsed.patch.color !== undefined) dbPatch.color = parsed.patch.color;
    if (parsed.patch.bgColor !== undefined) dbPatch.bg_color = parsed.patch.bgColor;
    if (parsed.patch.subcategories !== undefined) dbPatch.subcategories = parsed.patch.subcategories;
    if (parsed.patch.sortOrder !== undefined) dbPatch.sort_order = parsed.patch.sortOrder;
    if (parsed.patch.isActive !== undefined) dbPatch.is_active = parsed.patch.isActive;

    const { data: updatedRow, error } = await supabase
      .from("categories")
      .update(dbPatch)
      .eq("id", parsed.id)
      .select("*")
      .single();

    if (error || !updatedRow) {
      return NextResponse.json({ error: "Unable to update category" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, category: mapCategoryRow(updatedRow as Record<string, unknown>) },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update category" }, { status: 500 });
  }
}

// DELETE /api/admin/categories?id=<slug> — Delete unused category safely
export async function DELETE(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,40}$/.test(id)) {
    return NextResponse.json({ error: "Valid category ID is required" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const { data: linkedServices } = await supabase
      .from("services")
      .select("id")
      .eq("category", id)
      .limit(1);

    if (Array.isArray(linkedServices) && linkedServices.length > 0) {
      return NextResponse.json(
        { error: "Move or delete all services in this category before deleting it." },
        { status: 409 }
      );
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Unable to delete category" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Unable to delete category" }, { status: 500 });
  }
}
