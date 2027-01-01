import { isPlainObject, isValidEmail, sanitizeString } from "./security";

export const INQUIRY_SOURCES = ["contact", "membership", "careers", "press"] as const;
export type InquirySource = (typeof INQUIRY_SOURCES)[number];

export const INQUIRY_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface SanitizedInquiry {
  name: string;
  phone: string | null;
  email: string | null;
  subject: string;
  message: string;
  source: InquirySource;
  referenceUrl: string | null;
}

const VALID_SOURCES = new Set<string>(INQUIRY_SOURCES);

function stripTags(value: string): string {
  return value.replace(/[<>]/g, "").trim();
}

function normalizeOptionalPhone(raw: unknown): { value: string | null; invalid: boolean } {
  if (raw === undefined || raw === null) return { value: null, invalid: false };
  if (typeof raw !== "string") return { value: null, invalid: true };
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, invalid: false };
  const digits = trimmed.replace(/\D/g, "");
  const normalized =
    digits.length === 12 && digits.startsWith("91")
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith("0")
      ? digits.slice(1)
      : digits;
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return { value: null, invalid: true };
  }
  return { value: `+91${normalized}`, invalid: false };
}

function normalizeOptionalHttpsUrl(raw: unknown): { value: string | null; invalid: boolean } {
  if (raw === undefined || raw === null) return { value: null, invalid: false };
  if (typeof raw !== "string") return { value: null, invalid: true };
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, invalid: false };
  if (trimmed.length > 300 || /[\r\n\u0000-\u001F]/.test(trimmed)) {
    return { value: null, invalid: true };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
      return { value: null, invalid: true };
    }
    return { value: parsed.toString(), invalid: false };
  } catch {
    return { value: null, invalid: true };
  }
}

/** Validates and normalizes public support, membership, careers, and press inquiries. */
export function sanitizeInquiryPayload(
  raw: unknown
): { ok: true; data: SanitizedInquiry } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: "Invalid inquiry JSON payload." };
  }

  const rawSource = typeof raw.source === "string" ? raw.source.trim().toLowerCase() : "contact";
  if (!VALID_SOURCES.has(rawSource)) {
    return { ok: false, error: "Unsupported inquiry source." };
  }
  const source = rawSource as InquirySource;

  const cleanName = sanitizeString(
    typeof raw.name === "string" ? stripTags(raw.name) : "",
    80
  );
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: "Please enter your full name (minimum 2 characters)." };
  }

  const phoneCheck = normalizeOptionalPhone(raw.phone);
  if (phoneCheck.invalid) {
    return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };
  }

  let cleanEmail: string | null = null;
  if (raw.email !== undefined && raw.email !== null && String(raw.email).trim() !== "") {
    const candidate = sanitizeString(raw.email, 160)?.toLowerCase() ?? "";
    if (!isValidEmail(candidate)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    cleanEmail = candidate;
  }

  if (source === "contact" && !phoneCheck.value && !cleanEmail) {
    return { ok: false, error: "Please enter a valid mobile number or email address." };
  }
  if ((source === "careers" || source === "press") && !cleanEmail) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const refCheck = normalizeOptionalHttpsUrl(raw.referenceUrl);
  if (refCheck.invalid) {
    return { ok: false, error: "Portfolio/reference link must be a valid https:// URL." };
  }

  const cleanSubject =
    sanitizeString(
      typeof raw.subject === "string" ? stripTags(raw.subject) : "",
      120
    ) || "General Query";

  const cleanMessage = sanitizeString(
    typeof raw.message === "string" ? stripTags(raw.message) : "",
    1500
  );
  if (!cleanMessage || cleanMessage.length < 5) {
    return { ok: false, error: "Please enter message details (minimum 5 characters)." };
  }

  return {
    ok: true,
    data: {
      name: cleanName,
      phone: phoneCheck.value,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      source,
      referenceUrl: refCheck.value,
    },
  };
}
