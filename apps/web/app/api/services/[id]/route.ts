import { NextRequest, NextResponse } from "next/server";
import { backendStore } from "@/lib/backend-store";
import { authenticate } from "@/lib/api-auth";
import { mapServiceRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isValidDocId(params?.id)) {
    return NextResponse.json({ success: false, error: "Invalid service ID" }, { status: 400 });
  }
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase) {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("id", params.id)
        .maybeSingle();
      if (!error && data) {
        return NextResponse.json(
          {
            success: true,
            service: mapServiceRow(data as Record<string, unknown>),
            source: "supabase",
          },
          { headers: { "Cache-Control": "private, no-store" } }
        );
      }
      if (!error && !data) {
        return NextResponse.json(
          { success: false, error: "Service not found" },
          { status: 404 }
        );
      }
    }

    const service = backendStore.getServiceById(params.id);
    if (!service) {
      return NextResponse.json(
        { success: false, error: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, service });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch service" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;
  if (!isValidDocId(params?.id)) {
    return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
  }

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    const { basePrice, discountedPrice } = body;
    const validPrice = (value: unknown): value is number =>
      typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1000000;
    if (
      !validPrice(basePrice) ||
      (discountedPrice !== undefined &&
        (!validPrice(discountedPrice) || discountedPrice > basePrice))
    ) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data: existing } = await supabase
        .from("services")
        .select("id")
        .eq("id", params.id)
        .maybeSingle();
      if (!existing) {
        return NextResponse.json(
          { success: false, error: "Service not found" },
          { status: 404 }
        );
      }
      const { data: updated, error } = await supabase
        .from("services")
        .update({
          base_price: Math.round(basePrice),
          discounted_price:
            discountedPrice !== undefined ? Math.round(discountedPrice) : null,
          updated_at: new Date().toISOString(),
          updated_by: auth.principal.uid,
        })
        .eq("id", params.id)
        .select("*")
        .single();
      if (error || !updated) {
        return NextResponse.json(
          { success: false, error: "Failed to update service price" },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { success: true, service: mapServiceRow(updated as Record<string, unknown>) },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const updated = backendStore.updateServicePrice(
      params.id,
      basePrice,
      discountedPrice !== undefined ? discountedPrice : undefined
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, service: updated },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update service price" },
      { status: 500 }
    );
  }
}
