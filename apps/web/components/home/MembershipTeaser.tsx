"use client";

import React from "react";
import Link from "next/link";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useLiveCatalog } from "@/lib/use-catalog";

export function MembershipTeaser() {
  const { membershipPlans } = useLiveCatalog();
  const freePlan = membershipPlans.find((p) => p.id === "FREE");
  const smartPlan = membershipPlans.find((p) => p.id === "SMART_CARE");
  const familyPlan = membershipPlans.find((p) => p.id === "FAMILY_CARE_PLUS");
  const smartPct = smartPlan?.discountPercent ?? 10;
  const familyPct = familyPlan?.discountPercent ?? 20;
  const maxPct = Math.max(smartPct, familyPct);

  return (
    <div className="h-full bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-card min-w-0">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/30 text-[11px] font-semibold text-ink mb-2.5">
          <WorkspacePremiumOutlinedIcon className="text-primary" style={{ fontSize: 14 }} />
          <span>Homies Plus Membership</span>
        </div>

        <h3 className="font-display text-lg sm:text-xl font-bold text-ink tracking-tight">
          Save up to {maxPct}% on every booking
        </h3>
        <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed">
          Annual home care plans with member labor discounts, priority arrival windows, and
          extended service warranty.
        </p>

        {/* Compact 2-Plan Comparison Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
          {smartPlan && (
            <div className="p-3 rounded-xl bg-elevated/70 border border-line">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">{smartPlan.name}</span>
                <span className="text-xs font-extrabold text-primary">
                  ₹{smartPlan.price.toLocaleString("en-IN")}/yr
                </span>
              </div>
              <p className="text-[11px] text-ink-secondary mt-1 flex items-center gap-1">
                <CheckCircleOutlineIcon className="text-primary" style={{ fontSize: 13 }} />
                <span>{smartPct}% labor off · 6m warranty</span>
              </p>
            </div>
          )}

          {familyPlan && (
            <div className="p-3 rounded-xl bg-primary-tint/60 border border-primary/25">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">{familyPlan.name}</span>
                <span className="text-xs font-extrabold text-primary">
                  ₹{familyPlan.price.toLocaleString("en-IN")}/yr
                </span>
              </div>
              <p className="text-[11px] text-ink-secondary mt-1 flex items-center gap-1">
                <CheckCircleOutlineIcon className="text-primary" style={{ fontSize: 13 }} />
                <span>{familyPct}% labor off · 1-yr warranty</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
        <span className="text-xs font-medium text-ink-secondary">
          Plans starting at ₹{(freePlan?.price ?? 0).toLocaleString("en-IN")} (Free tier included)
        </span>
        <Link
          href="/membership"
          className="inline-flex items-center gap-1.5 bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl min-h-[42px] transition-colors shadow-xs"
        >
          <span>View Plans</span>
          <ArrowForwardIcon style={{ fontSize: 15 }} />
        </Link>
      </div>
    </div>
  );
}
