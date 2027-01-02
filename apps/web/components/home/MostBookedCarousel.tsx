"use client";

import React from "react";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useAuthStore, useCartStore } from "@/lib/store";
import type { Service } from "@/lib/types";
import { ServiceRatingBadge } from "@/components/services/ServiceRatingBadge";

export function MostBookedCarousel() {
  const { services } = useLiveCatalog();
  const popular = services.filter((s) => s.isMostBooked).slice(0, 8);
  const { items, addItem, updateQty, wishlistIds, toggleWishlist } = useCartStore();
  const isTechnician = useAuthStore((s) => s.user?.isTechnician === true);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const getQty = (id: string) => items.find((i) => i.service.id === id)?.quantity ?? 0;

  return (
    <section id="popular-services" className="max-w-7xl mx-auto px-3 sm:px-6 py-3 md:py-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="font-display text-sm sm:text-lg font-bold text-ink tracking-tight">
            Popular Services
          </h2>
          <p className="text-[11px] sm:text-xs text-ink-secondary">
            Most booked home care across Prayagraj
          </p>
        </div>
        <Link
          href="/services"
          className="text-xs sm:text-sm font-semibold text-primary hover:underline shrink-0"
        >
          See All →
        </Link>
      </div>

      {/* Horizontal swipeable row on mobile matching Showcase, 4-col grid on desktop */}
      <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory">
        {popular.map((service) => (
          <PopularServiceCard
            key={service.id}
            service={service}
            qty={getQty(service.id)}
            wished={wishlistIds.includes(service.id)}
            isTechnician={mounted && isTechnician}
            onAdd={() => addItem(service)}
            onInc={() => updateQty(service.id, 1)}
            onDec={() => updateQty(service.id, -1)}
            onToggleWish={() => toggleWishlist(service.id)}
          />
        ))}
      </div>
    </section>
  );
}

function PopularServiceCard({
  service,
  qty,
  wished,
  isTechnician,
  onAdd,
  onInc,
  onDec,
  onToggleWish,
}: {
  service: Service;
  qty: number;
  wished: boolean;
  isTechnician: boolean;
  onAdd: () => void;
  onInc: () => void;
  onDec: () => void;
  onToggleWish: () => void;
}) {
  const price = service.discountedPrice ?? service.basePrice;
  const hasDiscount = !!service.discountedPrice && service.discountedPrice < service.basePrice;
  const summaryLine = service.inclusions.slice(0, 2).join(" · ");

  return (
    <div className="w-[200px] sm:w-[228px] md:w-auto shrink-0 snap-start bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-primary/35 transition-all group min-w-0">
      <div>
        {/* 4:3 Image Thumbnail */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-elevated">
          <Link href={`/service/${service.id}`} className="block w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={service.imageUrl}
              alt={service.name}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>
          <button
            type="button"
            onClick={onToggleWish}
            aria-label={wished ? `Remove ${service.name} from saved` : `Save ${service.name}`}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface/90 dark:bg-surface/85 border border-line flex items-center justify-center text-ink-secondary hover:text-status-error shadow-xs transition-colors"
          >
            {wished ? (
              <FavoriteIcon className="text-status-error" style={{ fontSize: 16 }} />
            ) : (
              <FavoriteBorderIcon style={{ fontSize: 16 }} />
            )}
          </button>
        </div>

        {/* Details */}
        <div className="p-3 sm:p-3.5">
          <Link href={`/service/${service.id}`} className="block">
            <h3 className="text-sm font-bold text-ink leading-snug line-clamp-1 group-hover:text-primary transition-colors">
              {service.name}
            </h3>
          </Link>

          <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
            <span className="text-sm font-bold text-ink">₹{price}</span>
            {hasDiscount && (
              <span className="text-[11px] text-ink-secondary line-through">
                ₹{service.basePrice}
              </span>
            )}
            <span className="text-xs text-ink-secondary">
              · approx. {service.duration} min
            </span>
          </div>

          <p className="text-[11px] text-ink-secondary line-clamp-1 mt-1">
            {summaryLine}
          </p>

          <div className="mt-2">
            <ServiceRatingBadge rating={service.rating} reviewCount={service.reviewCount} />
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-0.5">
        {isTechnician ? (
          <Link
            href="/worker"
            className="w-full min-h-[38px] bg-elevated border border-line hover:border-primary/40 text-ink font-semibold text-xs rounded-xl inline-flex items-center justify-center transition-colors"
          >
            Job Portal
          </Link>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={onAdd}
            className="w-full min-h-[38px] bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs rounded-xl transition-colors active:scale-[0.98]"
          >
            Add
          </button>
        ) : (
          <div className="w-full min-h-[38px] bg-primary-cta text-white rounded-xl flex items-center justify-between px-2 font-bold text-xs">
            <button
              type="button"
              onClick={onDec}
              aria-label={`Decrease quantity for ${service.name}`}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <RemoveIcon style={{ fontSize: 15 }} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={onInc}
              aria-label={`Increase quantity for ${service.name}`}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <AddIcon style={{ fontSize: 15 }} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
