"use client";

import React from "react";
import { getScoreColor, getScoreLabel } from "@/lib/health-score";
import type { ScoreBreakdown } from "@/lib/health-score";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import KitchenIcon from "@mui/icons-material/Kitchen";
import HomeIcon from "@mui/icons-material/Home";
import VerifiedIcon from "@mui/icons-material/Verified";

interface SafetyScoreGaugeProps {
  score: number;
  breakdown: ScoreBreakdown;
  cardId?: string;
}

const circumference = 2 * Math.PI * 85;

export function SafetyScoreGauge({ score, breakdown, cardId = "Live Assessment" }: SafetyScoreGaugeProps) {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);
  const dashOffset = circumference - (score / 100) * circumference;

  const segments = [
    { label: "Electrical Safety", value: breakdown.electrical, max: 40, color: "#F59E0B", icon: <ElectricalServicesIcon className="text-amber-500 text-sm" /> },
    { label: "Plumbing & Water",  value: breakdown.plumbing,   max: 30, color: "#3B82F6", icon: <PlumbingIcon className="text-blue-500 text-sm" /> },
    { label: "Appliance Health",  value: breakdown.appliances, max: 20, color: "#6366F1", icon: <KitchenIcon className="text-indigo-500 text-sm" /> },
    { label: "Structural Integrity", value: breakdown.structure, max: 10, color: "#10B981", icon: <HomeIcon className="text-emerald-500 text-sm" /> },
  ];

  return (
    <div className="space-y-6">
      {/* ── Virtual Digital Health Pass Card ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-850 to-brand-black text-white p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-800">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 bg-accent-indigo/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-44 h-44 bg-accent-emerald/10 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-accent-emerald/20 flex items-center justify-center border border-accent-emerald/30">
              <VerifiedIcon className="text-accent-emerald text-xl" />
            </div>
            <div>
              <p className="text-xs uppercase font-extrabold tracking-widest text-slate-400">Homies Verified</p>
              <h4 className="text-base font-bold text-white tracking-tight">Smart Home Health Card</h4>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Active Card
            </span>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">{cardId}</p>
          </div>
        </div>

        {/* Card Body: Gauge & Score */}
        <div className="grid sm:grid-cols-2 gap-6 items-center">
          {/* Animated Gauge Ring */}
          <div className="relative inline-flex items-center justify-center mx-auto sm:mx-0">
            <svg width="190" height="190" viewBox="0 0 220 220" className="transform -rotate-90">
              <circle cx="110" cy="110" r="85" fill="none" stroke="#1E293B" strokeWidth="16" />
              <circle
                cx="110" cy="110" r="85"
                fill="none"
                stroke={color}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)" }}
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span className="text-4xl font-black text-white tracking-tight" style={{ textShadow: `0 0 20px ${color}40` }}>
                {score}
              </span>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">/ 100 Score</span>
              <div className="mt-1 px-3 py-0.5 rounded-full text-xs font-black text-white shadow" style={{ backgroundColor: color }}>
                Grade {breakdown.grade} • {label}
              </div>
            </div>
          </div>

          {/* Quick Score Summary Metrics */}
          <div className="space-y-3 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-300">Safety Index Summary</p>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Risks Identified:</span>
                <span className="font-bold text-amber-400">{breakdown.alerts.length} Issue(s)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Safety Status:</span>
                <span className="font-bold" style={{ color }}>{label}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Next Recommended Audit:</span>
                <span className="font-bold text-slate-200">6 Months</span>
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
            <div key={seg.label} className="bg-white border border-brand-border rounded-2xl p-4 hover:border-slate-300 transition-all shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-100">{seg.icon}</div>
                  <span className="text-xs font-bold text-text-primary">{seg.label}</span>
                </div>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-slate-100" style={{ color: seg.color }}>
                  {pct}% ({seg.value}/{seg.max})
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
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
