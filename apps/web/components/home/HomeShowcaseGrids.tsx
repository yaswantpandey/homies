"use client";

import React from "react";
import Link from "next/link";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import StarIcon from "@mui/icons-material/Star";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useCartStore } from "@/lib/store";

const SHOWCASE_BLOCKS = [
  {
    title: "AC & Appliance Care",
    subtitle: "Summer-ready jet servicing, gas refill & RO upkeep",
    href: "/services/appliances",
    serviceIds: ["s10", "s20", "s11", "s12"],
  },
  {
    title: "Electrical & Plumbing Fixes",
    subtitle: "Quick leak sealing, fan mounting & inverter care",
    href: "/services/electrical",
    serviceIds: ["s1", "s17", "s5", "s18"],
  },
] as const;

export function HomeShowcaseGrids() {
  const { services } = useLiveCatalog();
  const { recentlyViewedIds } = useCartStore();
  const recentlyViewed = recentlyViewedIds
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 space-y-5 py-2 md:py-4">
      {/* Recently Viewed Rail */}
      {recentlyViewed.length > 0 && (
        <section className="bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm sm:text-base font-bold text-ink">
              Recently Viewed
            </h2>
            <Link href="/services" className="text-xs font-semibold text-primary hover:underline">
              Browse All →
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {recentlyViewed.map((s) => {
              const price = s.discountedPrice ?? s.basePrice;
              return (
                <Link
                  key={s.id}
                  href={`/service/${s.id}`}
                  className="shrink-0 w-40 border border-line rounded-xl overflow-hidden bg-elevated/40 hover:border-primary/40 transition-colors group"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-elevated">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.imageUrl}
                      alt={s.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold text-ink truncate group-hover:text-primary">
                      {s.name}
                    </p>
                    <p className="text-xs font-bold text-primary mt-0.5">
                      ₹{price}{" "}
                      <span className="font-normal text-ink-secondary">· {s.duration}m</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 2-Column Category Spotlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {SHOWCASE_BLOCKS.map((block) => {
          const blockServices = block.serviceIds
            .map((id) => services.find((s) => s.id === id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));

          return (
            <section
              key={block.title}
              className="bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-card min-w-0"
            >
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="min-w-0">
                  <h3 className="font-display text-sm sm:text-base font-bold text-ink truncate">
                    {block.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-ink-secondary truncate">
                    {block.subtitle}
                  </p>
                </div>
                <Link
                  href={block.href}
                  aria-label={`View ${block.title}`}
                  className="w-9 h-9 rounded-full bg-primary-tint text-primary hover:bg-primary-cta hover:text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowForwardIcon style={{ fontSize: 16 }} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {blockServices.map((service) => {
                  const price = service.discountedPrice ?? service.basePrice;
                  return (
                    <Link
                      key={service.id}
                      href={`/service/${service.id}`}
                      className="border border-line rounded-xl overflow-hidden bg-elevated/40 hover:border-primary/40 hover:bg-primary-tint/20 transition-all group flex flex-col"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-elevated">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={service.imageUrl}
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-ink line-clamp-1 group-hover:text-primary">
                          {service.name}
                        </p>
                        <div className="flex items-center justify-between gap-1 mt-1">
                          <span className="text-xs font-bold text-primary">₹{price}</span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-ink-secondary">
                            <StarIcon className="text-accent" style={{ fontSize: 12 }} />
                            {service.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
