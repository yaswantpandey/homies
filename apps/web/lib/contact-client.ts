import { getSupabaseBrowserClient, hasSupabasePublicConfig } from "./supabase";
import type { InquirySource } from "./contact";

export interface InquirySubmissionPayload {
  name: string;
  phone?: string;
  email?: string;
  subject: string;
  message: string;
  source: InquirySource;
  referenceUrl?: string;
}

/** Submits a support, membership, careers, or press inquiry to `/api/contact`. */
export async function submitInquiryRequest(
  payload: InquirySubmissionPayload
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    let bearerToken = "";
    if (hasSupabasePublicConfig()) {
      const { data } = await getSupabaseBrowserClient().auth.getSession().catch(() => ({ data: { session: null } }));
      bearerToken = data.session?.access_token ?? "";
    }

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => null)) as {
      error?: unknown;
      inquiry?: { id?: unknown };
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        error:
          typeof json?.error === "string" && json.error
            ? json.error
            : "Could not send inquiry right now. Call +91 91980 65478 or email rayaraservices@gmail.com.",
      };
    }

    const id = typeof json?.inquiry?.id === "string" ? json.inquiry.id : "received";
    return { ok: true, id };
  } catch {
    return {
      ok: false,
      error: "Network error while sending inquiry. Please retry or call +91 91980 65478.",
    };
  }
}
