import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";
import { CategoryServicesClient } from "@/components/services/CategoryServicesClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { category: string };
}

async function resolveCategoryMeta(categoryId: string) {
  const fallback = CATEGORIES.find((c) => c.id === categoryId);
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase && /^[a-z0-9-]{2,40}$/.test(categoryId)) {
      const { data, error } = await supabase
        .from("categories")
        .select("id, label, is_active")
        .eq("id", categoryId)
        .maybeSingle();
      if (!error && data) {
        if ((data as Record<string, unknown>).is_active === false) {
          return null;
        }
        const d = data as Record<string, unknown>;
        return {
          id: String(d.id),
          label: typeof d.label === "string" ? d.label : fallback?.label ?? String(d.id),
        };
      }
      if (!error && !data) {
        return null;
      }
    }
  } catch {
    // Fallback cleanly to static category list
  }
  return fallback ? { id: fallback.id, label: fallback.label } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const categoryMeta = await resolveCategoryMeta(params.category);
  if (!categoryMeta) {
    return {
      title: "Service Not Found",
    };
  }
  return {
    title: `${categoryMeta.label} Services in Prayagraj`,
    description: `Book verified ${categoryMeta.label.toLowerCase()} technicians in Prayagraj with upfront pricing and 30-day warranty on Homies.`,
  };
}

export default async function ServiceCategoryPage({ params }: Props) {
  const categoryMeta = await resolveCategoryMeta(params.category);
  if (!categoryMeta) notFound();

  return <CategoryServicesClient category={categoryMeta.id} />;
}
