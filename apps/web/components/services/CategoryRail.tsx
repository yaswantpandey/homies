"use client";

import React from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { CATEGORIES } from "@/lib/constants";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import type { ServiceCategory } from "@/lib/types";

const ICON_MAP: Record<ServiceCategory | "pest-control", React.ReactNode> = {
  electrical:   <ElectricalServicesIcon fontSize="small" />,
  plumbing:     <PlumbingIcon           fontSize="small" />,
  cleaning:     <CleaningServicesIcon   fontSize="small" />,
  appliances:   <AcUnitIcon             fontSize="small" />,
  carpentry:    <HandymanIcon           fontSize="small" />,
  painting:     <FormatPaintIcon        fontSize="small" />,
  "pest-control": <BugReportIcon        fontSize="small" />,
};

interface CategoryRailProps {
  activeCategoryId: string;
  activeSubcategory: string;
  onSubcategoryClick: (sub: string) => void;
}

export function CategoryRail({ activeCategoryId, activeSubcategory, onSubcategoryClick }: CategoryRailProps) {
  const activeCategory = CATEGORIES.find((c) => c.id === activeCategoryId);

  return (
    <div className="w-60 flex-shrink-0 bg-white border-2 border-slate-200 rounded-2xl p-4 shadow-sm space-y-5">
      {/* All Categories */}
      <div>
        <p className="text-[11px] font-black text-slate-500 uppercase tracking-wider px-2 mb-2">Categories</p>
        <nav className="space-y-1">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategoryId;
            return (
              <Link
                key={cat.id}
                href={`/services/${cat.id}`}
                className={clsx(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-150 border",
                  isActive
                    ? "bg-slate-900 text-white border-slate-900 shadow-md"
                    : "border-transparent text-slate-700 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200"
                )}
              >
                <span style={{ color: isActive ? "#FFF" : cat.color }}>
                  {ICON_MAP[cat.id as ServiceCategory]}
                </span>
                <span className="flex-1 truncate">{cat.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Subcategories for Active Category */}
      {activeCategory && (
        <div className="border-t border-slate-100 pt-4">
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-wider px-2 mb-2">
            {activeCategory.label} Services
          </p>
          <nav className="space-y-1">
            {activeCategory.subcategories.map((sub) => {
              const isActive = sub === activeSubcategory;
              return (
                <button
                  key={sub}
                  onClick={() => onSubcategoryClick(sub)}
                  className={clsx(
                    "w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 border",
                    isActive
                      ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                      : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  {sub}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
