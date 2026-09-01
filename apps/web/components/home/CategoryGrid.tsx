"use client";

import React from "react";
import Link from "next/link";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { CATEGORIES } from "@/lib/constants";

const ICON_MAP: Record<string, React.ReactNode> = {
  electrical:  <ElectricalServicesIcon style={{ fontSize: 32 }} />,
  plumbing:    <PlumbingIcon           style={{ fontSize: 32 }} />,
  cleaning:    <CleaningServicesIcon   style={{ fontSize: 32 }} />,
  appliances:  <AcUnitIcon             style={{ fontSize: 32 }} />,
  carpentry:   <HandymanIcon           style={{ fontSize: 32 }} />,
  painting:    <FormatPaintIcon        style={{ fontSize: 32 }} />,
  "pest-control": <BugReportIcon       style={{ fontSize: 32 }} />,
  "health-card":  <HealthAndSafetyIcon style={{ fontSize: 32 }} />,
};

const STARTING_PRICES: Record<string, number> = {
  electrical: 149,
  plumbing: 249,
  cleaning: 649,
  appliances: 399,
  carpentry: 249,
  painting: 2999,
  "pest-control": 499,
};

export function CategoryGrid() {
  return (
    <section className="py-14 md:py-20 bg-brand-bg relative border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-[11px] font-black uppercase text-amber-600 tracking-wider bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
              Verified Service Catalog
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-text-primary mt-2 tracking-tight">
              What do you need fixed today?
            </h2>
            <p className="text-text-secondary mt-1 text-xs md:text-sm">
              Standardized upfront rates, background-checked technicians, and 30-day warranty.
            </p>
          </div>
          <Link
            href="/services"
            className="hidden sm:flex items-center gap-1 text-xs font-extrabold text-slate-900 hover:text-amber-600 transition-colors"
          >
            View All Services <ArrowForwardIcon style={{ fontSize: 16 }} />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/services/${cat.id}`}
              className="group relative bg-white flex flex-col justify-between p-4 rounded-2xl border border-brand-border hover:border-slate-900 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-xs"
                  style={{
                    backgroundColor: cat.bgColor,
                    color: cat.color,
                  }}
                >
                  {ICON_MAP[cat.id]}
                </div>
                <div>
                  <h3 className="text-xs md:text-sm font-extrabold text-text-primary leading-snug group-hover:text-amber-600 transition-colors">
                    {cat.label}
                  </h3>
                  <p className="text-[10px] text-text-muted font-medium mt-0.5">
                    From ₹{STARTING_PRICES[cat.id] ?? 199}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] font-bold text-text-muted group-hover:text-slate-900">
                <span>Browse</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}

          {/* Health Card Tile */}
          <Link
            href="/health-card"
            className="group relative bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between p-4 rounded-2xl border border-emerald-500/30 hover:border-emerald-400 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
          >
            <div className="space-y-3 relative z-10">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-xs group-hover:scale-110 transition-transform">
                <HealthAndSafetyIcon style={{ fontSize: 32 }} />
              </div>
              <div>
                <span className="px-1.5 py-0.5 bg-amber-400 text-slate-950 text-[9px] font-black uppercase rounded-md">
                  FREE AI
                </span>
                <h3 className="text-xs md:text-sm font-black text-white leading-snug mt-1">
                  Home Health Card
                </h3>
                <p className="text-[10px] text-gray-300 font-medium mt-0.5">
                  Safety Audit
                </p>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-bold text-emerald-400 relative z-10">
              <span>Start Assessment</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
