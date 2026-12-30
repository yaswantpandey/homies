import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { mapReviewRow, mapServiceRow } from "@/lib/mappers";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";
import type { Service, ServiceReview } from "@/lib/types";
import { ServiceProductDetailClient } from "@/components/services/ServiceProductDetailClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

async function resolveServicePageData(serviceId: string): Promise<{
  service: Service | null;
  reviews: ServiceReview[];
}> {
  const fallback = SERVICES.find((s) => s.id === serviceId) ?? null;
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase && /^[a-zA-Z0-9_-]{2,64}$/.test(serviceId)) {
      const [{ data, error }, { data: reviewRows }] = await Promise.all([
        supabase.from("services").select("*").eq("id", serviceId).maybeSingle(),
        supabase
          .from("reviews")
          .select("*")
          .eq("service_id", serviceId)
          .eq("is_visible", true)
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      if (!error && data) {
        if ((data as Record<string, unknown>).is_active === false) {
          return { service: null, reviews: [] };
        }
        const mapped = mapServiceRow(data as Record<string, unknown>);
        const reviews = (reviewRows ?? []).map((row) =>
          mapReviewRow(row as Record<string, unknown>)
        );
        return { service: mapped as Service, reviews };
      }
      if (!error && !data) {
        return { service: null, reviews: [] };
      }
    }
  } catch {
    // Fallback cleanly when database is unreachable during SSR
  }
  return { service: fallback, reviews: [] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service } = await resolveServicePageData(params.id);
  if (!service) {
    return { title: "Service Not Found" };
  }
  const categoryLabel = CATEGORIES.find((c) => c.id === service.category)?.label ?? service.category;
  const price = service.discountedPrice ?? service.basePrice;
  return {
    title: `${service.name} (₹${price}) — ${categoryLabel}`,
    description: `${service.description} Book verified technicians in Prayagraj with upfront rate-card pricing and 30-day warranty on Homies.`,
  };
}

export default async function ServiceProductDetailPage({ params }: Props) {
  const { service, reviews } = await resolveServicePageData(params.id);
  if (!service) notFound();

  return (
    <ServiceProductDetailClient
      serviceId={service.id}
      initialService={service}
      initialReviews={reviews}
    />
  );
}
