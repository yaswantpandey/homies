import rawZones from "@/public/osm/zones";

type ZoneTuple = [string, Array<Array<Array<[number, number]>>>];

export interface BookingMatchTarget {
  category: string;
  subcategory?: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface DispatchWorkerCandidate {
  id: string;
  name: string;
  phone?: string;
  kycStatus?: string;
  isAvailable?: boolean;
  primaryCategory?: string;
  categories?: string[];
  skills?: string[];
  subskills?: string[];
  servicePincodes?: string[];
  pincode?: string;
  jobs?: number;
  rating?: number;
  activeJobs?: number;
}

export type MatchAreaType =
  | "EXACT_PINCODE"
  | "NEARBY_RADIUS"
  | "PAN_AREA"
  | "OUT_OF_RANGE";

export interface RankedTechnicianMatch<
  T extends DispatchWorkerCandidate = DispatchWorkerCandidate,
> {
  worker: T;
  matchesJob: boolean;
  subskillMatch: boolean;
  areaType: MatchAreaType;
  distanceKm: number | null;
  isAutoAssignable: boolean;
  reasonLabel: string;
}

interface LatLng {
  lat: number;
  lng: number;
}

let cachedCentroids: Map<string, LatLng> | null = null;

function getZoneCentroids(): Map<string, LatLng> {
  if (cachedCentroids) return cachedCentroids;
  const map = new Map<string, LatLng>();
  const zones = Array.isArray(rawZones) ? (rawZones as ZoneTuple[]) : [];

  for (const entry of zones) {
    if (!Array.isArray(entry) || typeof entry[0] !== "string" || !Array.isArray(entry[1])) {
      continue;
    }
    const [pincode, polygons] = entry;
    let sumLat = 0;
    let sumLng = 0;
    let count = 0;
    for (const poly of polygons) {
      const outer = poly?.[0];
      if (!Array.isArray(outer)) continue;
      for (const pt of outer) {
        if (Array.isArray(pt) && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
          sumLng += pt[0];
          sumLat += pt[1];
          count++;
        }
      }
    }
    if (count > 0) {
      map.set(pincode, { lat: sumLat / count, lng: sumLng / count });
    }
  }

  cachedCentroids = map;
  return map;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function normalizeServiceRadiusKm(raw: unknown, fallback = 10): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.min(50, Math.round(parsed)));
}

function areaTierRank(areaType: MatchAreaType): number {
  if (areaType === "EXACT_PINCODE") return 0;
  if (areaType === "NEARBY_RADIUS") return 1;
  if (areaType === "PAN_AREA") return 2;
  return 3;
}

function roundKm(val: number): number {
  return Math.round(val * 10) / 10;
}

export function rankTechniciansForBooking<T extends DispatchWorkerCandidate>(
  target: BookingMatchTarget,
  workers: readonly T[],
  radiusKm = 10
): RankedTechnicianMatch<T>[] {
  const centroids = getZoneCentroids();
  const safeRadiusKm = normalizeServiceRadiusKm(radiusKm, 10);
  const targetCat = target.category.trim().toLowerCase();
  const targetSub = (target.subcategory ?? "").trim().toLowerCase();
  const targetPin = target.pincode.trim();

  const targetCoords: LatLng | null =
    typeof target.latitude === "number" &&
    Number.isFinite(target.latitude) &&
    typeof target.longitude === "number" &&
    Number.isFinite(target.longitude)
      ? { lat: target.latitude, lng: target.longitude }
      : centroids.get(targetPin) ?? null;

  const ranked = workers.map((worker): RankedTechnicianMatch<T> => {
    const tradeTokens = new Set<string>(
      [
        worker.primaryCategory ?? "",
        ...(worker.categories ?? []),
        ...(worker.skills ?? []),
      ]
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    );

    const matchesJob = Boolean(targetCat) && tradeTokens.has(targetCat);
    const subskillTokens = new Set<string>(
      [...(worker.subskills ?? []), ...(worker.skills ?? [])]
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    );
    const subskillMatch = Boolean(targetSub) && subskillTokens.has(targetSub);

    const rawPins = (worker.servicePincodes ?? [])
      .map((p) => p.trim())
      .filter((p) => /^\d{6}$/.test(p));
    const workerPins = Array.from(new Set(rawPins));

    let areaType: MatchAreaType = "PAN_AREA";
    let distanceKm: number | null = null;

    if (targetPin && workerPins.includes(targetPin)) {
      areaType = "EXACT_PINCODE";
      distanceKm = 0;
    } else if (workerPins.length > 0) {
      let minDist: number | null = null;
      if (targetCoords) {
        for (const wPin of workerPins) {
          const c = centroids.get(wPin);
          if (!c) continue;
          const dist = haversineKm(targetCoords.lat, targetCoords.lng, c.lat, c.lng);
          if (minDist === null || dist < minDist) minDist = dist;
        }
      }
      if (minDist !== null) {
        distanceKm = roundKm(minDist);
        areaType = distanceKm <= safeRadiusKm ? "NEARBY_RADIUS" : "OUT_OF_RANGE";
      } else {
        areaType = "OUT_OF_RANGE";
      }
    }

    const isVerified = worker.kycStatus === "VERIFIED";
    const isOnline = worker.isAvailable === true;
    const isAutoAssignable =
      isVerified &&
      isOnline &&
      matchesJob &&
      areaType !== "OUT_OF_RANGE";

    const areaLabel =
      areaType === "EXACT_PINCODE"
        ? "Exact PIN"
        : areaType === "NEARBY_RADIUS" && distanceKm !== null
        ? `Nearby ${distanceKm} km`
        : areaType === "OUT_OF_RANGE" && distanceKm !== null
        ? `${distanceKm} km away`
        : areaType === "OUT_OF_RANGE"
        ? "Outside area"
        : "Flexible area";

    const jobLabel = matchesJob
      ? subskillMatch
        ? "Exact skill match"
        : "Trade match"
      : "Other trade";

    const onlineLabel = isOnline ? "Online" : "Offline";
    const reasonLabel = `${areaLabel} · ${jobLabel} · ${onlineLabel}`;

    return {
      worker,
      matchesJob,
      subskillMatch,
      areaType,
      distanceKm,
      isAutoAssignable,
      reasonLabel,
    };
  });

  ranked.sort((a, b) => {
    if (a.isAutoAssignable !== b.isAutoAssignable) {
      return a.isAutoAssignable ? -1 : 1;
    }
    if (a.matchesJob !== b.matchesJob) {
      return a.matchesJob ? -1 : 1;
    }
    const aOnline = a.worker.isAvailable === true;
    const bOnline = b.worker.isAvailable === true;
    if (aOnline !== bOnline) {
      return aOnline ? -1 : 1;
    }
    const areaDiff = areaTierRank(a.areaType) - areaTierRank(b.areaType);
    if (areaDiff !== 0) return areaDiff;

    const aDist = a.distanceKm ?? Number.MAX_SAFE_INTEGER;
    const bDist = b.distanceKm ?? Number.MAX_SAFE_INTEGER;
    if (aDist !== bDist) return aDist - bDist;

    if (a.subskillMatch !== b.subskillMatch) {
      return a.subskillMatch ? -1 : 1;
    }
    const aActive = a.worker.activeJobs ?? 0;
    const bActive = b.worker.activeJobs ?? 0;
    if (aActive !== bActive) return aActive - bActive;

    const aRating = a.worker.rating ?? 0;
    const bRating = b.worker.rating ?? 0;
    if (aRating !== bRating) return bRating - aRating;

    return (a.worker.jobs ?? 0) - (b.worker.jobs ?? 0);
  });

  return ranked;
}

export function pickBestAutoAssignTechnician<T extends DispatchWorkerCandidate>(
  target: BookingMatchTarget,
  workers: readonly T[],
  radiusKm = 10
): RankedTechnicianMatch<T> | null {
  const ranked = rankTechniciansForBooking(target, workers, radiusKm);
  const top = ranked.find((item) => item.isAutoAssignable);
  return top ?? null;
}

export function toDispatchCandidate(
  row: Record<string, unknown>,
  activeJobCount = 0
): DispatchWorkerCandidate & { phone: string } {
  const toStrArr = (v: unknown) =>
    Array.isArray(v) ? v.filter((item): item is string => typeof item === "string") : [];
  return {
    id: String(row.id ?? ""),
    name: typeof row.name === "string" && row.name.trim() ? row.name.trim() : "Assigned Partner",
    phone: typeof row.phone === "string" ? row.phone : "",
    kycStatus: String(row.kyc_status ?? row.kycStatus ?? ""),
    isAvailable: (row.is_available ?? row.isAvailable) === true,
    primaryCategory: String(row.primary_category ?? row.primaryCategory ?? ""),
    categories: toStrArr(row.categories),
    skills: toStrArr(row.skills),
    subskills: toStrArr(row.subskills),
    servicePincodes: toStrArr(row.service_pincodes ?? row.servicePincodes),
    pincode: typeof row.pincode === "string" ? row.pincode : undefined,
    jobs: Number(row.jobs ?? 0) || 0,
    rating: Number(row.rating ?? 0) || 0,
    activeJobs: activeJobCount,
  };
}
