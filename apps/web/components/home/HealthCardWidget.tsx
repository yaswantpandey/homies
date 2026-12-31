"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { calculateHealthScore, getScoreColor, getScoreLabel } from "@/lib/health-score";
import {
  HEALTH_CARD_UPDATED_EVENT,
  resolveActiveHealthCard,
} from "@/lib/health-card-storage";
import { useAuthStore } from "@/lib/store";
import type { HealthCardData } from "@/lib/types";

export function HealthCardWidget() {
  const { user } = useAuthStore();
  const [savedCard, setSavedCard] = useState<HealthCardData | null>(null);

  useEffect(() => {
    const refresh = () => {
      setSavedCard(resolveActiveHealthCard(user?.healthCard));
    };
    refresh();
    window.addEventListener(HEALTH_CARD_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(HEALTH_CARD_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [user?.healthCard]);

  const breakdown = savedCard ? calculateHealthScore(savedCard) : null;
  const displayScore = savedCard?.safetyScore ?? breakdown?.total ?? 75;
  const ringColor = savedCard ? getScoreColor(displayScore) : "#0F766E";
  const gradeText = breakdown ? `Grade ${breakdown.grade} · ${getScoreLabel(displayScore)}` : "Sample Preview";
  const alertCount = savedCard?.alerts?.length ?? breakdown?.alerts.length ?? 0;

  const r = 34;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="h-full bg-gradient-to-br from-[#EDF5F3] to-[#E2EFEA] dark:from-[#152A2C] dark:to-[#133835] border border-primary/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-card min-w-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface/80 dark:bg-surface/60 border border-line text-[11px] font-semibold text-primary mb-2.5">
            {savedCard?.aiReport?.aiPowered ? (
              <AutoAwesomeIcon style={{ fontSize: 13 }} />
            ) : (
              <HealthAndSafetyOutlinedIcon style={{ fontSize: 13 }} />
            )}
            <span>{savedCard ? "Your Active AI Safety Pass" : "Free AI Safety Audit"}</span>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-bold text-ink tracking-tight">
            AI Home Health Card
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed line-clamp-3">
            {savedCard?.aiReport?.aiSummary
              ? savedCard.aiReport.aiSummary
              : savedCard
              ? `${savedCard.houseType} home audit saved (${alertCount} issue${alertCount === 1 ? "" : "s"} identified). Review AI maintenance recommendations and matched Prayagraj services.`
              : "Check electrical wiring, plumbing & AC upkeep with AI fault diagnosis and optional photo scan to get your 0–100 home readiness card."}
          </p>
        </div>

        {/* Dynamic SVG Ring */}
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
                stroke={ringColor}
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-base font-extrabold text-ink leading-none">
                {displayScore}
              </span>
              <span className="text-[10px] text-ink-secondary font-semibold">/100</span>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-ink-secondary mt-1 text-center max-w-[82px] truncate">
            {gradeText}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-primary/15">
        <span className="text-xs font-medium text-ink-secondary">
          {savedCard
            ? `${alertCount === 0 ? "All checked systems clear" : `${alertCount} priority fix${alertCount === 1 ? "" : "es"} flagged`}`
            : "AI Summary · Photo Scan · Live Fixes"}
        </span>
        <Link
          href="/health-card"
          className="inline-flex items-center gap-1.5 bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl min-h-[42px] transition-colors shadow-xs"
        >
          <span>{savedCard ? "View AI Health Card" : "Check My Home"}</span>
          <ArrowForwardIcon style={{ fontSize: 15 }} />
        </Link>
      </div>
    </div>
  );
}
