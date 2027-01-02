"use client";

import React, { useState } from "react";
import Link from "next/link";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import type { Service } from "@/lib/types";
import { useAuthStore, useCartStore } from "@/lib/store";
import { ServiceRatingBadge } from "@/components/services/ServiceRatingBadge";

interface ServiceCardProps {
  service: Service;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { items, addItem, updateQty, wishlistIds, toggleWishlist } = useCartStore();
  const isTechnician = useAuthStore((s) => s.user?.isTechnician === true);

  const cartItem = items.find((i) => i.service.id === service.id);
  const qty = cartItem?.quantity ?? 0;
  const wished = wishlistIds.includes(service.id);

  const displayPrice = service.discountedPrice ?? service.basePrice;
  const discountPct = service.discountedPrice
    ? Math.round(((service.basePrice - service.discountedPrice) / service.basePrice) * 100)
    : 0;

  return (
    <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5 hover:border-primary/40 hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between gap-3 group min-w-0 overflow-hidden">
      <div className="flex gap-3.5 sm:gap-4 items-start min-w-0">
        {/* Thumbnail */}
        <Link
          href={`/service/${service.id}`}
          className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden bg-elevated border border-line block"
        >
          {service.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={service.imageUrl}
              alt={service.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary">
              {service.name[0]}
            </div>
          )}
          {discountPct > 0 && (
            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-primary-cta text-white text-[10px] font-bold">
              {discountPct}% OFF
            </span>
          )}
        </Link>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <Link href={`/service/${service.id}`} className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-bold text-ink leading-snug group-hover:text-primary transition-colors line-clamp-2 [overflow-wrap:anywhere]">
                {service.name}
              </h3>
            </Link>
            <button
              type="button"
              onClick={() => toggleWishlist(service.id)}
              aria-label={wished ? `Remove ${service.name} from wishlist` : `Save ${service.name} to wishlist`}
              className="w-8 h-8 rounded-full hover:bg-elevated flex items-center justify-center text-ink-secondary hover:text-status-error shrink-0 transition-colors"
            >
              {wished ? (
                <FavoriteIcon className="text-status-error" style={{ fontSize: 17 }} />
              ) : (
                <FavoriteBorderIcon style={{ fontSize: 17 }} />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1">
            <span className="text-sm sm:text-base font-extrabold text-primary">
              ₹{displayPrice.toLocaleString("en-IN")}
            </span>
            {service.discountedPrice && (
              <span className="text-xs text-ink-secondary line-through">
                ₹{service.basePrice.toLocaleString("en-IN")}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-ink-secondary">
              <AccessTimeIcon style={{ fontSize: 13 }} />
              approx. {service.duration}m
            </span>
          </div>

          <div className="mt-1">
            <ServiceRatingBadge rating={service.rating} reviewCount={service.reviewCount} />
          </div>

          <p className="text-xs text-ink-secondary mt-1.5 line-clamp-2 leading-relaxed [overflow-wrap:anywhere]">
            {service.description}
          </p>
        </div>
      </div>

      {/* Expandable Scope Preview */}
      {expanded && (
        <div className="pt-2.5 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <p className="font-bold text-ink mb-1">Includes</p>
            <ul className="space-y-1 text-ink-secondary">
              {service.inclusions.map((inc) => (
                <li key={inc} className="flex items-start gap-1.5">
                  <CheckCircleOutlineIcon className="text-status-success shrink-0 mt-0.5" style={{ fontSize: 14 }} />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>
          {service.exclusions.length > 0 && (
            <div>
              <p className="font-bold text-ink mb-1">Excluded</p>
              <ul className="space-y-1 text-ink-secondary">
                {service.exclusions.map((exc) => (
                  <li key={exc} className="flex items-start gap-1.5">
                    <CancelOutlinedIcon className="text-ink-secondary shrink-0 mt-0.5" style={{ fontSize: 14 }} />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-line/70">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline min-h-[36px]"
        >
          <span>{expanded ? "Hide scope" : "View scope & inclusions"}</span>
          {expanded ? <KeyboardArrowUpIcon style={{ fontSize: 16 }} /> : <KeyboardArrowDownIcon style={{ fontSize: 16 }} />}
        </button>

        {isTechnician ? (
          <Link
            href="/worker"
            className="min-w-[96px] min-h-[38px] px-3.5 py-1.5 bg-elevated border border-line hover:border-primary/40 text-ink font-semibold text-xs rounded-xl inline-flex items-center justify-center transition-colors"
          >
            Job Portal
          </Link>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={() => addItem(service)}
            className="min-w-[96px] min-h-[38px] px-4 py-1.5 bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs rounded-xl transition-colors active:scale-[0.98]"
          >
            Add
          </button>
        ) : (
          <div className="min-w-[104px] min-h-[38px] bg-primary-cta text-white rounded-xl flex items-center justify-between px-1.5 font-bold text-xs">
            <button
              type="button"
              onClick={() => updateQty(service.id, -1)}
              aria-label={`Decrease quantity for ${service.name}`}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
            >
              <RemoveIcon style={{ fontSize: 15 }} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => updateQty(service.id, 1)}
              aria-label={`Increase quantity for ${service.name}`}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
            >
              <AddIcon style={{ fontSize: 15 }} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
