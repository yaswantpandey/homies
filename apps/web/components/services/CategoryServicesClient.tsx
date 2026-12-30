"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { clsx } from "clsx";

import { useLiveCatalog } from "@/lib/use-catalog";
import { CategoryRail } from "@/components/services/CategoryRail";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CartSummary } from "@/components/services/CartSummary";
import { useCartStore, useUIStore } from "@/lib/store";
import type { ServiceCategory } from "@/lib/types";

const CATEGORY_ICONS: Record<ServiceCategory, React.ReactNode> = {
  electrical: <ElectricalServicesIcon style={{ fontSize: 16 }} />,
  plumbing: <PlumbingIcon style={{ fontSize: 16 }} />,
  cleaning: <CleaningServicesIcon style={{ fontSize: 16 }} />,
  appliances: <AcUnitIcon style={{ fontSize: 16 }} />,
  carpentry: <HandymanIcon style={{ fontSize: 16 }} />,
  painting: <FormatPaintIcon style={{ fontSize: 16 }} />,
  "pest-control": <BugReportIcon style={{ fontSize: 16 }} />,
};

interface CategoryServicesClientProps {
  category: string;
}

export function CategoryServicesClient({ category }: CategoryServicesClientProps) {
  const { services, categories } = useLiveCatalog();
  const categoryMeta = categories.find((c) => c.id === category) ?? {
    id: category,
    label: category.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()),
    color: "#0F766E",
    bgColor: "#E7F5F2",
    subcategories: [],
  };

  const [activeSubcategory, setActiveSubcategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"popular" | "price_asc" | "price_desc" | "rating">("popular");
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [under500, setUnder500] = useState(false);
  const [expressOnly, setExpressOnly] = useState(false);
  const { openCart } = useUIStore();
  const { items } = useCartStore();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const categoryServices = useMemo(
    () => services.filter((s) => s.category === category),
    [services, category]
  );

  // Only show subcategories that actually contain services so pills never dead-end.
  const { availableSubcategories, subcategoryCounts } = useMemo(() => {
    const counts: Record<string, number> = { All: categoryServices.length };
    const present = new Set<string>();
    for (const svc of categoryServices) {
      present.add(svc.subcategory);
      counts[svc.subcategory] = (counts[svc.subcategory] ?? 0) + 1;
    }
    const ordered = categoryMeta.subcategories.filter((sub) => present.has(sub));
    for (const sub of present) {
      if (!ordered.includes(sub)) ordered.push(sub);
    }
    return {
      availableSubcategories: ["All", ...ordered],
      subcategoryCounts: counts,
    };
  }, [categoryServices, categoryMeta.subcategories]);

  const hasActiveFilters =
    activeSubcategory !== "All" || onlyDeals || under500 || expressOnly;

  const resetFilters = () => {
    setActiveSubcategory("All");
    setOnlyDeals(false);
    setUnder500(false);
    setExpressOnly(false);
  };

  const filteredServices = categoryServices
    .filter((s) => {
      const price = s.discountedPrice ?? s.basePrice;
      if (activeSubcategory !== "All" && s.subcategory !== activeSubcategory) return false;
      if (onlyDeals && !s.discountedPrice) return false;
      if (under500 && price >= 500) return false;
      if (expressOnly && s.duration > 45) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return (a.discountedPrice ?? a.basePrice) - (b.discountedPrice ?? b.basePrice);
      if (sortBy === "price_desc") return (b.discountedPrice ?? b.basePrice) - (a.discountedPrice ?? a.basePrice);
      if (sortBy === "rating") return b.rating - a.rating;
      return (b.isMostBooked ? 1 : 0) - (a.isMostBooked ? 1 : 0);
    });

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Page Header (Teal Banner) */}
      <div className="bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] text-ink border-b border-line py-4 sm:py-6">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] font-semibold text-ink-secondary mb-1">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRightIcon style={{ fontSize: 13 }} />
              <Link href="/services" className="hover:text-primary transition-colors">Services</Link>
              <ChevronRightIcon style={{ fontSize: 13 }} />
              <span className="text-primary font-bold">{categoryMeta.label}</span>
            </nav>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-ink leading-tight">
              {categoryMeta.label} Services
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary font-medium mt-0.5 sm:mt-1">
              {categoryServices.length} verified services available in Prayagraj
            </p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 bg-surface/85 border border-line text-primary text-[11px] sm:text-xs font-bold rounded-full shadow-xs">
            30-Day Rework Warranty · Prayagraj
          </span>
        </div>
      </div>

      {/* Mobile Full-Width Category Switcher Strip */}
      <div className="lg:hidden bg-surface border-b border-line">
        <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto scrollbar-hide">
          {categories.map((cat) => {
            const isActive = cat.id === category;
            return (
              <Link
                key={cat.id}
                href={`/services/${cat.id}`}
                className={clsx(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors",
                  isActive
                    ? "bg-primary-cta text-white border-primary-cta shadow-xs"
                    : "bg-canvas border-line text-ink-secondary hover:border-primary"
                )}
              >
                <span style={{ color: isActive ? "#FFE500" : cat.color }}>
                  {CATEGORY_ICONS[cat.id as ServiceCategory] ?? null}
                </span>
                <span>{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-0 sm:px-6 pt-0 sm:py-6 pb-32 md:pb-8">
        <div className="flex gap-6">
          {/* LEFT — Sticky Category Rail */}
          <aside className="hidden lg:block sticky top-28 self-start">
            <CategoryRail
              activeCategoryId={category}
              activeSubcategory={activeSubcategory}
              onSubcategoryClick={setActiveSubcategory}
              subcategories={availableSubcategories}
              subcategoryCounts={subcategoryCounts}
            />
          </aside>

          {/* MIDDLE — Edge-to-Edge on Mobile, Cards on Desktop */}
          <div className="flex-1 min-w-0">
            {/* Sort & Filter Bar */}
            <div className="mb-0 sm:mb-4 bg-white border-b sm:border border-fk-border rounded-none sm:rounded-xl px-3.5 sm:px-5 py-2.5 sm:py-3 sm:shadow-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-text-primary font-black">
                  <FilterListIcon fontSize="small" className="text-fk-blue" />
                  <span>{filteredServices.length} options available</span>
                </div>
                <div className="flex items-center gap-1.5 bg-fk-canvas border border-fk-border rounded-lg px-2.5 sm:px-3 py-1">
                  <SortIcon fontSize="small" className="text-fk-blue" />
                  <select
                    aria-label="Sort services"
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
              <div className="flex items-center gap-2 pt-2 border-t border-fk-border overflow-x-auto scrollbar-hide">
                <button
                  onClick={() => setOnlyDeals(!onlyDeals)}
                  className={clsx(
                    "px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap transition-all",
                    onlyDeals ? "bg-fk-green text-white border-fk-green" : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  Deal Offers
                </button>
                <button
                  onClick={() => setUnder500(!under500)}
                  className={clsx(
                    "px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap transition-all",
                    under500 ? "bg-fk-blue text-white border-fk-blue" : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  Under ₹500
                </button>
                <button
                  onClick={() => setExpressOnly(!expressOnly)}
                  className={clsx(
                    "px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap transition-all",
                    expressOnly ? "bg-fk-blue text-white border-fk-blue" : "bg-fk-canvas border-fk-border text-text-secondary hover:border-fk-blue"
                  )}
                >
                  Express ≤45m
                </button>
                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="ml-auto px-2 py-1 text-xs font-extrabold text-fk-coral whitespace-nowrap hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Subcategory Pills (Mobile Edge-to-Edge Strip) */}
            <div className="lg:hidden bg-fk-canvas border-b border-fk-border px-3.5 py-2 flex gap-2 overflow-x-auto scrollbar-hide">
              {availableSubcategories.map((sub) => {
                const isActive = activeSubcategory === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setActiveSubcategory(sub)}
                    className={clsx(
                      "px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all border",
                      isActive
                        ? "bg-fk-blue text-white border-fk-blue shadow-xs"
                        : "border-fk-border text-text-secondary bg-white hover:border-fk-blue"
                    )}
                  >
                    {sub === "All" ? `All (${subcategoryCounts.All})` : `${sub} (${subcategoryCounts[sub] ?? 0})`}
                  </button>
                );
              })}
            </div>

            {/* Service List */}
            {filteredServices.length > 0 ? (
              <div className="sm:space-y-3.5">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border-b sm:border border-fk-border rounded-none sm:rounded-xl p-6 sm:p-8 sm:shadow-card">
                <p className="text-text-primary text-sm font-extrabold">No services match these filters.</p>
                <p className="text-text-muted text-xs font-medium mt-1">
                  Try clearing filters or selecting All {categoryMeta.label}.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-4 px-5 py-2 bg-fk-blue hover:bg-fk-blue-dark text-white text-xs font-black rounded-lg transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {/* RIGHT — Sticky Cart Summary (Desktop) */}
          <aside className="hidden xl:block w-80 flex-shrink-0 sticky top-28 self-start">
            <CartSummary />
          </aside>
        </div>
      </div>

      {/* Tablet Floating Cart Trigger (Mobile uses MobileCartBar) */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 hidden md:block xl:hidden">
          <button
            type="button"
            onClick={openCart}
            className="flex items-center gap-2 px-5 py-3 bg-primary-cta hover:bg-primary-deep text-white rounded-full shadow-2xl font-bold text-sm transition-all active:scale-95"
          >
            <ShoppingCartIcon style={{ fontSize: 17 }} />
            <span>View Cart ({cartCount}) &amp; Schedule</span>
          </button>
        </div>
      )}
    </div>
  );
}
