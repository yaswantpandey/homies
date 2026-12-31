"use client";

import type { HealthCardData } from "@/lib/types";
import { isServerAuthReady } from "@/lib/server-health";

export const HEALTH_CARD_STORAGE_KEY = "homies_health_card_data";
export const HEALTH_CARD_UPDATED_EVENT = "homies-health-card-updated";

export function loadLocalHealthCard(): HealthCardData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(HEALTH_CARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const card = parsed as Partial<HealthCardData>;
    if (!card.houseType || !Array.isArray(card.appliances)) return null;
    return parsed as HealthCardData;
  } catch {
    return null;
  }
}

export function saveLocalHealthCard(card: HealthCardData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HEALTH_CARD_STORAGE_KEY, JSON.stringify(card));
    window.dispatchEvent(new Event(HEALTH_CARD_UPDATED_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function resolveActiveHealthCard(
  profileCard?: HealthCardData | null
): HealthCardData | null {
  if (profileCard && profileCard.houseType) return profileCard;
  return loadLocalHealthCard();
}

export async function syncHealthCardToProfile(
  card: HealthCardData,
  token?: string | null
): Promise<boolean> {
  if (!token) return false;
  try {
    const ready = await isServerAuthReady();
    if (!ready) return false;
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ healthCard: card }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
