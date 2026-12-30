"use client";

import React from "react";
import Link from "next/link";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { MEMBERSHIP_DISCOUNT } from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useAuthStore } from "@/lib/store";
import { clsx } from "clsx";

export default function MembershipPage() {
  const { user } = useAuthStore();
  const { membershipPlans } = useLiveCatalog();
  const activeTier = user?.membership ?? "FREE";

  return (
    <div className="min-h-screen bg-canvas text-ink pb-24">
      {/* Header */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to home"
            className="w-9 h-9 rounded-full hover:bg-elevated flex items-center justify-center text-ink transition-colors"
          >
            <ArrowBackIcon style={{ fontSize: 20 }} />
          </Link>
          <h1 className="font-display text-lg sm:text-xl font-bold text-ink">
            Homies Plus Membership
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero */}
        <div className="bg-gradient-to-br from-[#F0F5F3] to-[#DCEAE5] dark:from-[#16232B] dark:to-[#134E4A] border border-line rounded-2xl p-6 sm:p-8 shadow-card">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/80 border border-line text-xs font-semibold text-primary mb-3">
            <WorkspacePremiumOutlinedIcon style={{ fontSize: 15 }} />
            <span>Annual Home Care Plans · Prayagraj</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Predictable pricing &amp; priority care all year
          </h2>
          <p className="text-sm text-ink-secondary mt-2 max-w-2xl leading-relaxed">
            Save 10% to 20% on technician labor across electrical, plumbing, AC, appliance, and
            deep-cleaning bookings, backed by extended rework warranty.
          </p>
        </div>

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {membershipPlans.map((plan) => {
            const isCurrent = activeTier === plan.id;
            const discountPct =
              typeof plan.discountPercent === "number"
                ? plan.discountPercent
                : Math.round((MEMBERSHIP_DISCOUNT[plan.id] ?? 0) * 100);
            const isFeatured = plan.id === "FAMILY_CARE_PLUS";

            return (
              <div
                key={plan.id}
                className={clsx(
                  "rounded-2xl border p-6 flex flex-col justify-between gap-6 transition-all shadow-card",
                  isFeatured
                    ? "bg-primary-tint/45 border-primary/50"
                    : "bg-surface border-line"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-lg font-bold text-ink">{plan.name}</h3>
                    {isCurrent ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-cta text-white text-[11px] font-bold">
                        Current Plan
                      </span>
                    ) : plan.badge ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-accent text-[#172B3A] text-[11px] font-bold">
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-baseline gap-1 mt-3">
                    <span className="text-3xl font-extrabold text-primary">
                      {plan.price === 0 ? "₹0" : `₹${plan.price.toLocaleString("en-IN")}`}
                    </span>
                    {plan.period && (
                      <span className="text-xs text-ink-secondary font-medium">
                        / {plan.period}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-primary mt-1">
                    {discountPct > 0 ? `${discountPct}% off technician labor` : "Standard rate card pricing"}
                  </p>

                  <ul className="space-y-2.5 mt-5 pt-4 border-t border-line/80">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-ink">
                        <CheckCircleOutlineIcon
                          className="text-primary shrink-0 mt-0.5"
                          style={{ fontSize: 17 }}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.id === "FREE" ? (
                  <Link
                    href="/services"
                    className="w-full min-h-[44px] rounded-xl border border-line bg-elevated hover:border-primary text-ink font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Browse Services</span>
                  </Link>
                ) : (
                  <Link
                    href={user ? "/contact" : "/auth"}
                    className="w-full min-h-[44px] rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <span>{user ? `Request ${plan.name}` : "Sign in to Subscribe"}</span>
                    <ArrowForwardIcon style={{ fontSize: 16 }} />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
