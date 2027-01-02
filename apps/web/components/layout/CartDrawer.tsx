"use client";

import React from "react";
import Link from "next/link";
import { useCartStore, useUIStore, useAuthStore } from "@/lib/store";
import { useLiveCatalog } from "@/lib/use-catalog";
import { getMembershipDiscountPercent } from "@/lib/pricing-helpers";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";

import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import StarIcon from "@mui/icons-material/Star";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import BuildIcon from "@mui/icons-material/Build";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import LocationOnIcon from "@mui/icons-material/LocationOn";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const {
    items,
    savedForLater,
    updateQty,
    removeItem,
    saveForLater,
    moveToCart,
    removeSaved,
    subtotal,
    mrpTotal,
    discountedTotal,
    pincode,
    locality,
  } = useCartStore();
  const { user } = useAuthStore();
  const { membershipPlans } = useLiveCatalog();

  const tier = user?.membership ?? "FREE";
  const mrp = mrpTotal();
  const sub = subtotal();
  const dealSavings = mrp - sub;
  const discountPct = getMembershipDiscountPercent(tier, membershipPlans);
  const total = discountedTotal(tier, membershipPlans);
  const membershipSavings = sub - total;
  const totalSavings = mrp - total;
  const totalCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Drawer
      isOpen={isCartOpen}
      onClose={closeCart}
      side="right"
      title="Your Cart"
      width="w-full sm:w-[420px]"
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            {/* Price Details */}
            <div className="space-y-1.5 text-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                Price Details
              </p>
              <div className="flex justify-between text-ink-secondary text-xs">
                <span>
                  Price ({totalCount} {totalCount === 1 ? "service" : "services"})
                </span>
                <span className="font-semibold text-ink">₹{mrp.toLocaleString("en-IN")}</span>
              </div>
              {dealSavings > 0 && (
                <div className="flex justify-between text-status-success text-xs font-bold">
                  <span>Service Deal Discount</span>
                  <span>−₹{dealSavings.toLocaleString("en-IN")}</span>
                </div>
              )}
              {membershipSavings > 0 && (
                <div className="flex justify-between text-status-success text-xs font-bold">
                  <span className="flex items-center gap-1">
                    <LocalOfferIcon fontSize="inherit" /> {discountPct}% Membership Discount
                  </span>
                  <span>−₹{membershipSavings.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-secondary text-xs">
                <span>Visit &amp; Inspection Fee</span>
                <span className="font-bold text-primary">FREE</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-ink border-t border-line pt-2">
                <span>Total Payable</span>
                <span className="text-primary">₹{total.toLocaleString("en-IN")}</span>
              </div>
              {totalSavings > 0 && (
                <p className="text-xs font-semibold text-primary bg-primary-tint px-3 py-1.5 rounded-xl">
                  You save ₹{totalSavings.toLocaleString("en-IN")} on this booking
                </p>
              )}
            </div>

            {user?.isTechnician ? (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-status-warning bg-accent-amber-light border border-[#F4B544]/35 px-3 py-2 rounded-xl">
                  Technician Partner accounts can only accept jobs — use a separate customer account to book.
                </p>
                <Button href="/worker" onClick={closeCart} fullWidth size="lg" variant="primary">
                  Open Technician Job Portal
                </Button>
              </div>
            ) : (
              <Button href="/booking" onClick={closeCart} fullWidth size="lg" variant="primary">
                Proceed to Slot · ₹{total.toLocaleString("en-IN")}
              </Button>
            )}
            <p className="text-xs text-ink-secondary text-center flex items-center justify-center gap-1">
              <VerifiedIcon fontSize="inherit" className="text-primary" />
              Verified local specialists · 30-day warranty
            </p>
          </div>
        ) : null
      }
    >
      <div className="divide-y divide-line">
        {/* Serviceable Pincode Strip */}
        <div className="px-5 py-2.5 bg-primary-tint/70 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-bold text-ink">
            <LocationOnIcon style={{ fontSize: 15 }} className="text-primary" />
            Service at {locality} ({pincode})
          </span>
          <span className="font-bold text-primary">Verified Zone</span>
        </div>

        {items.length === 0 ? (
          /* ── Empty State ── */
          <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
            <div className="w-20 h-20 bg-elevated rounded-full flex items-center justify-center mb-4">
              <ShoppingCartIcon className="text-ink-secondary" style={{ fontSize: 36 }} />
            </div>
            <h3 className="text-lg font-bold text-ink mb-1">Your cart is empty</h3>
            <p className="text-sm text-ink-secondary mb-6">
              Add services to get started. We&apos;ll send a verified technician to your doorstep.
            </p>
            <Button variant="primary" size="sm" href="/services" onClick={closeCart}>
              Browse Services
            </Button>
          </div>
        ) : (
          /* ── Cart Items ── */
          <>
            {items.map(({ service, quantity }) => (
              <div key={service.id} className="p-4 sm:p-5 flex gap-3.5 bg-surface">
                <Link
                  href={`/service/${service.id}`}
                  onClick={closeCart}
                  className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center bg-primary-tint text-primary border border-primary/20"
                >
                  <BuildIcon fontSize="small" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link href={`/service/${service.id}`} onClick={closeCart} className="hover:text-primary">
                    <p className="text-sm font-bold text-ink leading-tight line-clamp-2">
                      {service.name}
                    </p>
                  </Link>
                  <div className="flex items-center gap-1.5 mt-0.5 mb-2">
                    <StarIcon className="text-[#F4B544]" style={{ fontSize: 13 }} />
                    <span className="text-xs text-ink-secondary font-medium">{service.rating}</span>
                    <span className="text-ink-secondary text-xs">·</span>
                    <AccessTimeIcon className="text-ink-secondary" style={{ fontSize: 12 }} />
                    <span className="text-xs text-ink-secondary">{service.duration} min</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-primary">
                        ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")}
                      </span>
                      {service.discountedPrice && (
                        <span className="text-xs text-ink-secondary line-through">
                          ₹{service.basePrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0 bg-primary-cta text-white rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQty(service.id, -1)}
                        aria-label={`Decrease quantity for ${service.name}`}
                        className="px-2.5 py-1.5 hover:bg-white/15 transition-colors"
                      >
                        <RemoveIcon style={{ fontSize: 15 }} />
                      </button>
                      <span className="px-2.5 py-1 text-xs font-bold min-w-[26px] text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(service.id, 1)}
                        aria-label={`Increase quantity for ${service.name}`}
                        className="px-2.5 py-1.5 hover:bg-white/15 transition-colors"
                      >
                        <AddIcon style={{ fontSize: 15 }} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-line text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => saveForLater(service.id)}
                      className="text-primary hover:underline flex items-center gap-1"
                    >
                      <BookmarkBorderIcon style={{ fontSize: 13 }} />
                      Save for later
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(service.id)}
                      className="text-ink-secondary hover:text-accent-red flex items-center gap-1"
                    >
                      <DeleteOutlineIcon style={{ fontSize: 13 }} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Membership Upsell */}
            {tier === "FREE" && (
              <div className="m-4 p-3.5 bg-primary-tint/70 border border-primary/20 rounded-2xl">
                <div className="flex items-start gap-2.5">
                  <LocalOfferIcon className="text-primary mt-0.5 flex-shrink-0" fontSize="small" />
                  <div>
                    <p className="text-xs font-bold text-ink">Save extra with Smart Care</p>
                    <p className="text-[11px] text-ink-secondary mt-0.5">
                      Get 10% off labor on every booking for ₹999/year.
                    </p>
                    <Link href="/membership" onClick={closeCart}>
                      <span className="text-xs font-bold text-primary mt-1 inline-block hover:underline">
                        View Plans →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Saved For Later Section */}
        {savedForLater.length > 0 && (
          <div className="p-4 sm:p-5 bg-elevated/40 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Saved For Later ({savedForLater.length})
            </p>
            <div className="space-y-2.5">
              {savedForLater.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-surface border border-line rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/service/${svc.id}`}
                      onClick={closeCart}
                      className="text-xs font-bold text-ink hover:text-primary line-clamp-1"
                    >
                      {svc.name}
                    </Link>
                    <p className="text-xs font-bold text-primary mt-0.5">
                      ₹{(svc.discountedPrice ?? svc.basePrice).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => moveToCart(svc.id)}
                      className="px-2.5 py-1.5 bg-primary-cta text-white rounded-lg text-[11px] font-bold hover:bg-primary-deep"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSaved(svc.id)}
                      aria-label={`Remove saved ${svc.name}`}
                      className="p-1 text-ink-secondary hover:text-accent-red"
                    >
                      <DeleteOutlineIcon style={{ fontSize: 15 }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
