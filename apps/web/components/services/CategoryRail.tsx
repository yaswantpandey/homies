"use client";

import React from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { useLiveCatalog } from "@/lib/use-catalog";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import AppsIcon from "@mui/icons-material/Apps";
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
  subcategories?: string[];
  subcategoryCounts?: Record<string, number>;
}

export function CategoryRail({
  activeCategoryId,
  activeSubcategory,
  onSubcategoryClick,
  subcategories,
  subcategoryCounts,
}: CategoryRailProps) {
  const { categories } = useLiveCatalog();
  const activeCategory = categories.find((c) => c.id === activeCategoryId);
  const displayedSubcategories = subcategories ?? activeCategory?.subcategories ?? [];

  return (
    <div className="w-60 flex-shrink-0 bg-surface border border-line rounded-2xl p-4 shadow-card space-y-5">
      {/* All Categories */}
      <div>
        <p className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider px-2 mb-2">Categories</p>
        <nav className="space-y-1">
          {categories.map((cat) => {
            const isActive = cat.id === activeCategoryId;
            return (
              <Link
                key={cat.id}
                href={`/services/${cat.id}`}
                className={clsx(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 border",
                  isActive
                    ? "bg-primary-cta text-white border-primary-cta shadow-xs"
                    : "border-transparent text-ink-secondary hover:text-primary hover:bg-primary-tint/50"
                )}
              >
                <span className={isActive ? "text-white" : "text-primary"}>
                  {ICON_MAP[cat.id as ServiceCategory] ?? <AppsIcon fontSize="small" />}
                </span>
                <span className="flex-1 truncate">{cat.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F4B544]" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Subcategories for Active Category */}
      {activeCategory && displayedSubcategories.length > 0 && (
        <div className="border-t border-line pt-4">
          <p className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider px-2 mb-2">
            {activeCategory.label} Services
          </p>
          <nav className="space-y-1">
            {displayedSubcategories.map((sub) => {
              const isActive = sub === activeSubcategory;
              const count = subcategoryCounts?.[sub];
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => onSubcategoryClick(sub)}
                  className={clsx(
                    "w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 border",
                    isActive
                      ? "bg-primary-tint text-primary border-primary/25"
                      : "border-transparent text-ink-secondary hover:text-primary hover:bg-elevated"
                  )}
                >
                  <span className="truncate">{sub === "All" ? `All ${activeCategory.label}` : sub}</span>
                  {typeof count === "number" && (
                    <span className={clsx("text-[10px] font-bold", isActive ? "text-primary" : "text-ink-secondary")}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
