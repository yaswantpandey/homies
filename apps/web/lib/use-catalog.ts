"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, MEMBERSHIP_PLANS, SERVICES } from "@/lib/constants";
import { fetchWithRetry } from "@/lib/resilient-fetch";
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
}

export interface LiveCoupon {
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
}

export interface CatalogSnapshot {
  services: Service[];
  categories: LiveCategoryItem[];
  membershipPlans: LiveMembershipPlan[];
  coupons: LiveCoupon[];
  loaded: boolean;
}

const STORAGE_KEY = "homies_catalog_cache_v1";
const CACHE_TTL_MS = 5 * 60_000;

const DEFAULT_SNAPSHOT: CatalogSnapshot = {
  services: SERVICES,
  categories: CATEGORIES,
  membershipPlans: MEMBERSHIP_PLANS,
  coupons: [],
  loaded: false,
};

let cachedSnapshot: CatalogSnapshot | null = null;
let lastFetchedAt = 0;
let inflight: Promise<CatalogSnapshot> | null = null;

function readBrowserCache(): CatalogSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: number; data?: CatalogSnapshot };
    if (!parsed?.data || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return { ...parsed.data, loaded: true };
  } catch {
    return null;
  }
}

function writeBrowserCache(snapshot: CatalogSnapshot) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ savedAt: Date.now(), data: snapshot })
    );
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}

export function invalidateCatalogCache() {
  cachedSnapshot = null;
  lastFetchedAt = 0;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
}

async function fetchLiveCatalog(force = false): Promise<CatalogSnapshot> {
  const now = Date.now();
  if (!force && cachedSnapshot && now - lastFetchedAt < 30_000) {
    return cachedSnapshot;
  }
  if (!force && !cachedSnapshot) {
    const stored = readBrowserCache();
    if (stored) {
      cachedSnapshot = stored;
      return stored;
    }
  }
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const fetchInit: RequestInit = force ? { cache: "no-store" } : { cache: "default" };
      const [svcRes, catRes, offerRes] = await Promise.allSettled([
        fetchWithRetry("/api/services", fetchInit),
        fetchWithRetry("/api/categories", fetchInit),
        fetchWithRetry("/api/offers", fetchInit),
      ]);

      let services = SERVICES;
      if (svcRes.status === "fulfilled" && svcRes.value.ok) {
        const json = (await svcRes.value.json().catch(() => null)) as {
          services?: Service[];
        } | null;
        if (Array.isArray(json?.services) && json.services.length > 0) {
          services = json.services;
        }
      }

      let categories: LiveCategoryItem[] = CATEGORIES;
      if (catRes.status === "fulfilled" && catRes.value.ok) {
        const json = (await catRes.value.json().catch(() => null)) as {
          categories?: LiveCategoryItem[];
        } | null;
        if (Array.isArray(json?.categories) && json.categories.length > 0) {
          categories = json.categories;
        }
      }

      let membershipPlans: LiveMembershipPlan[] = MEMBERSHIP_PLANS;
      let coupons: LiveCoupon[] = [];
      if (offerRes.status === "fulfilled" && offerRes.value.ok) {
        const json = (await offerRes.value.json().catch(() => null)) as {
          offers?: LiveMembershipPlan[];
          coupons?: LiveCoupon[];
        } | null;
        if (Array.isArray(json?.offers) && json.offers.length > 0) {
          membershipPlans = json.offers;
        }
        if (Array.isArray(json?.coupons)) {
          coupons = json.coupons;
        }
      }

      cachedSnapshot = {
        services,
        categories,
        membershipPlans,
        coupons,
        loaded: true,
      };
      lastFetchedAt = Date.now();
      writeBrowserCache(cachedSnapshot);
      return cachedSnapshot;
    } catch {
      return { ...DEFAULT_SNAPSHOT, loaded: true };
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export function useLiveCatalog(): CatalogSnapshot {
  const [snapshot, setSnapshot] = useState<CatalogSnapshot>(() => cachedSnapshot ?? DEFAULT_SNAPSHOT);

  useEffect(() => {
    let active = true;
    const warm = readBrowserCache();
    if (warm && !cachedSnapshot) {
      cachedSnapshot = warm;
      setSnapshot(warm);
    }
    fetchLiveCatalog().then((next) => {
      if (active) setSnapshot(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return snapshot;
}
