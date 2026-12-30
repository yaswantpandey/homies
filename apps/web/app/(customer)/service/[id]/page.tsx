import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { mapServiceRow } from "@/lib/mappers";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";
import { ServiceProductDetailClient } from "@/components/services/ServiceProductDetailClient";

interface Props {
  params: { id: string };
}

export function generateStaticParams() {
  return SERVICES.map((s) => ({ id: s.id }));
}

async function resolveServiceMeta(serviceId: string) {
  const fallback = SERVICES.find((s) => s.id === serviceId);
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase && /^[a-zA-Z0-9_-]{2,64}$/.test(serviceId)) {
      const { data, error } = await supabase
        .from("services")
        .select("id, name, category, description, base_price, discounted_price, is_active")
        .eq("id", serviceId)
        .maybeSingle();
      if (!error && data && (data as Record<string, unknown>).is_active !== false) {
        const mapped = mapServiceRow(data as Record<string, unknown>);
        return {
          id: mapped.id,
          name: mapped.name || fallback?.name || mapped.id,
          category: mapped.category || fallback?.category || "electrical",
          description: mapped.description || fallback?.description || "",
          basePrice: mapped.basePrice || fallback?.basePrice || 0,
          discountedPrice: mapped.discountedPrice ?? fallback?.discountedPrice,
        };
      }
    }
  } catch {
    // Fallback cleanly to static service list
  }
  return fallback ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await resolveServiceMeta(params.id);
  if (!service) {
    return {
      title: "Service Not Found",
    };
  }
  const categoryLabel = CATEGORIES.find((c) => c.id === service.category)?.label ?? service.category;
  const price = service.discountedPrice ?? service.basePrice;
  return {
    title: `${service.name} (₹${price}) — ${categoryLabel}`,
    description: `${service.description} Book verified technicians in Prayagraj with upfront rate-card pricing and 30-day warranty on Homies.`,
  };
}

export default async function ServiceProductDetailPage({ params }: Props) {
  const service = await resolveServiceMeta(params.id);
  if (!service) notFound();

  return <ServiceProductDetailClient serviceId={service.id} />;
}
