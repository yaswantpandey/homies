"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { CATEGORIES, SERVICES } from "@/lib/constants";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CartSummary } from "@/components/services/CartSummary";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import type { ServiceCategory } from "@/lib/types";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { clsx } from "clsx";

export default function ServicesMainPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | "all">("all");
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "price_asc" | "price_desc">("popular");
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);

  // Filter & sort services
  const filteredServices = useMemo(() => {
    return SERVICES.filter((service) => {
      if (selectedCategory !== "all" && service.category !== selectedCategory) {
        return false;
      }
      if (onlyDiscounted && !service.discountedPrice) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesName = service.name.toLowerCase().includes(query);
        const matchesCat = service.category.toLowerCase().includes(query);
        const matchesSubcat = service.subcategory.toLowerCase().includes(query);
        const matchesDesc = service.description.toLowerCase().includes(query);
        return matchesName || matchesCat || matchesSubcat || matchesDesc;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "price_asc") {
        return (a.discountedPrice ?? a.basePrice) - (b.discountedPrice ?? b.basePrice);
      }
      if (sortBy === "price_desc") {
        return (b.discountedPrice ?? b.basePrice) - (a.discountedPrice ?? a.basePrice);
      }
      if (sortBy === "rating") {
        return b.rating - a.rating;
      }
      return (b.isMostBooked ? 1 : 0) - (a.isMostBooked ? 1 : 0);
    });
  }, [searchQuery, selectedCategory, sortBy, onlyDiscounted]);

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* ─── High-Contrast Hero Header & Instant Search ───────────────────── */}
      <section className="bg-slate-950 text-white py-10 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full border border-amber-500/40">
                  <LocationOnIcon style={{ fontSize: 14 }} /> Prayagraj, UP
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-500/40">
                  <VerifiedIcon style={{ fontSize: 13 }} /> 100% Verified Pros
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Explore All Home Services
              </h1>
              <p className="text-sm sm:text-base text-gray-300 mt-1 max-w-xl font-medium">
                Upfront transparent prices, 30-day rework guarantee, and 45-min instant dispatch.
              </p>
            </div>

            {/* Instant Search Bar */}
            <div className="w-full md:w-96">
              <div className="relative">
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="service-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fan repair, AC service, deep clean..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 text-white placeholder-gray-400 rounded-xl text-sm border-2 border-slate-700 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 transition-all font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-300 hover:text-white bg-slate-800 rounded-full px-2.5 py-0.5"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── High-Contrast Category Selection Cards ─────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-slate-900">Service Categories</h2>
          <span className="text-xs font-bold text-slate-500">{CATEGORIES.length} categories available</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* All Category Tile */}
          <button
            onClick={() => setSelectedCategory("all")}
            className={clsx(
              "p-3.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between group shadow-sm",
              selectedCategory === "all"
                ? "bg-slate-950 text-white border-slate-950 shadow-md scale-[1.02]"
                : "bg-white border-slate-200 hover:border-slate-400 text-slate-900"
            )}
          >
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-950 font-bold text-xs mb-2 group-hover:scale-110 transition-transform">
              ✨
            </div>
            <div>
              <p className="text-xs font-black leading-tight">All Services</p>
              <p className={clsx("text-[10px] mt-0.5 font-bold", selectedCategory === "all" ? "text-amber-400" : "text-slate-500")}>
                {SERVICES.length} items
              </p>
            </div>
          </button>

          {/* Individual Categories */}
          {CATEGORIES.map((cat) => {
            const count = SERVICES.filter((s) => s.category === cat.id).length;
            const minPrice = Math.min(...SERVICES.filter((s) => s.category === cat.id).map((s) => s.discountedPrice ?? s.basePrice));
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={clsx(
                  "p-3.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between group relative overflow-hidden shadow-sm",
                  isSelected
                    ? "bg-slate-950 text-white border-slate-950 shadow-md scale-[1.02]"
                    : "bg-white border-slate-200 hover:border-slate-400 text-slate-900"
                )}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm mb-2 group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: isSelected ? "#334155" : cat.bgColor, color: isSelected ? "#FFF" : cat.color }}
                >
                  {cat.label[0]}
                </div>
                <div>
                  <p className="text-xs font-black leading-tight">{cat.label}</p>
                  <p className={clsx("text-[10px] mt-0.5 font-bold", isSelected ? "text-amber-400" : "text-slate-500")}>
                    ₹{minPrice}+ · {count} items
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─── Main Content Layout ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-6">
          {/* Main Service List Area */}
          <main className="flex-1 min-w-0">
            {/* High-Contrast Filter & Sort Control Bar */}
            <div className="bg-white border-2 border-slate-200 rounded-2xl px-5 py-3.5 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              {/* Category & Count Info */}
              <div className="flex items-center gap-2.5">
                <FilterListIcon fontSize="small" className="text-indigo-600" />
                <span className="text-sm font-black text-slate-900">
                  {selectedCategory === "all" ? "All Services" : CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                </span>
                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-800 text-xs font-extrabold rounded-full border border-slate-200">
                  {filteredServices.length} options
                </span>
              </div>

              {/* Quick Filter Controls */}
              <div className="flex items-center gap-3">
                {/* Discounted only toggle */}
                <button
                  onClick={() => setOnlyDiscounted(!onlyDiscounted)}
                  className={clsx(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all",
                    onlyDiscounted
                      ? "bg-rose-50 text-rose-700 border-rose-400"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-400"
                  )}
                >
                  <LocalOfferIcon style={{ fontSize: 13 }} />
                  Special Offers
                </button>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-1.5 bg-slate-100 border-2 border-slate-200 rounded-xl px-3 py-1">
                  <SortIcon fontSize="small" className="text-slate-500" />
                  <select
                    id="service-sort-select"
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
            </div>

            {/* Service Cards Grid / List */}
            {filteredServices.length > 0 ? (
              <div className="space-y-4">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
                  🔍
                </div>
                <h3 className="text-base font-black text-slate-900">No matching services found</h3>
                <p className="text-xs font-medium text-slate-500 mt-1 max-w-sm mx-auto">
                  We couldn&apos;t find any service matching &quot;{searchQuery}&quot;. Try resetting filters or search query.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setOnlyDiscounted(false);
                  }}
                  className="mt-4 px-5 py-2.5 bg-slate-950 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all shadow-md"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Category Deep-Dive Teasers */}
            {selectedCategory === "all" && !searchQuery && (
              <div className="mt-12 space-y-6">
                <div className="border-t-2 border-slate-200 pt-8">
                  <h3 className="text-lg font-black text-slate-900 mb-4">Browse Dedicated Category Pages</h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/services/${cat.id}`}
                        className="p-4 bg-white border-2 border-slate-200 rounded-2xl hover:border-indigo-600 hover:shadow-md transition-all group flex items-center justify-between shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base"
                            style={{ backgroundColor: cat.bgColor, color: cat.color }}
                          >
                            {cat.label[0]}
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {cat.label} Page
                            </h4>
                            <p className="text-[11px] text-slate-500 font-medium">{cat.subcategories.slice(0, 2).join(", ")}...</p>
                          </div>
                        </div>
                        <ArrowForwardIcon fontSize="small" className="text-slate-400 group-hover:text-slate-900 transition-colors" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <MembershipTeaser />
                </div>
              </div>
            )}
          </main>

          {/* Sticky Cart Summary Sidebar */}
          <aside className="hidden xl:block w-80 flex-shrink-0 sticky top-28 self-start">
            <CartSummary />
          </aside>
        </div>
      </section>
    </div>
  );
}
