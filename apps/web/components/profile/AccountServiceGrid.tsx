"use client";

import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import HandymanOutlinedIcon from "@mui/icons-material/HandymanOutlined";
import { ServiceRatingBadge } from "@/components/services/ServiceRatingBadge";
import { clsx } from "clsx";
import type { Service } from "@/lib/types";
import { useAuthStore, useCartStore } from "@/lib/store";

interface AccountServiceGridProps {
  services: Service[];
  emptyMessage: string;
  onRemove?: (serviceId: string) => void;
  removeLabel?: string;
  columns?: 1 | 2;
}

export function AccountServiceGrid({
  services,
  emptyMessage,
  onRemove,
  removeLabel = "Remove",
  columns = 2,
}: AccountServiceGridProps) {
  const { items, addItem, updateQty } = useCartStore();
  const isTechnician = useAuthStore((s) => s.user?.isTechnician === true);

  if (services.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-elevated/60 px-4 py-6 text-center text-xs text-ink-secondary">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "grid gap-3",
        columns === 1
          ? "grid-cols-1"
          : "grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
      )}
    >
      {services.map((s) => {
        const inCart = items.find((i) => i.service.id === s.id);
        const qty = inCart?.quantity ?? 0;
        const price = s.discountedPrice ?? s.basePrice;
        const hasDiscount = !!s.discountedPrice && s.discountedPrice < s.basePrice;
        const discountPct = hasDiscount
          ? Math.round(((s.basePrice - s.discountedPrice!) / s.basePrice) * 100)
          : 0;

        return (
          <div
            key={s.id}
            className="bg-surface border border-line rounded-2xl p-3 flex items-start gap-3 shadow-card hover:shadow-card-hover hover:border-primary/35 transition-all group min-w-0"
          >
            <Link
              href={`/service/${s.id}`}
              className="w-20 h-20 rounded-xl bg-elevated border border-line overflow-hidden shrink-0 relative flex items-center justify-center"
            >
              {s.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={s.imageUrl}
                  alt={s.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <HandymanOutlinedIcon className="text-primary" style={{ fontSize: 24 }} />
              )}
              {discountPct > 0 && (
                <span className="absolute top-1 left-1 rounded-md bg-primary text-white text-[9px] font-bold px-1.5 py-0.5 leading-none shadow-xs">
                  {discountPct}% OFF
                </span>
              )}
            </Link>

            <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
              <div className="flex items-start justify-between gap-2 min-w-0">
                <Link href={`/service/${s.id}`} className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-ink line-clamp-1 group-hover:text-primary transition-colors">
                    {s.name}
                  </h4>
                </Link>
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(s.id)}
                    aria-label={`${removeLabel} ${s.name}`}
                    title={removeLabel}
                    className="w-7 h-7 -mt-0.5 -mr-1 rounded-lg shrink-0 flex items-center justify-center text-ink-secondary hover:text-accent-red hover:bg-accent-red-light transition-colors"
                  >
                    <DeleteOutlineIcon style={{ fontSize: 16 }} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-ink-secondary min-w-0">
                <ServiceRatingBadge rating={s.rating} reviewCount={s.reviewCount} compact />
                <span>·</span>
                <span className="truncate">{s.duration} min</span>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-sm font-bold text-ink">₹{price}</span>
                  {hasDiscount && (
                    <span className="text-[11px] text-ink-secondary line-through">
                      ₹{s.basePrice}
                    </span>
                  )}
                </div>

                {isTechnician ? (
                  <Link
                    href="/worker"
                    className="min-h-[32px] px-3 rounded-xl bg-elevated border border-line hover:border-primary/40 text-ink text-xs font-semibold inline-flex items-center justify-center shrink-0"
                  >
                    Job Portal
                  </Link>
                ) : qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => addItem(s)}
                    className="min-h-[32px] px-3.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors active:scale-[0.98] shrink-0"
                  >
                    Add
                  </button>
                ) : (
                  <div className="min-h-[32px] rounded-xl bg-primary-cta text-white flex items-center gap-1 px-1 text-xs font-bold shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(s.id, -1)}
                      aria-label={`Decrease quantity for ${s.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors"
                    >
                      <RemoveIcon style={{ fontSize: 14 }} />
                    </button>
                    <span className="min-w-[16px] text-center">{qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(s.id, 1)}
                      aria-label={`Increase quantity for ${s.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors"
                    >
                      <AddIcon style={{ fontSize: 14 }} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
