import { isPlainObject } from "./security";

export const defaultSettings = {
  platformName: "Homies", city: "Prayagraj", commission: "10", serviceRadius: "10",
  minPayout: "500", maxDiscount: "30", autoAssign: true, maintenanceMode: false,
  notifs: {
    newBooking: true, kycSubmission: true, disputeRaised: true,
    payoutProcessed: false, systemAlert: true, dailyReport: false,
  },
};

export type PlatformSettings = typeof defaultSettings;

export function parseSettings(input: unknown): PlatformSettings | null {
  if (!isPlainObject(input)) return null;
  const s = input as PlatformSettings;
  const text = (v: string) => typeof v === "string" && v.trim().length > 0 && v.length <= 100;
  const valid = (v: string, min: number, max: number) =>
    typeof v === "string" && /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max;
  if (!text(s.platformName) || !text(s.city) || !valid(s.commission, 0, 50)
    || !valid(s.serviceRadius, 1, 50) || !valid(s.maxDiscount, 0, 80)
    || !valid(s.minPayout, 0, Number.MAX_SAFE_INTEGER) || typeof s.autoAssign !== "boolean"
    || typeof s.maintenanceMode !== "boolean" || !s.notifs) return null;
  const notifs = { ...defaultSettings.notifs };
  for (const key of Object.keys(notifs) as (keyof typeof notifs)[]) {
    if (typeof s.notifs[key] !== "boolean") return null;
    notifs[key] = s.notifs[key];
  }
  return {
    platformName: s.platformName.trim(), city: s.city.trim(), commission: s.commission,
    serviceRadius: s.serviceRadius, maxDiscount: s.maxDiscount, minPayout: s.minPayout,
    autoAssign: s.autoAssign, maintenanceMode: s.maintenanceMode, notifs,
  };
}
