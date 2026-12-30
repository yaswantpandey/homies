import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedAdminKey = "";
let cachedAdminClient: SupabaseClient | null = null;
let cachedPublicKey = "";
let cachedPublicClient: SupabaseClient | null = null;

function resolveSupabaseUrl(): string {
  return (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ""
  );
}

function resolveSecretKey(): string {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ""
  );
}

function resolvePublicKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    ""
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(resolveSupabaseUrl() && resolveSecretKey());
}

export function hasSupabaseServerVerifier(): boolean {
  return Boolean(resolveSupabaseUrl() && (resolveSecretKey() || resolvePublicKey()));
}

/**
 * Privileged server-only Supabase client (bypasses RLS). Never expose its key to client bundles.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = resolveSupabaseUrl();
  const key = resolveSecretKey();
  if (!url || !key) return null;

  const cacheKey = `${url}::${key}`;
  if (cachedAdminClient && cachedAdminKey === cacheKey) {
    return cachedAdminClient;
  }

  cachedAdminKey = cacheKey;
  cachedAdminClient = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return cachedAdminClient;
}

/**
 * Server-side read/verify client using public publishable key for non-privileged public catalog SSR
 * or JWT verification when only public credentials are present.
 */
export function getSupabaseServerPublic(): SupabaseClient | null {
  const url = resolveSupabaseUrl();
  const key = resolvePublicKey() || resolveSecretKey();
  if (!url || !key) return null;

  const cacheKey = `${url}::${key}`;
  if (cachedPublicClient && cachedPublicKey === cacheKey) {
    return cachedPublicClient;
  }

  cachedPublicKey = cacheKey;
  cachedPublicClient = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return cachedPublicClient;
}
