"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, CITY_CONFIG, MEMBERSHIP_PLANS, SERVICES } from "@/lib/constants";
import { fetchWithRetry } from "@/lib/resilient-fetch";
import { useCartStore } from "@/lib/store";
import type { Service } from "@/lib/types";

export interface LiveCategoryItem {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  subcategories: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface LiveMembershipPlan {
  id: "FREE" | "SMART_CARE" | "FAMILY_CARE_PLUS";
  name: string;
  price: number;
  period: string | null;
  discountPercent?: number;
  color: string;
  features: readonly string[] | string[];
  cta: string;
  badge?: string;
  isActive?: boolean;
}

export interface LiveCoupon {
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  isActive?: boolean;
}

export interface CatalogSnapshot {
  services: Service[];
  categories: LiveCategoryItem[];
  membershipPlans: LiveMembershipPlan[];
  coupons: LiveCoupon[];
  supportPhone: string;
  supportEmail: string;
  city: string;
  source: "supabase" | "fallback";
  loaded: boolean;
}

const LEGACY_CACHE_KEY = "homies_catalog_cache_v1";
const MEMORY_REVALIDATE_MS = 10_000;

const DEFAULT_SNAPSHOT: CatalogSnapshot = {
  services: SERVICES,
  categories: CATEGORIES,
  membershipPlans: MEMBERSHIP_PLANS.map((plan) => ({
    ...plan,
    discountPercent:
      plan.id === "FAMILY_CARE_PLUS" ? 20 : plan.id === "SMART_CARE" ? 10 : 0,
    isActive: true,
  })),
  coupons: [],
  supportPhone: "+91 91980 65478",
  supportEmail: "rayaraservices@gmail.com",
  city: CITY_CONFIG.city,
  source: "fallback",
  loaded: false,
};

let cachedSnapshot: CatalogSnapshot | null = null;
let lastFetchedAt = 0;
let inflight: Promise<CatalogSnapshot> | null = null;

function clearLegacyBrowserCache() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_CACHE_KEY);
  } catch {
    // Ignore storage access errors in restricted modes
  }
}

export function invalidateCatalogCache() {
  cachedSnapshot = null;
  lastFetchedAt = 0;
  clearLegacyBrowserCache();
}

async function fetchLiveCatalog(force = false): Promise<CatalogSnapshot> {
  clearLegacyBrowserCache();
  const now = Date.now();
  if (!force && cachedSnapshot && now - lastFetchedAt < MEMORY_REVALIDATE_MS) {
    return cachedSnapshot;
  }
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const fetchInit: RequestInit = { cache: "no-store" };
      const [svcRes, catRes, offerRes] = await Promise.allSettled([
        fetchWithRetry("/api/services?fresh=1", fetchInit),
        fetchWithRetry("/api/categories", fetchInit),
        fetchWithRetry("/api/offers", fetchInit),
      ]);

      let services = cachedSnapshot?.services ?? SERVICES;
      let svcFromDb = false;
      if (svcRes.status === "fulfilled" && svcRes.value.ok) {
        const json = (await svcRes.value.json().catch(() => null)) as {
          services?: Service[];
          source?: string;
        } | null;
        if (Array.isArray(json?.services) && json.services.length > 0) {
          services = json.services;
          svcFromDb = json.source === "supabase";
          useCartStore.getState().syncCartPrices(services);
        }
      }

      let categories: LiveCategoryItem[] = cachedSnapshot?.categories ?? CATEGORIES;
      if (catRes.status === "fulfilled" && catRes.value.ok) {
        const json = (await catRes.value.json().catch(() => null)) as {
          categories?: LiveCategoryItem[];
        } | null;
        if (Array.isArray(json?.categories) && json.categories.length > 0) {
          categories = json.categories;
        }
      }

      let membershipPlans: LiveMembershipPlan[] =
        cachedSnapshot?.membershipPlans ?? DEFAULT_SNAPSHOT.membershipPlans;
      let coupons: LiveCoupon[] = cachedSnapshot?.coupons ?? [];
      let supportPhone = cachedSnapshot?.supportPhone ?? DEFAULT_SNAPSHOT.supportPhone;
      let supportEmail = cachedSnapshot?.supportEmail ?? DEFAULT_SNAPSHOT.supportEmail;
      let city = cachedSnapshot?.city ?? DEFAULT_SNAPSHOT.city;

      if (offerRes.status === "fulfilled" && offerRes.value.ok) {
        const json = (await offerRes.value.json().catch(() => null)) as {
          offers?: LiveMembershipPlan[];
          coupons?: LiveCoupon[];
          supportPhone?: string;
          supportEmail?: string;
          city?: string;
        } | null;
        if (Array.isArray(json?.offers) && json.offers.length > 0) {
          membershipPlans = json.offers;
        }
        if (Array.isArray(json?.coupons)) {
          coupons = json.coupons;
        }
        if (typeof json?.supportPhone === "string" && json.supportPhone.trim()) {
          supportPhone = json.supportPhone.trim();
        }
        if (typeof json?.supportEmail === "string" && json.supportEmail.trim()) {
          supportEmail = json.supportEmail.trim();
        }
        if (typeof json?.city === "string" && json.city.trim()) {
          city = json.city.trim();
        }
      }

      cachedSnapshot = {
        services,
        categories,
        membershipPlans,
        coupons,
        supportPhone,
        supportEmail,
        city,
        source: svcFromDb ? "supabase" : "fallback",
        loaded: true,
      };
      lastFetchedAt = Date.now();
      return cachedSnapshot;
    } catch {
      return { ...(cachedSnapshot ?? DEFAULT_SNAPSHOT), loaded: true };
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export function useLiveCatalog(): CatalogSnapshot {
  const [snapshot, setSnapshot] = useState<CatalogSnapshot>(
    () => cachedSnapshot ?? DEFAULT_SNAPSHOT
  );

  useEffect(() => {
    let active = true;
    fetchLiveCatalog().then((next) => {
      if (active) setSnapshot(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return snapshot;
}
