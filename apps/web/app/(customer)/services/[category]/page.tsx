"use client";

import React, { useState } from "react";
import { notFound } from "next/navigation";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { CategoryRail } from "@/components/services/CategoryRail";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CartSummary } from "@/components/services/CartSummary";
import type { ServiceCategory } from "@/lib/types";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import { clsx } from "clsx";

interface Props {
  params: { category: string };
}

export default function ServiceDetailPage({ params }: Props) {
  const category = params.category as ServiceCategory;
  const categoryMeta = CATEGORIES.find((c) => c.id === category);
  if (!categoryMeta) notFound();

  const [activeSubcategory, setActiveSubcategory] = useState(categoryMeta.subcategories[0]);
  const [sortBy, setSortBy] = useState<"popular" | "price_asc" | "price_desc" | "rating">("popular");
  const [showMobileCart, setShowMobileCart] = useState(false);

  const filteredServices = SERVICES
    .filter((s) => s.category === category && (activeSubcategory === "All" || s.subcategory === activeSubcategory || activeSubcategory === categoryMeta.subcategories[0]))
    .sort((a, b) => {
      if (sortBy === "price_asc") return (a.discountedPrice ?? a.basePrice) - (b.discountedPrice ?? b.basePrice);
      if (sortBy === "price_desc") return (b.discountedPrice ?? b.basePrice) - (a.discountedPrice ?? a.basePrice);
      if (sortBy === "rating") return b.rating - a.rating;
      return (b.isMostBooked ? 1 : 0) - (a.isMostBooked ? 1 : 0);
    });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <div className="bg-slate-950 text-white border-b border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="text-2xl sm:text-3xl font-black text-white">{categoryMeta.label} Services</h1>
          <p className="text-sm text-gray-300 font-medium mt-1">
            {SERVICES.filter((s) => s.category === category).length} verified services available in Prayagraj
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* 3-Column Layout */}
        <div className="flex gap-6">
          {/* LEFT — Sticky Category Rail */}
          <aside className="hidden lg:block sticky top-28 self-start">
            <CategoryRail
              activeCategoryId={category}
              activeSubcategory={activeSubcategory}
              onSubcategoryClick={setActiveSubcategory}
            />
          </aside>

          {/* MIDDLE — Service Cards */}
          <main className="flex-1 min-w-0">
            {/* Sort Bar */}
            <div className="flex items-center justify-between mb-4 bg-white border-2 border-slate-200 rounded-2xl px-5 py-3.5 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-slate-900 font-black">
                <FilterListIcon fontSize="small" className="text-indigo-600" />
                <span>{filteredServices.length} options available</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1">
                <SortIcon fontSize="small" className="text-slate-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="text-xs font-extrabold text-slate-900 bg-transparent outline-none cursor-pointer py-0.5"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Subcategory Pills (Mobile) */}
            <div className="lg:hidden flex gap-2 mb-4 overflow-x-auto scrollbar-hide pb-1">
              {categoryMeta.subcategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setActiveSubcategory(sub)}
                  className={clsx(
                    "px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2",
                    activeSubcategory === sub
                      ? "bg-slate-950 text-white border-slate-950 shadow-md"
                      : "border-slate-200 text-slate-700 bg-white hover:border-slate-400"
                  )}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Service List */}
            <div className="space-y-4">
              {filteredServices.length > 0 ? (
                filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))
              ) : (
                <div className="text-center py-20 bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-sm">
                  <p className="text-slate-500 text-sm font-bold">No services found in this subcategory.</p>
                </div>
              )}
            </div>
          </main>

          {/* RIGHT — Sticky Cart Summary */}
          <aside className="hidden xl:block w-80 flex-shrink-0 sticky top-28 self-start">
            <CartSummary />
          </aside>
        </div>
      </div>

      {/* Mobile Floating Cart Button */}
      <div className="xl:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-20">
        <button
          onClick={() => setShowMobileCart(true)}
          className="flex items-center gap-2 px-6 py-3 bg-slate-950 text-white rounded-full shadow-2xl font-black text-sm hover:bg-slate-800 transition-all active:scale-95 border-2 border-slate-700"
        >
          View Cart & Schedule
        </button>
      </div>
    </div>
  );
}
