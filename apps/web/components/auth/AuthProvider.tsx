"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import { useAuthStore } from "@/lib/store";

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ firebaseUser: null, loading: true });

export function useFirebaseAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { setUser, logout } = useAuthStore();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const setup = async () => {
      try {
        const { auth } = await import("@/lib/firebase");
        const { onAuthStateChanged } = await import("firebase/auth");

        unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
          setFirebaseUser(fbUser);

          if (fbUser) {
            // Get a fresh ID token on every auth state change
            const token = await fbUser.getIdToken();
            setUser(
              {
                id:         fbUser.uid,
                name:       fbUser.displayName ?? "User",
                phone:      fbUser.phoneNumber ?? "",
                photoURL:   fbUser.photoURL ?? undefined,
                email:      fbUser.email ?? undefined,
                membership: "FREE",
              },
              token,
              "google"
            );
          } else {
            // Only clear if user was previously logged in via Google
            const { loginMethod } = useAuthStore.getState();
            if (loginMethod === "google") logout();
          }

          setLoading(false);
        });
      } catch {
        // Firebase not configured — skip silently
        setLoading(false);
      }
    };

    setup();
    return () => unsubscribe?.();
  }, [setUser, logout]);

  return (
    <AuthContext.Provider value={{ firebaseUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
