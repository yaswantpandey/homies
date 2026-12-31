import type { AIAnalysisResult, ServiceCategory } from "@/lib/types";

export const MAX_AI_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_AI_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const VALID_SERVICE_CATEGORIES = new Set<ServiceCategory>([
  "electrical",
  "plumbing",
  "cleaning",
  "appliances",
  "carpentry",
  "painting",
  "pest-control",
]);

export const VALID_URGENCY_LEVELS = new Set<AIAnalysisResult["urgency"]>([
  "low",
  "medium",
  "high",
  "emergency",
]);

export function stripHtmlTags(text: string): string {
  return text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

export function hasValidImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export async function validateUploadedAiImage(imageFile: File): Promise<
  | { ok: true; bytes: Buffer; mimeType: string }
  | { ok: false; error: string; status: number }
> {
  if (!ALLOWED_AI_IMAGE_TYPES.has(imageFile.type)) {
    return { ok: false, error: "Only JPG, PNG, and WebP images are supported.", status: 415 };
  }
  if (imageFile.size > MAX_AI_IMAGE_BYTES) {
    return { ok: false, error: "Uploaded image exceeds the 5 MB size limit.", status: 413 };
  }
  const bytes = Buffer.from(await imageFile.arrayBuffer());
  if (!hasValidImageMagicBytes(bytes, imageFile.type)) {
    return {
      ok: false,
      error: "File contents do not match a valid JPG, PNG, or WebP image.",
      status: 415,
    };
  }
  return { ok: true, bytes, mimeType: imageFile.type };
}

export function isGeminiKeyActive(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  return Boolean(apiKey && !apiKey.includes("your_gemini_api_key"));
}
