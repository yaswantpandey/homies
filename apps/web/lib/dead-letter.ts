import type { SupabaseClient } from "@supabase/supabase-js";
import { getErrorMessage, isValidDocId, sanitizeString } from "@/lib/security";

export interface DeadLetterEntry {
  id: string;
  topic: string;
  correlationId?: string;
  payloadSummary: Record<string, string | number | boolean>;
  errorMessage: string;
  attempts: number;
  status: "FAILED" | "RETRYING" | "RESOLVED";
  createdAt: string;
  nextRetryAt: string;
}

/** Builds a clean, secret-free dead-letter record ready for Postgres persistence. */
export function buildDeadLetterEntry(input: {
  topic: string;
  correlationId?: string;
  payloadSummary?: Record<string, unknown>;
  error: unknown;
  attempts?: number;
}): DeadLetterEntry {
  const safeTopic = sanitizeString(input.topic, 80) || "unknown_job";
  const safeSummary: Record<string, string | number | boolean> = {};
  if (input.payloadSummary) {
    for (const [key, val] of Object.entries(input.payloadSummary).slice(0, 12)) {
      const cleanKey = sanitizeString(key, 40);
      if (!cleanKey) continue;
      if (typeof val === "string") {
        safeSummary[cleanKey] = sanitizeString(val, 120) ?? "";
      } else if (typeof val === "number" && Number.isFinite(val)) {
        safeSummary[cleanKey] = val;
      } else if (typeof val === "boolean") {
        safeSummary[cleanKey] = val;
      }
    }
  }

  const attempts = Math.max(1, Math.min(20, Math.round(input.attempts ?? 1)));
  const now = Date.now();
  const retryDelayMs = Math.min(3_600_000, 30_000 * Math.pow(2, attempts - 1));
  const id = `dlq_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    topic: safeTopic,
    ...(isValidDocId(input.correlationId) ? { correlationId: input.correlationId } : {}),
    payloadSummary: safeSummary,
    errorMessage: sanitizeString(getErrorMessage(input.error, "Job failed"), 300) || "Job failed",
    attempts,
    status: "FAILED",
    createdAt: new Date(now).toISOString(),
    nextRetryAt: new Date(now + retryDelayMs).toISOString(),
  };
}

/** Records a failed background operation in Postgres `dead_letter_queue` without throwing. */
export async function recordDeadLetter(
  supabase: SupabaseClient | null,
  input: Parameters<typeof buildDeadLetterEntry>[0]
): Promise<DeadLetterEntry | null> {
  if (!supabase) return null;
  try {
    const entry = buildDeadLetterEntry(input);
    await supabase.from("dead_letter_queue").insert({
      id: entry.id,
      topic: entry.topic,
      correlation_id: entry.correlationId ?? null,
      payload_summary: entry.payloadSummary,
      error_message: entry.errorMessage,
      attempts: entry.attempts,
      status: entry.status,
      created_at: entry.createdAt,
      next_retry_at: entry.nextRetryAt,
      updated_at: entry.createdAt,
    });
    return entry;
  } catch {
    return null;
  }
}
