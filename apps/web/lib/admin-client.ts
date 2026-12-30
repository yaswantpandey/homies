"use client";

import { useCallback, useEffect, useState } from "react";
import { getAdminSupabaseClient } from "./supabase";
import { dedupeInFlight } from "./request-dedupe";
import { fetchWithRetry } from "./resilient-fetch";

// Separate sessionStorage-backed client keeps admin sign-in independent of customer sessions.
export const adminSupabase = getAdminSupabaseClient();

export async function logout() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_email");
  }
  document.cookie = "admin_token=; Max-Age=0; Path=/; SameSite=Strict";
  await adminSupabase.auth.signOut({ scope: "local" }).catch(() => undefined);
}

export async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await adminSupabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in again to continue.");
  const method = (init.method || "GET").toUpperCase();

  const execute = async () => {
    const response = await fetchWithRetry("/api/admin/" + path, {
      ...init,
      cache: "no-store",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    });
    if (response.status === 401 || (response.status === 403 && path === "session")) {
      await logout();
      throw new Error("Administrator access is required.");
    }
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.error || "Unable to load admin data.");
    }
    return response.json() as Promise<T>;
  };

  if (method === "GET" && !init.signal) {
    return dedupeInFlight(`admin:GET:${path}`, execute);
  }
  return execute();
}

export function useAdminData<T>(path: string, interval = 0) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    adminRequest<T>(path, { signal: controller.signal })
      .then((value) => {
        if (!controller.signal.aborted) {
          setData(value);
          setError("");
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, version]);
  useEffect(() => {
    if (!interval) return;
    const id = setInterval(reload, interval);
    return () => clearInterval(id);
  }, [interval, reload]);
  return { data, loading, error, reload };
}
