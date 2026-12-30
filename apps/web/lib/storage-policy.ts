import { isValidDocId } from "@/lib/security";

export const OBJECT_STORAGE_MAX_BYTES = 5 * 1024 * 1024;
export const ALLOWED_KYC_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

/**
 * Generates deterministic, tenant-isolated object storage keys so uploads
 * go directly to Cloud Storage / Cloudflare R2 instead of ephemeral app servers.
 */
export function buildKycObjectKey(
  uid: string,
  docKind: "aadhaar" | "pan",
  mimeType: string
): string | null {
  if (!isValidDocId(uid) || !ALLOWED_KYC_MIME_TYPES.has(mimeType)) return null;
  const ext =
    mimeType === "image/jpeg"
      ? "jpg"
      : mimeType === "image/png"
      ? "png"
      : mimeType === "image/webp"
      ? "webp"
      : "pdf";
  return `kyc/${uid}/${docKind}-${Date.now()}.${ext}`;
}
