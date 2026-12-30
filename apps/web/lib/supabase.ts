"use client";

import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
const SUPABASE_ANON_OR_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "";

let browserClient: SupabaseClient | null = null;
let adminConsoleClient: SupabaseClient | null = null;

export function hasSupabasePublicConfig(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_OR_PUBLISHABLE_KEY);
}

export async function googleLoginEnabled(): Promise<boolean | null> {
  if (!hasSupabasePublicConfig()) return false;
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_OR_PUBLISHABLE_KEY },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const settings = await response.json();
    const enabled = settings?.external?.google;
    return typeof enabled === "boolean" ? enabled : null;
  } catch {
    return null;
  }
}

/** Primary customer & technician browser Supabase client (cookie-backed PKCE for SSR & OAuth). */
export function getSupabaseBrowserClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createBrowserClient(
      SUPABASE_URL || "https://placeholder.supabase.co",
      SUPABASE_ANON_OR_PUBLISHABLE_KEY || "sb_publishable_placeholder"
    );
  }
  return browserClient;
}

/**
 * Isolated Admin Console client backed strictly by sessionStorage so signing into
 * /auth/admin never clobbers the active customer/partner session cookies.
 */
export function getAdminSupabaseClient(): SupabaseClient {
  if (!adminConsoleClient) {
    adminConsoleClient = createClient(
      SUPABASE_URL || "https://placeholder.supabase.co",
      SUPABASE_ANON_OR_PUBLISHABLE_KEY || "sb_publishable_placeholder",
      {
        auth: {
          storage: typeof window !== "undefined" ? window.sessionStorage : undefined,
          storageKey: "homies-admin-console-auth",
          autoRefreshToken: true,
          persistSession: typeof window !== "undefined",
          detectSessionInUrl: false,
        },
      }
    );
  }
  return adminConsoleClient;
}
