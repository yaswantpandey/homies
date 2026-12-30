import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { parseServiceCreate, parseServicePatch } from "@/lib/admin-catalog";
import { mapServiceRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const NO_STORE = { "Cache-Control": "private, no-store" };

// GET /api/admin/catalog?category=&search= — List all Supabase services/products
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { searchParams } = new URL(req.url);
    const categoryFilter = searchParams.get("category")?.trim().toLowerCase();
    const search = searchParams.get("search")?.trim().slice(0, 80).toLowerCase();

    const { data, error } = await supabase.from("services").select("*");
    if (error) {
      return NextResponse.json({ error: "Unable to read services catalog" }, { status: 503 });
    }

    let services = (data ?? [])
      .map((row) => mapServiceRow(row as Record<string, unknown>))
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));

    if (categoryFilter && categoryFilter !== "all") {
      services = services.filter((s) => s.category === categoryFilter);
    }
    if (search) {
      services = services.filter(
        (s) =>
          s.name.toLowerCase().includes(search) ||
          s.subcategory.toLowerCase().includes(search) ||
          s.description.toLowerCase().includes(search) ||
          s.id.toLowerCase().includes(search)
      );
    }

    return NextResponse.json(
      { success: true, count: services.length, services },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read services catalog" }, { status: 503 });
  }
}

// POST /api/admin/catalog — Create a new service or sync default catalog entries
export async function POST(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    if (body.action === "sync_defaults") {
      const [{ data: existingCatRows }, { data: existingSvcRows }] = await Promise.all([
        supabase.from("categories").select("id"),
        supabase.from("services").select("id"),
      ]);
      const existingCats = new Set((existingCatRows ?? []).map((d) => String((d as { id: string }).id)));
      const existingSvcs = new Set((existingSvcRows ?? []).map((d) => String((d as { id: string }).id)));
      const now = new Date().toISOString();

      const newCats = CATEGORIES.map((cat, idx) => ({ cat, idx }))
        .filter(({ cat }) => !existingCats.has(cat.id))
        .map(({ cat, idx }) => ({
          id: cat.id,
          label: cat.label,
          color: cat.color,
          bg_color: cat.bgColor,
          subcategories: cat.subcategories,
          sort_order: idx,
          is_active: true,
          updated_at: now,
          updated_by: auth.principal.uid,
        }));

      const newSvcs = SERVICES.filter((svc) => !existingSvcs.has(svc.id)).map((svc) => ({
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
        created_at: now,
        updated_at: now,
        updated_by: auth.principal.uid,
      }));

      if (newCats.length > 0) {
        const { error: catErr } = await supabase.from("categories").insert(newCats);
        if (catErr) throw catErr;
      }
      if (newSvcs.length > 0) {
        const { error: svcErr } = await supabase.from("services").insert(newSvcs);
        if (svcErr) throw svcErr;
      }

      return NextResponse.json(
        { success: true, addedCategories: newCats.length, addedServices: newSvcs.length },
        { headers: NO_STORE }
      );
    }

    const parsed = parseServiceCreate(body);
    if (!parsed.data) {
      return NextResponse.json({ error: parsed.error || "Invalid service data" }, { status: 400 });
    }

    const [{ data: existingSvc }, { data: existingCat }] = await Promise.all([
      supabase.from("services").select("id").eq("id", parsed.data.id).maybeSingle(),
      supabase.from("categories").select("id").eq("id", parsed.data.category).maybeSingle(),
    ]);

    if (existingSvc) {
      return NextResponse.json(
        { error: `Service '${parsed.data.id}' already exists.` },
        { status: 409 }
      );
    }

    if (!existingCat) {
      const defaultCat = CATEGORIES.find((c) => c.id === parsed.data?.category);
      if (!defaultCat) {
        return NextResponse.json(
          { error: `Category '${parsed.data.category}' does not exist.` },
          { status: 400 }
        );
      }
      await supabase.from("categories").upsert(
        {
          id: defaultCat.id,
          label: defaultCat.label,
          color: defaultCat.color,
          bg_color: defaultCat.bgColor,
          subcategories: defaultCat.subcategories,
          sort_order: CATEGORIES.indexOf(defaultCat),
          is_active: true,
        },
        { onConflict: "id" }
      );
    }

    const now = new Date().toISOString();
    const insertRow = {
      id: parsed.data.id,
      name: parsed.data.name,
      category: parsed.data.category,
      subcategory: parsed.data.subcategory,
      description: parsed.data.description,
      base_price: parsed.data.basePrice,
      discounted_price: parsed.data.discountedPrice ?? null,
      duration: parsed.data.duration,
      rating: parsed.data.rating,
      review_count: parsed.data.reviewCount,
      inclusions: parsed.data.inclusions,
      exclusions: parsed.data.exclusions,
      image_url: parsed.data.imageUrl ?? null,
      is_most_booked: parsed.data.isMostBooked,
      is_active: parsed.data.isActive,
      created_at: now,
      updated_at: now,
      updated_by: auth.principal.uid,
    };

    const { data: savedRow, error } = await supabase
      .from("services")
      .insert(insertRow)
      .select("*")
      .single();

    if (error || !savedRow) {
      return NextResponse.json({ error: "Unable to create service" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, service: mapServiceRow(savedRow as Record<string, unknown>) },
      { status: 201, headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to create service" }, { status: 500 });
  }
}

// PATCH /api/admin/catalog — Edit service details, pricing, status, or featured flag
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  const parsed = parseServicePatch(body);
  if (!parsed.id || !parsed.patch) {
    return NextResponse.json({ error: parsed.error || "Invalid service update" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existingRow } = await supabase
      .from("services")
      .select("*")
      .eq("id", parsed.id)
      .maybeSingle();

    if (!existingRow) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    const existing = existingRow as Record<string, unknown>;

    const nextBase =
      typeof parsed.patch.basePrice === "number"
        ? parsed.patch.basePrice
        : Number(existing.base_price ?? existing.basePrice ?? 0);
    const prevDisc = existing.discounted_price ?? existing.discountedPrice;
    const nextDisc = parsed.clearDiscount
      ? null
      : typeof parsed.patch.discountedPrice === "number"
      ? parsed.patch.discountedPrice
      : typeof prevDisc === "number"
      ? prevDisc
      : null;

    if (nextDisc !== null && nextDisc > nextBase) {
      return NextResponse.json(
        { error: "Discounted price cannot exceed base price." },
        { status: 400 }
      );
    }

    if (typeof parsed.patch.category === "string") {
      const { data: catDoc } = await supabase
        .from("categories")
        .select("id")
        .eq("id", parsed.patch.category)
        .maybeSingle();
      const defaultCat = CATEGORIES.find((c) => c.id === parsed.patch?.category);
      if (!catDoc && !defaultCat) {
        return NextResponse.json(
          { error: `Category '${parsed.patch.category}' does not exist.` },
          { status: 400 }
        );
      }
      if (!catDoc && defaultCat) {
        await supabase.from("categories").upsert(
          {
            id: defaultCat.id,
            label: defaultCat.label,
            color: defaultCat.color,
            bg_color: defaultCat.bgColor,
            subcategories: defaultCat.subcategories,
            sort_order: CATEGORIES.indexOf(defaultCat),
            is_active: true,
          },
          { onConflict: "id" }
        );
      }
    }

    const dbPatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
      updated_by: auth.principal.uid,
    };
    if (parsed.patch.name !== undefined) dbPatch.name = parsed.patch.name;
    if (parsed.patch.category !== undefined) dbPatch.category = parsed.patch.category;
    if (parsed.patch.subcategory !== undefined) dbPatch.subcategory = parsed.patch.subcategory;
    if (parsed.patch.description !== undefined) dbPatch.description = parsed.patch.description;
    if (parsed.patch.basePrice !== undefined) dbPatch.base_price = parsed.patch.basePrice;
    if (parsed.clearDiscount) {
      dbPatch.discounted_price = null;
    } else if (parsed.patch.discountedPrice !== undefined) {
      dbPatch.discounted_price = parsed.patch.discountedPrice;
    }
    if (parsed.patch.duration !== undefined) dbPatch.duration = parsed.patch.duration;
    if (parsed.patch.inclusions !== undefined) dbPatch.inclusions = parsed.patch.inclusions;
    if (parsed.patch.exclusions !== undefined) dbPatch.exclusions = parsed.patch.exclusions;
    if (parsed.patch.imageUrl !== undefined) dbPatch.image_url = parsed.patch.imageUrl || null;
    if (parsed.patch.isMostBooked !== undefined) dbPatch.is_most_booked = parsed.patch.isMostBooked;
    if (parsed.patch.isActive !== undefined) dbPatch.is_active = parsed.patch.isActive;

    const { data: updatedRow, error } = await supabase
      .from("services")
      .update(dbPatch)
      .eq("id", parsed.id)
      .select("*")
      .single();

    if (error || !updatedRow) {
      return NextResponse.json({ error: "Unable to update service" }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        service: mapServiceRow(updatedRow as Record<string, unknown>),
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update service" }, { status: 500 });
  }
}

// DELETE /api/admin/catalog?id=<serviceId> — Remove service from Supabase catalog
export async function DELETE(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!isValidDocId(id)) {
    return NextResponse.json({ error: "Valid service ID is required" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

    const { data: existing } = await supabase
      .from("services")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Unable to delete service" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Unable to delete service" }, { status: 500 });
  }
}
