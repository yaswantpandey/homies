"use client";

import React from "react";
import Link from "next/link";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const CARD_FEATURES = [
  { icon: <ElectricalServicesIcon fontSize="small" className="text-yellow-500" />, label: "Electrical Safety Score" },
  { icon: <PlumbingIcon           fontSize="small" className="text-blue-500"   />, label: "Plumbing Risk Analysis" },
  { icon: <AcUnitIcon             fontSize="small" className="text-indigo-500" />, label: "Appliance Health Tracker" },
];

export function HealthCardWidget() {
  return (
    <section className="py-12 bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-8 md:p-12">
          {/* Decorative Circles */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-10 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid md:grid-cols-2 gap-10 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-emerald/20 border border-accent-emerald/30 rounded-full text-sm text-accent-emerald mb-5">
                <HealthAndSafetyIcon style={{ fontSize: 16 }} />
                Smart Home Health Card — Free
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-3">
                Know your home&apos;s{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  safety score
                </span>
              </h2>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                Answer a 5-minute questionnaire about your electrical, plumbing, and appliance health. Our AI calculates your Home Safety Score and flags maintenance risks before they become expensive problems.
              </p>

              <ul className="space-y-3 mb-8">
                {CARD_FEATURES.map((f) => (
                  <li key={f.label} className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      {f.icon}
                    </div>
                    <span className="text-sm text-white/80 font-medium">{f.label}</span>
                    <CheckCircleIcon className="text-accent-emerald ml-auto" style={{ fontSize: 18 }} />
                  </li>
                ))}
              </ul>

              <Link
                href="/health-card"
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent-emerald text-white font-bold rounded-xl hover:bg-emerald-600 transition-all active:scale-95 shadow-lg shadow-emerald-900/30"
              >
                Get Your Free Score
                <ArrowForwardIcon fontSize="small" />
              </Link>
            </div>

            {/* Right — Score Visualization */}
            <div className="flex justify-center">
              <div className="relative">
                {/* Score Ring */}
                <svg width="200" height="200" viewBox="0 0 200 200" className="drop-shadow-2xl">
                  <circle cx="100" cy="100" r="85" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="14" />
                  <circle
                    cx="100" cy="100" r="85"
                    fill="none"
                    stroke="url(#scoreGrad)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray="534"
                    strokeDashoffset="134" /* 75% of 534 = 400.5, offset = 534 - 400.5 = 133.5 */
                    transform="rotate(-90 100 100)"
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-5xl font-black text-white">75</span>
                  <span className="text-sm text-white/60 font-medium">/ 100</span>
                  <span className="text-xs text-accent-emerald font-bold mt-1">Good</span>
                </div>

                {/* Alert Badges */}
                <div className="absolute -top-2 -right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                  2 Alerts
                </div>
                <div className="absolute -bottom-2 -left-4 bg-white/10 backdrop-blur border border-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-xl">
                  <ElectricalServicesIcon style={{ fontSize: 12 }} className="mr-1 text-yellow-400" />
                  Wiring: Check Due
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
