"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, hasSupabasePublicConfig } from "@/lib/supabase";
import { useAuthStore, type LoginMethod } from "@/lib/store";
import { isServerAuthReady } from "@/lib/server-health";
import type { HealthCardData, MembershipTier, User } from "@/lib/types";

export interface AuthSessionUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
}

interface AuthContextValue {
  firebaseUser: AuthSessionUser | null;
  user: SupabaseUser | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  user: null,
  loading: true,
});

export function useFirebaseAuth() {
  return useContext(AuthContext);
}

export function useSupabaseAuth() {
  return useContext(AuthContext);
}

function wrapSupabaseUser(sbUser: SupabaseUser): AuthSessionUser {
  const meta = (sbUser.user_metadata ?? {}) as Record<string, unknown>;
  const displayName =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    sbUser.email?.split("@")[0] ||
    null;
  const photoURL =
    (typeof meta.avatar_url === "string" && meta.avatar_url) ||
    (typeof meta.photoURL === "string" && meta.photoURL) ||
    (typeof meta.picture === "string" && meta.picture) ||
    null;

  return {
    uid: sbUser.id,
    email: sbUser.email ?? null,
    displayName,
    phoneNumber: sbUser.phone ?? null,
    photoURL,
    getIdToken: async (forceRefresh = false) => {
      const client = getSupabaseBrowserClient();
      if (forceRefresh) {
        const { data } = await client.auth.refreshSession();
        if (data.session?.user.id === sbUser.id) return data.session.access_token;
      }
      const { data } = await client.auth.getSession();
      if (!data.session || data.session.user.id !== sbUser.id) throw new Error("Sign in again to continue.");
      return data.session.access_token;
    },
  };
}

function buildFallbackUser(wrapped: AuthSessionUser, prev?: User | null): User {
  const sameUser = prev?.id === wrapped.uid;
  return {
    id: wrapped.uid,
    name: (sameUser && prev?.name) || wrapped.displayName || "User",
    phone: (sameUser && prev?.phone) || wrapped.phoneNumber || "",
    photoURL: (sameUser ? prev?.photoURL : undefined) ?? wrapped.photoURL ?? undefined,
    email: (sameUser && prev?.email) || wrapped.email || undefined,
    membership: (sameUser && prev?.membership) || "FREE",
    notifications: sameUser ? prev?.notifications : undefined,
    healthCard: sameUser ? prev?.healthCard : undefined,
    isTechnician: sameUser ? prev?.isTechnician : undefined,
    workerKycStatus: sameUser ? prev?.workerKycStatus : undefined,
    workerPartnerRef: sameUser ? prev?.workerPartnerRef : undefined,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessionUser, setSessionUser] = useState<AuthSessionUser | null>(null);
  const [rawUser, setRawUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { setUser, logout } = useAuthStore();

  useEffect(() => {
    let active = true;
    let generation = 0;

    const syncSession = async (session: Session | null) => {
      if (!active) return;

      const current = ++generation;
      const isCurrent = () => active && current === generation;
      const sbUser = session?.user ?? null;
      setRawUser(sbUser);

      if (!sbUser || !session?.access_token) {
        setSessionUser(null);
        if (useAuthStore.getState().user) logout();
        if (isCurrent()) setLoading(false);
        return;
      }

      const token = session.access_token;
      const wrapped = wrapSupabaseUser(sbUser);
      setSessionUser(wrapped);

      const provider = String((sbUser.app_metadata as Record<string, unknown> | undefined)?.provider ?? "");
      const method: LoginMethod = provider === "google" ? "google" : "email";
      const prevUser = useAuthStore.getState().user;
      const baseUser = buildFallbackUser(wrapped, prevUser);
      setUser(baseUser, token, method);

      try {
        const serverReady = await isServerAuthReady();
        if (!serverReady || !isCurrent()) {
          if (isCurrent()) setLoading(false);
          return;
        }
        const res = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (res.ok && isCurrent()) {
          const data = await res.json();
          if (!isCurrent()) return;
          const p = data?.profile;
          const isTech = Boolean(p?.isTechnician ?? data?.role === "technician");
          const kycStatus =
            p?.workerKycStatus === "VERIFIED" ||
            p?.workerKycStatus === "REJECTED" ||
            p?.workerKycStatus === "PENDING"
              ? p.workerKycStatus
              : undefined;
          const partnerRef =
            typeof p?.workerPartnerRef === "string" && p.workerPartnerRef
              ? p.workerPartnerRef
              : undefined;

          if (p && typeof p === "object") {
            setUser(
              {
                id: sbUser.id,
                name: p.name || baseUser.name,
                phone: p.phone ?? baseUser.phone,
                email: p.email || baseUser.email,
                photoURL: p.photoURL ?? baseUser.photoURL,
                membership: (p.membership as MembershipTier) || baseUser.membership,
                notifications: p.notifications ?? baseUser.notifications,
                healthCard: (p.healthCard as HealthCardData | undefined) ?? baseUser.healthCard,
                isTechnician: isTech,
                workerKycStatus: kycStatus,
                workerPartnerRef: partnerRef,
              },
              token,
              method
            );
          } else if (p === null) {
            if (isTech) {
              setUser({ ...baseUser, isTechnician: true }, token, method);
            }
            // Ensure OAuth / newly registered accounts have a profile row initialized in Postgres
            await fetch("/api/profile", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: baseUser.name,
                ...(baseUser.email ? { email: baseUser.email } : {}),
                ...(baseUser.photoURL ? { photoURL: baseUser.photoURL } : {}),
                ...(baseUser.phone ? { phone: baseUser.phone } : {}),
              }),
            }).catch(() => undefined);
          }
        }
      } catch {
        // Keep base Supabase session user if profile endpoint is unavailable
      }

      if (isCurrent()) setLoading(false);
    };

    if (!hasSupabasePublicConfig()) {
      if (useAuthStore.getState().user) logout();
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    // INITIAL_SESSION also runs on mount. A second getSession would race profile creation.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncSession(session);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [setUser, logout]);

  return (
    <AuthContext.Provider value={{ firebaseUser: sessionUser, user: rawUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
