"use client";

import React from "react";
import { getScoreColor, getScoreLabel } from "@/lib/health-score";
import type { ScoreBreakdown } from "@/lib/health-score";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import KitchenIcon from "@mui/icons-material/Kitchen";
import HomeIcon from "@mui/icons-material/Home";
import VerifiedIcon from "@mui/icons-material/Verified";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

interface SafetyScoreGaugeProps {
  score: number;
  breakdown: ScoreBreakdown;
  cardId?: string;
  holderName?: string;
  aiPowered?: boolean;
  analyzedAt?: string;
}

const circumference = 2 * Math.PI * 85;

export function SafetyScoreGauge({
  score,
  breakdown,
  cardId = "Live Assessment",
  holderName,
  aiPowered = false,
  analyzedAt,
}: SafetyScoreGaugeProps) {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);
  const dashOffset = circumference - (score / 100) * circumference;

  const formattedAuditDate = analyzedAt
    ? new Date(analyzedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Today";

  const segments = [
    {
      label: "Electrical Safety",
      value: breakdown.electrical,
      max: 40,
      color: "#D99B26",
      icon: <ElectricalServicesIcon className="text-[#D99B26] text-sm" />,
    },
    {
      label: "Plumbing & Water",
      value: breakdown.plumbing,
      max: 30,
      color: "#0E7490",
      icon: <PlumbingIcon className="text-[#0E7490] text-sm" />,
    },
    {
      label: "Appliance Health",
      value: breakdown.appliances,
      max: 20,
      color: "#0F766E",
      icon: <KitchenIcon className="text-primary text-sm" />,
    },
    {
      label: "Structural Integrity",
      value: breakdown.structure,
      max: 10,
      color: "#16835D",
      icon: <HomeIcon className="text-[#16835D] text-sm" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Virtual Digital AI Health Pass Card ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0F3D39] via-[#0B2A2B] to-[#0A181D] text-white p-6 sm:p-8 rounded-3xl shadow-2xl border border-[#1E4B47]">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 bg-[#2DD4BF]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-44 h-44 bg-[#F4B544]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2DD4BF]/15 flex items-center justify-center border border-[#2DD4BF]/35 shrink-0">
              <VerifiedIcon className="text-[#2DD4BF] text-xl" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase font-extrabold tracking-widest text-[#99D6CE]">
                {holderName ? `${holderName} · Homies Pass` : "Homies Verified Pass"}
              </p>
              <h4 className="text-base font-bold text-white tracking-tight truncate">
                AI Smart Home Health Card
              </h4>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2DD4BF]/15 border border-[#2DD4BF]/35 text-[#7CEAD9] text-xs font-bold">
              <AutoAwesomeIcon style={{ fontSize: 13 }} />
              {aiPowered ? "Gemini AI Audited" : "Smart Safety Pass"}
            </span>
            <p className="text-[10px] text-slate-300 mt-1 font-mono">{cardId}</p>
          </div>
        </div>

        {/* Card Body: Gauge & Score */}
        <div className="grid sm:grid-cols-2 gap-6 items-center">
          <div className="relative inline-flex items-center justify-center mx-auto sm:mx-0">
            <svg width="190" height="190" viewBox="0 0 220 220" className="transform -rotate-90">
              <circle cx="110" cy="110" r="85" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="16" />
              <circle
                cx="110"
                cy="110"
                r="85"
                fill="none"
                stroke={color}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-1000 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span
                className="text-4xl font-black text-white tracking-tight"
                style={{ textShadow: `0 0 20px ${color}40` }}
              >
                {score}
              </span>
              <span className="text-xs text-slate-300 font-semibold uppercase tracking-wider">
                / 100 Score
              </span>
              <div
                className="mt-1 px-3 py-0.5 rounded-full text-xs font-black text-white shadow"
                style={{ backgroundColor: color }}
              >
                Grade {breakdown.grade} · {label}
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-black/25 backdrop-blur-md border border-white/10 rounded-2xl p-4">
            <p className="text-xs font-bold text-[#99D6CE]">Safety Index Summary</p>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300">Risks Identified:</span>
                <span className="font-bold text-[#F4B544]">{breakdown.alerts.length} Issue(s)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300">Safety Status:</span>
                <span className="font-bold" style={{ color }}>
                  {label}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300">Last Audited:</span>
                <span className="font-bold text-slate-100">{formattedAuditDate}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300">Next Recommended Audit:</span>
                <span className="font-bold text-slate-100">6 Months</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Category Breakdown Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {segments.map((seg) => {
          const pct = Math.round((seg.value / seg.max) * 100);
          return (
            <div
              key={seg.label}
              className="bg-surface border border-line rounded-2xl p-4 hover:border-primary/40 transition-colors shadow-card"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1.5 rounded-lg bg-elevated border border-line">{seg.icon}</div>
                  <span className="text-xs font-bold text-ink truncate">{seg.label}</span>
                </div>
                <span
                  className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-elevated border border-line shrink-0"
                  style={{ color: seg.color }}
                >
                  {pct}% ({seg.value}/{seg.max})
                </span>
              </div>
              <div className="h-2 bg-elevated rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none"
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
