"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFirebaseAuth } from "@/components/auth/AuthProvider";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import { useTheme } from "@/components/theme/ThemeProvider";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import { clsx } from "clsx";

interface PartnerHeaderProps {
  partnerRef?: string;
  kycStatus?: "PENDING" | "VERIFIED" | "REJECTED";
}

export function PartnerHeader({ partnerRef, kycStatus }: PartnerHeaderProps) {
  const pathname = usePathname();
  const { firebaseUser, loading } = useFirebaseAuth();
  const { resolvedTheme, cycleTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);

  const isOnboarding = Boolean(pathname?.startsWith("/worker/register"));
  const portalRoute = pathname?.startsWith("/partner-portal") ? "/partner-portal" : "/worker";
  const authNext = isOnboarding ? "/worker/register" : portalRoute;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase");
      await getSupabaseBrowserClient().auth.signOut({ scope: "local" });
      window.location.href = authNext;
    } catch {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-line text-ink shadow-navbar">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <Link href={isOnboarding ? "/" : portalRoute} className="flex items-center shrink-0 min-w-0">
            <HomiesLogo
              size="sm"
              darkText
              pillText={isOnboarding ? "Onboarding" : "Partner Portal"}
              hidePillOnMobile
              subtitle="Full Home Services · Prayagraj"
              hideSubtitleOnMobile
            />
          </Link>

          {/* Compact Route Switcher (Portal <-> KYC) */}
          <nav
            aria-label="Partner portal navigation"
            className="hidden md:flex items-center gap-1 rounded-xl bg-elevated border border-line p-1"
          >
            <Link
              href={portalRoute}
              aria-current={!isOnboarding ? "page" : undefined}
              className={clsx(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors",
                !isOnboarding
                  ? "bg-surface text-primary shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              <WorkOutlineIcon sx={{ fontSize: 15 }} />
              <span>Job Console</span>
            </Link>
            <Link
              href="/worker/register"
              aria-current={isOnboarding ? "page" : undefined}
              className={clsx(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors",
                isOnboarding
                  ? "bg-surface text-primary shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              <BadgeOutlinedIcon sx={{ fontSize: 15 }} />
              <span>KYC &amp; Profile</span>
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {partnerRef && (
              <span
                className={clsx(
                  "hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border",
                  kycStatus === "VERIFIED"
                    ? "bg-primary-tint text-primary border-primary/25"
                    : kycStatus === "REJECTED"
                    ? "bg-accent-red-light text-accent-red border-accent-red/25"
                    : "bg-accent-amber-light text-status-warning border-[#F4B544]/40"
                )}
              >
                <VerifiedUserIcon sx={{ fontSize: 13 }} />
                {partnerRef}
              </span>
            )}

            <Link
              href={isOnboarding ? portalRoute : "/worker/register"}
              className="md:hidden inline-flex items-center gap-1 text-[11px] font-bold text-primary bg-primary-tint/90 border border-primary/30 px-2.5 py-1.5 rounded-xl min-h-[36px] shrink-0 whitespace-nowrap"
            >
              {isOnboarding ? (
                <>
                  <WorkOutlineIcon sx={{ fontSize: 14 }} />
                  <span>Jobs</span>
                </>
              ) : (
                <>
                  <BadgeOutlinedIcon sx={{ fontSize: 14 }} />
                  <span>KYC</span>
                </>
              )}
            </Link>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
              className="w-9 h-9 rounded-xl border border-line bg-elevated hover:border-primary/40 flex items-center justify-center text-ink hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              {resolvedTheme === "dark" ? (
                <LightModeIcon sx={{ fontSize: 18 }} className="text-[#F4B544]" />
              ) : (
                <DarkModeIcon sx={{ fontSize: 18 }} />
              )}
            </button>

            <Link
              href="/"
              aria-label="Open Customer Store"
              className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-ink hover:text-primary w-9 h-9 sm:w-auto sm:px-2.5 sm:py-2 rounded-xl border border-line sm:border-transparent bg-elevated sm:bg-transparent hover:bg-elevated transition-colors shrink-0 whitespace-nowrap"
            >
              <StorefrontIcon sx={{ fontSize: 16 }} />
              <span className="hidden sm:inline">Store</span>
            </Link>

            {loading ? (
              <div className="w-20 h-9 rounded-xl bg-elevated animate-pulse shrink-0" />
            ) : firebaseUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-line bg-elevated text-ink hover:border-accent-red/40 hover:text-accent-red text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 min-h-[36px] shrink-0 whitespace-nowrap"
              >
                <LogoutIcon sx={{ fontSize: 15 }} />
                <span className="hidden sm:inline">
                  {signingOut ? "Signing out..." : "Sign Out"}
                </span>
              </button>
            ) : (
              <Link
                href={`/auth?next=${encodeURIComponent(authNext)}`}
                className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold transition-colors shadow-xs min-h-[36px] shrink-0 whitespace-nowrap"
              >
                <LoginIcon sx={{ fontSize: 15 }} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
