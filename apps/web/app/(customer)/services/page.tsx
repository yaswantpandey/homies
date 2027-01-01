"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useWindowedList } from "@/lib/use-windowed-list";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CategoryThumbnail } from "@/components/services/CategoryThumbnail";
import { CartSummary } from "@/components/services/CartSummary";
import { ServiceDirectorySection } from "@/components/services/ServiceDirectorySection";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import type { ServiceCategory } from "@/lib/types";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { clsx } from "clsx";
import { useUIStore } from "@/lib/store";

export default function ServicesMainPage() {
  const { searchQuery, setSearchQuery } = useUIStore();
  const { services, categories } = useLiveCatalog();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | string>("all");
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "price_asc" | "price_desc">("popular");
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [priceRange, setPriceRange] = useState<"all" | "under500" | "mid" | "above1500">("all");
  const [minRating, setMinRating] = useState(false);
  const [expressOnly, setExpressOnly] = useState(false);

  // Filter & sort services
  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const price = service.discountedPrice ?? service.basePrice;
      if (selectedCategory !== "all" && service.category !== selectedCategory) return false;
      if (onlyDiscounted && !service.discountedPrice) return false;
      if (priceRange === "under500" && price >= 500) return false;
      if (priceRange === "mid" && (price < 500 || price > 1500)) return false;
      if (priceRange === "above1500" && price <= 1500) return false;
      if (minRating && service.rating < 4.85) return false;
      if (expressOnly && service.duration > 45) return false;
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
  }, [services, searchQuery, selectedCategory, sortBy, onlyDiscounted, priceRange, minRating, expressOnly]);

  const {
    containerRef: listRef,
    visibleItems: windowedServices,
    topPaddingPx,
    bottomPaddingPx,
  } = useWindowedList(filteredServices, { itemHeight: 168, columns: 1, overscanRows: 4, threshold: 24 });

  return (
    <div className="min-h-screen bg-fk-canvas overflow-x-clip">
      
      {/* ─── Teal Subheader & Search ───────────────────── */}
      <section className="bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] text-ink py-8 px-4 sm:px-6 border-b border-line">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface/85 border border-line text-primary text-xs font-bold rounded-full shadow-xs">
                  <LocationOnIcon style={{ fontSize: 14 }} /> Prayagraj, UP
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface/75 text-ink text-xs font-semibold rounded-full border border-line">
                  <VerifiedIcon style={{ fontSize: 13 }} className="text-[#F4B544]" /> Verified Pros
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                Explore All Home Services
              </h1>
              <p className="text-sm text-ink-secondary mt-1 max-w-xl">
                Upfront transparent prices, 30-day rework guarantee, and local Prayagraj specialists.
              </p>
            </div>

            {/* Instant Search Bar */}
            <div className="w-full md:w-96">
              <div className="relative">
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" />
                <input
                  id="service-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fan repair, AC service, deep clean..."
                  className="w-full pl-10 pr-16 py-3 bg-surface text-ink placeholder:text-ink-secondary rounded-xl text-sm border border-line focus:outline-none focus:border-primary shadow-card font-medium"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-primary hover:underline bg-primary-tint rounded-lg px-2.5 py-1"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Category Strip ─────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
        <div className="bg-surface border border-line rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-ink">Service Categories</h2>
            <span className="text-xs font-semibold text-ink-secondary">{categories.length} categories available</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
            {/* All Category Tile */}
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={clsx(
                "rounded-xl text-left border transition-all flex flex-col justify-between group relative overflow-hidden",
                selectedCategory === "all"
                  ? "bg-primary-cta text-white border-primary-cta shadow-card ring-2 ring-primary/35"
                  : "bg-surface border-line hover:border-primary text-ink"
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-elevated">
                <CategoryThumbnail
                  categoryId="all"
                  alt="All Homies home services"
                  fallbackLabel="A"
                  services={services}
                  className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 motion-reduce:transform-none transition-transform duration-300"
                />
                {selectedCategory === "all" && (
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/65 text-[#F4B544] text-[9px] font-bold uppercase tracking-wide">
                    Active
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="text-xs font-bold leading-tight truncate">All Services</p>
                <p
                  className={clsx(
                    "text-[10px] mt-0.5 font-semibold truncate",
                    selectedCategory === "all" ? "text-white/90" : "text-ink-secondary"
                  )}
                >
                  {services.length} items
                </p>
              </div>
            </button>

            {/* Individual Categories */}
            {categories.map((cat) => {
              const catServices = services.filter((s) => s.category === cat.id);
              const count = catServices.length;
              const minPrice =
                count > 0
                  ? Math.min(...catServices.map((s) => s.discountedPrice ?? s.basePrice))
                  : 0;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={isSelected}
                  className={clsx(
                    "rounded-xl text-left border transition-all flex flex-col justify-between group relative overflow-hidden",
                    isSelected
                      ? "bg-primary-cta text-white border-primary-cta shadow-card ring-2 ring-primary/35"
                      : "bg-surface border-line hover:border-primary text-ink"
                  )}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-elevated">
                    <CategoryThumbnail
                      categoryId={cat.id}
                      alt={`${cat.label} home services`}
                      fallbackLabel={cat.label[0]}
                      services={services}
                      className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 motion-reduce:transform-none transition-transform duration-300"
                    />
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/65 text-[#F4B544] text-[9px] font-bold uppercase tracking-wide">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold leading-tight truncate">{cat.label}</p>
                    <p
                      className={clsx(
                        "text-[10px] mt-0.5 font-semibold truncate",
                        isSelected ? "text-white/90" : "text-primary"
                      )}
                    >
                      ₹{minPrice}+ · {count} items
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Main Content Layout ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-0 sm:px-6 pt-0 sm:py-4 pb-32 md:pb-8 overflow-x-clip">
        <div className="flex gap-6 min-w-0">
          {/* Main Service List Area */}
          <div className="flex-1 min-w-0">
            {/* Filter & Sort Control Bar */}
            <div className="bg-white border-b sm:border border-fk-border rounded-none sm:rounded-xl px-3.5 sm:px-5 py-3 mb-0 sm:mb-4 space-y-3 sm:shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Category & Count Info */}
                <div className="flex items-center gap-2.5">
                  <FilterListIcon fontSize="small" className="text-fk-blue" />
                  <span className="text-sm font-black text-text-primary">
                    {selectedCategory === "all" ? "All Services" : categories.find((c) => c.id === selectedCategory)?.label}
                  </span>
                  <span className="px-2.5 py-0.5 bg-fk-blue-light text-fk-blue text-xs font-extrabold rounded-md">
                    {filteredServices.length} options
                  </span>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-1.5 bg-fk-canvas border border-fk-border rounded-lg px-3 py-1">
                  <SortIcon fontSize="small" className="text-fk-blue" />
                  <select
                    id="service-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="text-xs font-extrabold text-text-primary bg-transparent outline-none cursor-pointer py-0.5"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Flipkart Faceted Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-fk-border">
                <button
                  onClick={() => setOnlyDiscounted(!onlyDiscounted)}
                  className={clsx(
                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-all",
                    onlyDiscounted
                      ? "bg-fk-green text-white border-fk-green"
                      : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  <LocalOfferIcon style={{ fontSize: 12 }} /> Deal Offers
                </button>
                {([
                  { id: "under500", label: "Under ₹500" },
                  { id: "mid", label: "₹500 – ₹1,500" },
                  { id: "above1500", label: "₹1,500+" },
                ] as const).map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setPriceRange(priceRange === tier.id ? "all" : tier.id)}
                    className={clsx(
                      "px-2.5 py-1 rounded-full text-xs font-bold border transition-all",
                      priceRange === tier.id
                        ? "bg-fk-blue text-white border-fk-blue"
                        : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                    )}
                  >
                    {tier.label}
                  </button>
                ))}
                <button
                  onClick={() => setMinRating(!minRating)}
                  className={clsx(
                    "px-2.5 py-1 rounded-full text-xs font-bold border transition-all",
                    minRating
                      ? "bg-fk-blue text-white border-fk-blue"
                      : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  4.85★ &amp; above
                </button>
                <button
                  onClick={() => setExpressOnly(!expressOnly)}
                  className={clsx(
                    "px-2.5 py-1 rounded-full text-xs font-bold border transition-all",
                    expressOnly
                      ? "bg-fk-blue text-white border-fk-blue"
                      : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  Express ≤45m
                </button>
                {(onlyDiscounted || priceRange !== "all" || minRating || expressOnly) && (
                  <button
                    onClick={() => { setOnlyDiscounted(false); setPriceRange("all"); setMinRating(false); setExpressOnly(false); }}
                    className="ml-auto text-xs font-extrabold text-fk-coral hover:underline"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* Service Cards Grid / List */}
            {filteredServices.length > 0 ? (
              <div
                ref={listRef}
                className="px-3 sm:px-0 pt-3 sm:pt-0 space-y-3 sm:space-y-3.5"
                style={{ paddingTop: topPaddingPx ? `${topPaddingPx}px` : undefined, paddingBottom: bottomPaddingPx ? `${bottomPaddingPx}px` : undefined }}
              >
                {windowedServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <div className="bg-white border-b sm:border border-fk-border rounded-none sm:rounded-xl p-8 sm:p-12 text-center sm:shadow-card">
                <div className="w-14 h-14 bg-fk-blue-light text-fk-blue rounded-full flex items-center justify-center mx-auto mb-3">
                  <SearchOffIcon fontSize="large" />
                </div>
                <h3 className="text-base font-black text-text-primary">No matching services found</h3>
                <p className="text-xs font-medium text-text-muted mt-1 max-w-sm mx-auto">
                  We couldn&apos;t find any service matching &quot;{searchQuery}&quot;. Try resetting filters or search query.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setOnlyDiscounted(false);
                  }}
                  className="mt-4 px-5 py-2.5 bg-fk-blue text-white rounded-lg text-xs font-black hover:bg-fk-blue-dark transition-all shadow-sm"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Category Deep-Dive Teasers */}
            {selectedCategory === "all" && !searchQuery && (
              <div className="mt-8 sm:mt-10 space-y-6 px-3 sm:px-0">
                <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-card">
                  <h3 className="text-base font-black text-ink mb-4">Browse Dedicated Category Pages</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/services/${cat.id}`}
                        className="min-w-0 p-3.5 bg-elevated/40 border border-line rounded-xl hover:border-primary hover:bg-surface hover:shadow-card transition-all group flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-16 h-11 rounded-xl overflow-hidden shrink-0 border border-line bg-elevated">
                            <CategoryThumbnail
                              categoryId={cat.id}
                              alt={`${cat.label} category`}
                              fallbackLabel={cat.label[0]}
                              services={services}
                              className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 motion-reduce:transform-none transition-transform duration-300"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-ink group-hover:text-primary transition-colors truncate">
                              {cat.label} Page
                            </h4>
                            <p className="text-[11px] text-ink-secondary font-medium truncate">
                              {cat.subcategories.slice(0, 2).join(", ")}...
                            </p>
                          </div>
                        </div>
                        <ArrowForwardIcon fontSize="small" className="text-ink-secondary group-hover:text-primary transition-colors shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <MembershipTeaser />
                </div>
              </div>
            )}
          </div>

          {/* Sticky Cart Summary Sidebar */}
          <aside className="hidden xl:block w-80 flex-shrink-0 sticky top-28 self-start">
            <CartSummary />
          </aside>
        </div>
      </section>

      <ServiceDirectorySection />
    </div>
  );
}
