"use client";

import React from "react";
import Link from "next/link";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import HistoryIcon from "@mui/icons-material/History";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LoginIcon from "@mui/icons-material/Login";
import { clsx } from "clsx";
import { useAuthStore } from "@/lib/store";

interface PartnerBottomNavProps {
  mode: "portal" | "onboarding";
  isSignedIn: boolean;
  hasWorker: boolean;
  kycStatus?: "PENDING" | "VERIFIED" | "REJECTED";
  activeTab?: "active" | "completed" | "profile";
  onSelectTab?: (tab: "active" | "completed" | "profile") => void;
  activeCount?: number;
  completedCount?: number;
  portalHref?: string;
}

export function PartnerBottomNav({
  mode,
  isSignedIn,
  hasWorker,
  kycStatus,
  activeTab = "active",
  onSelectTab,
  activeCount = 0,
  completedCount = 0,
  portalHref = "/worker",
}: PartnerBottomNavProps) {
  // Registered technicians keep the identical partner nav across Portal and KYC pages.
  const storeIsTechnician = useAuthStore((s) => s.user?.isTechnician === true);
  const storeKycStatus = useAuthStore((s) => s.user?.workerKycStatus);
  const showDashboardTabs = isSignedIn && (hasWorker || storeIsTechnician);
  const isKycVerified = showDashboardTabs && (kycStatus ?? storeKycStatus) === "VERIFIED";
  const isKycPage = mode === "onboarding";

  const itemClass = (active: boolean) =>
    clsx(
      "group relative flex flex-col items-center justify-center min-h-[50px] py-1 px-1 rounded-xl transition-colors cursor-pointer",
      active ? "text-primary" : "text-ink-muted hover:text-ink"
    );

  const pillClass = (active: boolean) =>
    clsx(
      "w-11 h-7 rounded-xl flex items-center justify-center transition-colors relative",
      active ? "bg-primary-tint text-primary" : "group-hover:bg-elevated"
    );

  return (
    <nav
      aria-label="Partner Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line shadow-[0_-2px_12px_rgba(16,26,32,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div
        className={clsx(
          "grid items-center max-w-lg mx-auto px-1.5 py-1",
          showDashboardTabs && isKycVerified ? "grid-cols-3" : "grid-cols-4"
        )}
      >
        {showDashboardTabs ? (
          <>
            {!isKycPage && onSelectTab ? (
              <button
                type="button"
                onClick={() => onSelectTab("active")}
                aria-current={activeTab === "active" ? "page" : undefined}
                className={itemClass(activeTab === "active")}
              >
                <span className={pillClass(activeTab === "active")}>
                  <WorkOutlineIcon sx={{ fontSize: 20 }} />
                  {activeCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-primary-cta text-white text-[9px] font-extrabold flex items-center justify-center">
                      {activeCount > 99 ? "99+" : activeCount}
                    </span>
                  )}
                </span>
                <span
                  className={clsx(
                    "text-[10px] mt-0.5 leading-none",
                    activeTab === "active" ? "font-bold text-primary" : "font-medium"
                  )}
                >
                  Jobs
                </span>
              </button>
            ) : (
              <Link href={portalHref} className={itemClass(false)}>
                <span className={pillClass(false)}>
                  <WorkOutlineIcon sx={{ fontSize: 20 }} />
                  {activeCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-primary-cta text-white text-[9px] font-extrabold flex items-center justify-center">
                      {activeCount > 99 ? "99+" : activeCount}
                    </span>
                  )}
                </span>
                <span className="text-[10px] mt-0.5 leading-none font-medium">Jobs</span>
              </Link>
            )}

            {!isKycPage && onSelectTab ? (
              <button
                type="button"
                onClick={() => onSelectTab("completed")}
                aria-current={activeTab === "completed" ? "page" : undefined}
                className={itemClass(activeTab === "completed")}
              >
                <span className={pillClass(activeTab === "completed")}>
                  <HistoryIcon sx={{ fontSize: 20 }} />
                  {completedCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-elevated border border-line text-ink text-[9px] font-bold flex items-center justify-center">
                      {completedCount > 99 ? "99+" : completedCount}
                    </span>
                  )}
                </span>
                <span
                  className={clsx(
                    "text-[10px] mt-0.5 leading-none",
                    activeTab === "completed" ? "font-bold text-primary" : "font-medium"
                  )}
                >
                  History
                </span>
              </button>
            ) : (
              <Link href={`${portalHref}?tab=completed`} className={itemClass(false)}>
                <span className={pillClass(false)}>
                  <HistoryIcon sx={{ fontSize: 20 }} />
                  {completedCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-elevated border border-line text-ink text-[9px] font-bold flex items-center justify-center">
                      {completedCount > 99 ? "99+" : completedCount}
                    </span>
                  )}
                </span>
                <span className="text-[10px] mt-0.5 leading-none font-medium">History</span>
              </Link>
            )}

            {!isKycPage && onSelectTab ? (
              <button
                type="button"
                onClick={() => onSelectTab("profile")}
                aria-current={activeTab === "profile" ? "page" : undefined}
                className={itemClass(activeTab === "profile")}
              >
                <span className={pillClass(activeTab === "profile")}>
                  <PersonOutlineIcon sx={{ fontSize: 20 }} />
                </span>
                <span
                  className={clsx(
                    "text-[10px] mt-0.5 leading-none",
                    activeTab === "profile" ? "font-bold text-primary" : "font-medium"
                  )}
                >
                  Profile
                </span>
              </button>
            ) : (
              <Link href={`${portalHref}?tab=profile`} className={itemClass(false)}>
                <span className={pillClass(false)}>
                  <PersonOutlineIcon sx={{ fontSize: 20 }} />
                </span>
                <span className="text-[10px] mt-0.5 leading-none font-medium">Profile</span>
              </Link>
            )}

            {!isKycVerified && (
              <Link
                href="/worker/register"
                aria-current={isKycPage ? "page" : undefined}
                className={itemClass(isKycPage)}
              >
                <span className={pillClass(isKycPage)}>
                  <BadgeOutlinedIcon sx={{ fontSize: 20 }} />
                </span>
                <span
                  className={clsx(
                    "text-[10px] mt-0.5 leading-none",
                    isKycPage ? "font-bold text-primary" : "font-medium"
                  )}
                >
                  KYC
                </span>
              </Link>
            )}
          </>
        ) : (
          <>
            <Link
              href={portalHref}
              aria-current={mode === "portal" ? "page" : undefined}
              className={itemClass(mode === "portal")}
            >
              <span className={pillClass(mode === "portal")}>
                <WorkOutlineIcon sx={{ fontSize: 20 }} />
              </span>
              <span
                className={clsx(
                  "text-[10px] mt-0.5 leading-none",
                  mode === "portal" ? "font-bold text-primary" : "font-medium"
                )}
              >
                Portal
              </span>
            </Link>

            <Link
              href="/worker/register"
              aria-current={mode === "onboarding" ? "page" : undefined}
              className={itemClass(mode === "onboarding")}
            >
              <span className={pillClass(mode === "onboarding")}>
                <BadgeOutlinedIcon sx={{ fontSize: 20 }} />
              </span>
              <span
                className={clsx(
                  "text-[10px] mt-0.5 leading-none",
                  mode === "onboarding" ? "font-bold text-primary" : "font-medium"
                )}
              >
                Apply KYC
              </span>
            </Link>

            <Link href="/" className={itemClass(false)}>
              <span className={pillClass(false)}>
                <StorefrontIcon sx={{ fontSize: 20 }} />
              </span>
              <span className="text-[10px] mt-0.5 leading-none font-medium">Store</span>
            </Link>

            <Link
              href={isSignedIn ? "/profile" : `/auth?next=${encodeURIComponent(mode === "onboarding" ? "/worker/register" : portalHref)}`}
              className={itemClass(false)}
            >
              <span className={pillClass(false)}>
                {isSignedIn ? (
                  <PersonOutlineIcon sx={{ fontSize: 20 }} />
                ) : (
                  <LoginIcon sx={{ fontSize: 20 }} />
                )}
              </span>
              <span className="text-[10px] mt-0.5 leading-none font-medium">
                {isSignedIn ? "Account" : "Sign In"}
              </span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
