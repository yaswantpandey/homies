import type {
  AIAnalysisResult,
  AIHealthCardReport,
  Address,
  ApplianceRecord,
  HealthCardData,
  HealthCardPriorityAction,
  ServiceCategory,
} from "./types";

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const VALID_ADDRESS_LABELS = new Set<Address["label"]>(["Home", "Office", "Shop", "Other"]);
const VALID_HOUSE_TYPES = new Set<HealthCardData["houseType"]>([
  "apartment",
  "villa",
  "independent",
  "studio",
]);
const VALID_CONDITIONS = new Set<"good" | "average" | "poor">(["good", "average", "poor"]);
const VALID_MCB = new Set<HealthCardData["mcbStatus"]>(["functional", "tripped", "absent"]);
const VALID_EARTHING = new Set<HealthCardData["earthing"]>(["present", "absent", "unknown"]);
const VALID_TANK = new Set<HealthCardData["waterTankCondition"]>([
  "good",
  "average",
  "poor",
  "none",
]);
const VALID_APPLIANCE_TYPES = new Set<ApplianceRecord["type"]>([
  "AC",
  "RO",
  "Geyser",
  "Refrigerator",
  "Washing Machine",
]);
const VALID_RISK_LEVELS = new Set<AIHealthCardReport["riskLevel"]>([
  "low",
  "moderate",
  "high",
  "critical",
]);
const VALID_URGENCY = new Set<AIAnalysisResult["urgency"]>([
  "low",
  "medium",
  "high",
  "emergency",
]);
const VALID_CATEGORIES = new Set<ServiceCategory>([
  "electrical",
  "plumbing",
  "cleaning",
  "appliances",
  "carpentry",
  "painting",
  "pest-control",
]);
const DOC_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PINCODE_RE = /^\d{6}$/;

/** Returns true when value is a plain non-array object without prototype-pollution keys. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return !hasDangerousKeys(value as Record<string, unknown>);
}

/** Checks whether an object defines own keys such as __proto__, constructor, or prototype. */
export function hasDangerousKeys(obj: Record<string, unknown>): boolean {
  return Object.getOwnPropertyNames(obj).some((k) => DANGEROUS_KEYS.has(k));
}

/** Validates Firestore document identifiers against path traversal, slashes, and null bytes. */
export function isValidDocId(value: unknown): value is string {
  return typeof value === "string" && DOC_ID_RE.test(value);
}

/** Strips ASCII control characters and clamps a string to maxLen. */
export function sanitizeString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== "string") return undefined;
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

/** Validates email format cleanly. */
export function isValidEmail(value: string): boolean {
  return value.length > 0 && value.length <= 160 && EMAIL_RE.test(value);
}

/** Validates customer avatar photoURL (empty, strict HTTPS URL, or safe inline SVG preset). */
export function sanitizePhotoUrl(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.length > 500 || /[\r\n\u0000-\u001F]/.test(trimmed)) return null;

  if (trimmed.startsWith("data:image/svg+xml;utf8,")) {
    const svg = trimmed.slice("data:image/svg+xml;utf8,".length).trim();
    const lower = svg.toLowerCase();
    if (
      !svg.startsWith("<svg") ||
      !svg.endsWith("</svg>") ||
      lower.includes("<script") ||
      lower.includes("<foreignobject") ||
      lower.includes("javascript:") ||
      /\bon[a-z]+\s*=/.test(lower) ||
      /\bhref\s*=/.test(lower)
    ) {
      return null;
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/** Validates and normalizes up to 10 customer addresses. */
export function sanitizeAddresses(value: unknown): Address[] | null {
  if (!Array.isArray(value) || value.length > 10) return null;
  const clean: Address[] = [];

  for (const rawItem of value) {
    if (!isPlainObject(rawItem)) return null;
    const label = rawItem.label;
    const line1 = sanitizeString(rawItem.line1, 200);
    const line2 = sanitizeString(rawItem.line2, 200);
    const city = sanitizeString(rawItem.city, 60);
    const state = sanitizeString(rawItem.state, 60);
    const pincode = typeof rawItem.pincode === "string" ? rawItem.pincode.trim() : "";
    const id = isValidDocId(rawItem.id) ? rawItem.id : `addr_${clean.length + 1}`;

    if (
      !VALID_ADDRESS_LABELS.has(label as Address["label"]) ||
      !line1 ||
      city !== "Prayagraj" ||
      state !== "Uttar Pradesh" ||
      !PINCODE_RE.test(pincode) ||
      typeof rawItem.isDefault !== "boolean"
    ) {
      return null;
    }

    let latitude: number | undefined;
    let longitude: number | undefined;
    if (rawItem.latitude !== undefined || rawItem.longitude !== undefined) {
      if (
        typeof rawItem.latitude !== "number" ||
        !Number.isFinite(rawItem.latitude) ||
        Math.abs(rawItem.latitude) > 90 ||
        typeof rawItem.longitude !== "number" ||
        !Number.isFinite(rawItem.longitude) ||
        Math.abs(rawItem.longitude) > 180
      ) {
        return null;
      }
      latitude = Number(rawItem.latitude.toFixed(6));
      longitude = Number(rawItem.longitude.toFixed(6));
    }

    clean.push({
      id,
      label: label as Address["label"],
      line1,
      ...(line2 ? { line2 } : {}),
      city,
      state,
      pincode,
      ...(latitude !== undefined && longitude !== undefined ? { latitude, longitude } : {}),
      isDefault: rawItem.isDefault,
    });
  }

  return clean;
}

/** Extracts an error code safely from unknown thrown values without using any. */
export function getErrorCode(err: unknown): string {
  if (err && typeof err === "object" && "code" in err && typeof (err as { code?: unknown }).code === "string") {
    return (err as { code: string }).code;
  }
  return "";
}

/** Extracts a message string safely from unknown thrown values without using any. */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message?: unknown }).message === "string") {
    const msg = (err as { message: string }).message.trim();
    if (msg) return msg;
  }
  return fallback;
}

/** Extracts first client IP hop from forwarding headers cleanly. */
export function getClientIp(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return headers.get("x-real-ip")?.trim().slice(0, 64) || "local";
}

/** Bounded sliding-window in-memory rate limiter for abuse-sensitive endpoints. */
export function createRateLimiter(limit: number, windowMs: number, maxEntries = 2000) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
      const recent = (hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        const oldest = recent[0] ?? now;
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        return { allowed: false, retryAfterSec };
      }

      if (!hits.has(key) && hits.size >= maxEntries) {
        const firstKey = hits.keys().next().value;
        if (firstKey !== undefined) hits.delete(firstKey);
      }

      recent.push(now);
      hits.set(key, recent);
      return { allowed: true, retryAfterSec: 0 };
    },
    clear() {
      hits.clear();
    },
  };
}

/** Shared rate limiter for `/api/ai/analyze` (exported outside Next route file). */
export const aiRateLimiter = createRateLimiter(15, 60_000);

/** Shared rate limiter for `/api/contact` inquiries: 10 requests / 60s / IP. */
export const contactRateLimiter = createRateLimiter(10, 60_000);

/** Backpressure limiter for booking write mutations: 60 requests / 60s / IP. */
export const mutationRateLimiter = createRateLimiter(60, 60_000, 5000);

/** Encodes a spreadsheet CSV cell safely, neutralizing formula-injection prefixes (`=`, `+`, `-`, `@`, tab/CR). */
export function formatCsvCell(value: string | number | null | undefined): string {
  const text = String(value ?? "");
  const safe = /^\s*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** Validates and normalizes a Home Health Card payload (plus optional AI audit report). */
export function sanitizeHealthCard(value: unknown): HealthCardData | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (!isPlainObject(value)) return null;

  const houseType = value.houseType;
  const wiringCondition = value.wiringCondition;
  const mcbStatus = value.mcbStatus;
  const earthing = value.earthing;
  const waterTankCondition = value.waterTankCondition;

  if (
    !VALID_HOUSE_TYPES.has(houseType as HealthCardData["houseType"]) ||
    !VALID_CONDITIONS.has(wiringCondition as HealthCardData["wiringCondition"]) ||
    !VALID_MCB.has(mcbStatus as HealthCardData["mcbStatus"]) ||
    !VALID_EARTHING.has(earthing as HealthCardData["earthing"]) ||
    !VALID_TANK.has(waterTankCondition as HealthCardData["waterTankCondition"]) ||
    typeof value.waterPump !== "boolean"
  ) {
    return null;
  }

  const numInRange = (v: unknown, min: number, max: number): number | null => {
    if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) return null;
    return Math.round(v);
  };

  const floors = numInRange(value.floors, 0, 100);
  const rooms = numInRange(value.rooms, 0, 200);
  const propertyAge = numInRange(value.propertyAge, 0, 300);
  const pipelineAge = numInRange(value.pipelineAge, 0, 300);
  if (floors === null || rooms === null || propertyAge === null || pipelineAge === null) {
    return null;
  }

  if (!Array.isArray(value.appliances) || value.appliances.length > 30) {
    return null;
  }
  const appliances: ApplianceRecord[] = [];
  for (const rawApp of value.appliances) {
    if (!isPlainObject(rawApp)) return null;
    if (!VALID_APPLIANCE_TYPES.has(rawApp.type as ApplianceRecord["type"])) return null;
    const purchaseYear = numInRange(rawApp.purchaseYear, 1970, 2100);
    if (purchaseYear === null) return null;
    const brand = sanitizeString(rawApp.brand ?? "", 80) ?? "";
    const lastServiceDate =
      typeof rawApp.lastServiceDate === "string"
        ? sanitizeString(rawApp.lastServiceDate, 40)
        : undefined;
    appliances.push({
      type: rawApp.type as ApplianceRecord["type"],
      brand,
      purchaseYear,
      ...(lastServiceDate ? { lastServiceDate } : {}),
    });
  }

  const notes =
    typeof value.notes === "string"
      ? sanitizeString(value.notes.replace(/[<>]/g, ""), 600)
      : undefined;

  let safetyScore: number | undefined;
  if (value.safetyScore !== undefined && value.safetyScore !== null) {
    const s = numInRange(value.safetyScore, 0, 100);
    if (s === null) return null;
    safetyScore = s;
  }

  let alerts: string[] | undefined;
  if (value.alerts !== undefined && value.alerts !== null) {
    if (!Array.isArray(value.alerts) || value.alerts.length > 20) return null;
    alerts = value.alerts
      .filter((item): item is string => typeof item === "string")
      .map((item) => sanitizeString(item.replace(/[<>]/g, ""), 200) ?? "")
      .filter(Boolean);
  }

  let aiReport: AIHealthCardReport | undefined;
  if (value.aiReport !== undefined && value.aiReport !== null) {
    if (!isPlainObject(value.aiReport)) return null;
    const rawReport = value.aiReport;
    const aiSummary = sanitizeString(
      typeof rawReport.aiSummary === "string" ? rawReport.aiSummary.replace(/[<>]/g, "") : "",
      800
    );
    const seasonalTip = sanitizeString(
      typeof rawReport.seasonalTip === "string" ? rawReport.seasonalTip.replace(/[<>]/g, "") : "",
      400
    );
    const analyzedAt = sanitizeString(rawReport.analyzedAt, 64);
    if (
      !aiSummary ||
      !seasonalTip ||
      !analyzedAt ||
      !VALID_RISK_LEVELS.has(rawReport.riskLevel as AIHealthCardReport["riskLevel"]) ||
      typeof rawReport.aiPowered !== "boolean" ||
      !Array.isArray(rawReport.priorityActions) ||
      rawReport.priorityActions.length > 8
    ) {
      return null;
    }

    const priorityActions: HealthCardPriorityAction[] = [];
    for (const rawAct of rawReport.priorityActions) {
      if (!isPlainObject(rawAct)) return null;
      const title = sanitizeString(
        typeof rawAct.title === "string" ? rawAct.title.replace(/[<>]/g, "") : "",
        140
      );
      const reason = sanitizeString(
        typeof rawAct.reason === "string" ? rawAct.reason.replace(/[<>]/g, "") : "",
        300
      );
      if (
        !title ||
        !reason ||
        !VALID_URGENCY.has(rawAct.urgency as AIAnalysisResult["urgency"]) ||
        !VALID_CATEGORIES.has(rawAct.suggestedCategory as ServiceCategory)
      ) {
        return null;
      }
      const suggestedServiceId = isValidDocId(rawAct.suggestedServiceId)
        ? rawAct.suggestedServiceId
        : undefined;
      const estMin =
        typeof rawAct.estimatedPriceMin === "number" && Number.isFinite(rawAct.estimatedPriceMin)
          ? Math.max(0, Math.round(rawAct.estimatedPriceMin))
          : undefined;
      const estMax =
        typeof rawAct.estimatedPriceMax === "number" && Number.isFinite(rawAct.estimatedPriceMax)
          ? Math.max(estMin ?? 0, Math.round(rawAct.estimatedPriceMax))
          : undefined;

      priorityActions.push({
        title,
        reason,
        urgency: rawAct.urgency as AIAnalysisResult["urgency"],
        suggestedCategory: rawAct.suggestedCategory as ServiceCategory,
        ...(suggestedServiceId ? { suggestedServiceId } : {}),
        ...(estMin !== undefined ? { estimatedPriceMin: estMin } : {}),
        ...(estMax !== undefined ? { estimatedPriceMax: estMax } : {}),
      });
    }

    aiReport = {
      aiSummary,
      riskLevel: rawReport.riskLevel as AIHealthCardReport["riskLevel"],
      seasonalTip,
      priorityActions,
      aiPowered: rawReport.aiPowered,
      analyzedAt,
      ...(typeof rawReport.photoAnalyzed === "boolean"
        ? { photoAnalyzed: rawReport.photoAnalyzed }
        : {}),
    };
  }

  return {
    houseType: houseType as HealthCardData["houseType"],
    floors,
    rooms,
    propertyAge,
    wiringCondition: wiringCondition as HealthCardData["wiringCondition"],
    mcbStatus: mcbStatus as HealthCardData["mcbStatus"],
    earthing: earthing as HealthCardData["earthing"],
    pipelineAge,
    waterPump: value.waterPump,
    waterTankCondition: waterTankCondition as HealthCardData["waterTankCondition"],
    appliances,
    ...(notes ? { notes } : {}),
    ...(safetyScore !== undefined ? { safetyScore } : {}),
    ...(alerts !== undefined ? { alerts } : {}),
    ...(aiReport ? { aiReport } : {}),
  };
}

/** Detects Firestore gRPC FAILED_PRECONDITION missing-composite-index errors cleanly. */
export function isMissingIndexError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? (err as { code?: unknown }).code : undefined;
  const msg =
    "message" in err && typeof (err as { message?: unknown }).message === "string"
      ? (err as { message: string }).message
      : "";
  return (
    code === 9 ||
    code === "failed-precondition" ||
    /requires an index/i.test(msg)
  );
}
