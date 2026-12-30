"use client";

import React from "react";
import Link from "next/link";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

export function HealthCardWidget() {
  const sampleScore = 75;
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (sampleScore / 100) * circumference;

  return (
    <div className="h-full bg-gradient-to-br from-[#EDF5F3] to-[#E2EFEA] dark:from-[#152A2C] dark:to-[#133835] border border-primary/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-card min-w-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface/80 dark:bg-surface/60 border border-line text-[11px] font-semibold text-primary mb-2.5">
            <HealthAndSafetyOutlinedIcon style={{ fontSize: 13 }} />
            <span>Free Self-Audit Tool</span>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-bold text-ink tracking-tight">
            Home Health Card
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed">
            Answer a quick 2-minute questionnaire across wiring, plumbing &amp; AC upkeep to get
            your home readiness score and preventive care checklist.
          </p>
        </div>

        {/* Clean SVG Ring */}
        <div className="shrink-0 flex flex-col items-center bg-surface/90 dark:bg-surface/70 border border-line rounded-xl p-2.5">
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-line"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-primary"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-base font-extrabold text-ink leading-none">
                {sampleScore}
              </span>
              <span className="text-[10px] text-ink-secondary font-semibold">/100</span>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-ink-secondary mt-1">
            Sample Score
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-primary/15">
        <span className="text-xs font-medium text-ink-secondary">
          Instant checklist · Electrical, Plumbing, AC
        </span>
        <Link
          href="/health-card"
          className="inline-flex items-center gap-1.5 bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl min-h-[42px] transition-colors shadow-xs"
        >
          <span>Check My Home</span>
          <ArrowForwardIcon style={{ fontSize: 15 }} />
        </Link>
      </div>
    </div>
  );
}
