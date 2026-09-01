"use client";

import React, { useRef } from "react";
import Link from "next/link";
import StarIcon from "@mui/icons-material/Star";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";

import { SERVICES } from "@/lib/constants";
import { useCartStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";

const mostBooked = SERVICES.filter((s) => s.isMostBooked);

export function MostBookedCarousel() {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { items, addItem, updateQty } = useCartStore();

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary">Most Booked Services</h2>
            <p className="text-text-secondary text-sm mt-1">Trusted by millions — top picks in your city</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="p-2 rounded-xl border border-brand-border hover:border-brand-black hover:bg-gray-50 transition-all"
            >
              <ChevronLeftIcon />
            </button>
            <button
              onClick={() => scroll("right")}
              className="p-2 rounded-xl border border-brand-border hover:border-brand-black hover:bg-gray-50 transition-all"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mb-4"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {mostBooked.map((service) => {
            const cartItem = mounted ? items.find((i) => i.service.id === service.id) : undefined;
            const qty = cartItem?.quantity ?? 0;
            const discount = service.discountedPrice
              ? Math.round(((service.basePrice - service.discountedPrice) / service.basePrice) * 100)
              : 0;

            return (
              <div
                key={service.id}
                className="flex-shrink-0 w-72 bg-white border border-brand-border rounded-2xl overflow-hidden hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-250 group"
                style={{ scrollSnapAlign: "start" }}
              >
                {/* Image Area */}
                <div className="relative h-40 bg-slate-900 overflow-hidden">
                  {service.imageUrl ? (
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                      <span className="text-7xl font-black text-gray-400">
                        {service.category[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  {discount > 0 && (
                    <div className="absolute top-3 left-3 z-10">
                      <Badge variant="danger" size="sm">
                        <LocalOfferIcon style={{ fontSize: 11 }} /> {discount}% OFF
                      </Badge>
                    </div>
                  )}
                  <div className="absolute top-3 right-3 z-10">
                    <Badge variant="success" size="sm" dot>Most Booked</Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <Link href={`/services/${service.category}`}>
                    <h3 className="font-bold text-text-primary text-sm leading-tight mb-2 group-hover:text-accent-indigo transition-colors line-clamp-2">
                      {service.name}
                    </h3>
                  </Link>

                  {/* Rating + Duration */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-1">
                      <StarIcon className="text-accent-amber" style={{ fontSize: 14 }} />
                      <span className="text-xs font-bold text-text-primary">{service.rating}</span>
                      <span className="text-xs text-text-muted">({(service.reviewCount / 1000).toFixed(1)}K)</span>
                    </div>
                    <div className="flex items-center gap-1 text-text-muted">
                      <AccessTimeIcon style={{ fontSize: 12 }} />
                      <span className="text-xs">{service.duration} min</span>
                    </div>
                  </div>

                  {/* Price + Add to Cart */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-text-primary">
                          ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")}
                        </span>
                        {service.discountedPrice && (
                          <span className="text-xs text-text-muted line-through">
                            ₹{service.basePrice.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-text-muted">onwards</p>
                    </div>

                    {/* Add/Counter Button */}
                    {qty === 0 ? (
                      <button
                        onClick={() => addItem(service)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-accent-indigo-light text-accent-indigo border border-accent-indigo/30 rounded-xl text-xs font-bold hover:bg-accent-indigo hover:text-white transition-all"
                      >
                        <AddShoppingCartIcon style={{ fontSize: 14 }} />
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-0 border border-accent-indigo rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQty(service.id, -1)}
                          className="px-2.5 py-2 text-accent-indigo hover:bg-accent-indigo-light transition-colors text-sm font-bold"
                        >
                          −
                        </button>
                        <span className="px-2.5 py-2 text-sm font-bold text-text-primary bg-white min-w-[28px] text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateQty(service.id, 1)}
                          className="px-2.5 py-2 text-accent-indigo hover:bg-accent-indigo-light transition-colors text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
