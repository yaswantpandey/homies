"use client";

import React from "react";
import Link from "next/link";
import ElectricalServicesOutlinedIcon from "@mui/icons-material/ElectricalServicesOutlined";
import PlumbingOutlinedIcon from "@mui/icons-material/PlumbingOutlined";
import CleaningServicesOutlinedIcon from "@mui/icons-material/CleaningServicesOutlined";
import AcUnitOutlinedIcon from "@mui/icons-material/AcUnitOutlined";
import HandymanOutlinedIcon from "@mui/icons-material/HandymanOutlined";
import FormatPaintOutlinedIcon from "@mui/icons-material/FormatPaintOutlined";
import PestControlOutlinedIcon from "@mui/icons-material/PestControlOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import { useLiveCatalog } from "@/lib/use-catalog";

const ICON_MAP: Record<string, React.ReactNode> = {
  electrical:     <ElectricalServicesOutlinedIcon style={{ fontSize: 22 }} />,
  plumbing:       <PlumbingOutlinedIcon style={{ fontSize: 22 }} />,
  cleaning:       <CleaningServicesOutlinedIcon style={{ fontSize: 22 }} />,
  appliances:     <AcUnitOutlinedIcon style={{ fontSize: 22 }} />,
  carpentry:      <HandymanOutlinedIcon style={{ fontSize: 22 }} />,
  painting:       <FormatPaintOutlinedIcon style={{ fontSize: 22 }} />,
  "pest-control": <PestControlOutlinedIcon style={{ fontSize: 22 }} />,
};

export function CategoryGrid() {
  const { categories } = useLiveCatalog();

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-3 md:py-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-sm sm:text-lg font-bold text-ink tracking-tight">
          Quick Categories
        </h2>
        <Link
          href="/services"
          className="text-xs sm:text-sm font-semibold text-primary hover:underline"
        >
          All Services →
        </Link>
      </div>

      {/* 2 rows x 4 columns on Mobile and Desktop matching Showcase */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/services/${cat.id}`}
            className="group bg-surface hover:bg-primary-tint/50 border border-line hover:border-primary/40 rounded-xl sm:rounded-2xl px-1.5 py-2.5 sm:p-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2.5 shadow-card transition-all min-w-0 min-h-[82px] sm:min-h-[104px]"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-primary-tint text-primary flex items-center justify-center transition-transform group-hover:scale-105 shrink-0">
              {ICON_MAP[cat.id] ?? <GridViewOutlinedIcon style={{ fontSize: 22 }} />}
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-ink leading-tight line-clamp-2">
              {cat.label}
            </span>
          </Link>
        ))}

        {/* 8th Tile: View All */}
        <Link
          href="/services"
          className="group bg-surface hover:bg-primary-tint/50 border border-line hover:border-primary/40 rounded-xl sm:rounded-2xl px-1.5 py-2.5 sm:p-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2.5 shadow-card transition-all min-w-0 min-h-[82px] sm:min-h-[104px]"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-elevated text-primary flex items-center justify-center transition-transform group-hover:scale-105 shrink-0">
            <GridViewOutlinedIcon style={{ fontSize: 22 }} />
          </div>
          <span className="text-[11px] sm:text-xs font-semibold text-ink leading-tight">
            View All
          </span>
        </Link>
      </div>
    </section>
  );
}
