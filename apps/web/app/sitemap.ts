import type { MetadataRoute } from "next";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { getSiteUrl } from "@/lib/site-url";
import { getSupabaseAdmin, getSupabaseServerPublic } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const STATIC_PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/services", changeFrequency: "daily", priority: 0.95 },
  { path: "/health-card", changeFrequency: "weekly", priority: 0.9 },
  { path: "/membership", changeFrequency: "weekly", priority: 0.85 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.75 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.75 },
  { path: "/worker/register", changeFrequency: "monthly", priority: 0.75 },
  { path: "/careers", changeFrequency: "monthly", priority: 0.5 },
  { path: "/press", changeFrequency: "monthly", priority: 0.5 },
  { path: "/safety", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
  { path: "/refund", changeFrequency: "monthly", priority: 0.4 },
];

function parseDate(raw: unknown, fallback: Date): Date {
  if (typeof raw !== "string") return fallback;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? new Date(ms) : fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  let categoryIds: string[] = CATEGORIES.map((c) => c.id);
  let serviceEntries: Array<{ id: string; lastModified: Date }> = SERVICES.map((s) => ({
    id: s.id,
    lastModified: now,
  }));

  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseServerPublic();
    if (supabase) {
      const [{ data: catRows, error: catErr }, { data: svcRows, error: svcErr }] = await Promise.all([
        supabase.from("categories").select("id").eq("is_active", true).order("sort_order", { ascending: true }),
        supabase.from("services").select("id, updated_at").eq("is_active", true),
      ]);

      if (!catErr && Array.isArray(catRows) && catRows.length > 0) {
        categoryIds = catRows
          .map((r) => String((r as Record<string, unknown>).id ?? "").trim())
          .filter((id) => /^[a-z0-9_-]{1,64}$/i.test(id));
      }

      if (!svcErr && Array.isArray(svcRows) && svcRows.length > 0) {
        serviceEntries = svcRows
          .map((r) => {
            const row = r as Record<string, unknown>;
            return {
              id: String(row.id ?? "").trim(),
              lastModified: parseDate(row.updated_at, now),
            };
          })
          .filter((item) => /^[A-Za-z0-9_-]{1,128}$/.test(item.id));
      }
    }
  } catch {
    // Keep verified static catalog routes cleanly when DB is unreachable at render time
  }

  return [
    ...STATIC_PUBLIC_ROUTES.map((route) => ({
      url: `${baseUrl}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categoryIds.map((catId) => ({
      url: `${baseUrl}/services/${catId}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...serviceEntries.map((svc) => ({
      url: `${baseUrl}/service/${svc.id}`,
      lastModified: svc.lastModified,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
  ];
}
