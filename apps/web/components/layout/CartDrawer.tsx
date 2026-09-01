"use client";

import React from "react";
import Link from "next/link";
import { useCartStore, useUIStore } from "@/lib/store";
import { useAuthStore } from "@/lib/store";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import StarIcon from "@mui/icons-material/Star";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, updateQty, removeItem, clearCart, subtotal, discountedTotal } = useCartStore();
  const { user } = useAuthStore();

  const tier = user?.membership ?? "FREE";
  const sub = subtotal();
  const total = discountedTotal(tier);
  const savings = sub - total;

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
            {/* Price Summary */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span className="font-medium">₹{sub.toLocaleString("en-IN")}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-accent-emerald font-semibold">
                  <span className="flex items-center gap-1">
                    <LocalOfferIcon fontSize="inherit" /> Membership Discount
                  </span>
                  <span>−₹{savings.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-text-primary border-t border-brand-border pt-2">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <Button href="/booking" onClick={closeCart} fullWidth size="lg" variant="secondary">
              Proceed to Book
            </Button>
            <p className="text-xs text-text-muted text-center flex items-center justify-center gap-1">
              <VerifiedIcon fontSize="inherit" className="text-accent-emerald" />
              All technicians are background-verified
            </p>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        /* ── Empty State ── */
        <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <ShoppingCartIcon className="text-text-muted" style={{ fontSize: 36 }} />
          </div>
          <h3 className="text-lg font-bold text-text-primary mb-1">Your cart is empty</h3>
          <p className="text-sm text-text-secondary mb-6">
            Add services to get started. We&apos;ll send a verified technician to your doorstep.
          </p>
          <Button variant="outline" size="sm" onClick={closeCart}>
            Browse Services
          </Button>
        </div>
      ) : (
        /* ── Cart Items ── */
        <div className="divide-y divide-brand-border">
          {items.map(({ service, quantity }) => (
            <div key={service.id} className="p-5 flex gap-4">
              {/* Icon Placeholder */}
              <div
                className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-xl font-black"
                style={{ backgroundColor: "#F3F4F6" }}
              >
                <span className="text-2xl">🔧</span>
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-text-primary leading-tight line-clamp-2">
                  {service.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5 mb-2">
                  <StarIcon className="text-accent-amber" style={{ fontSize: 13 }} />
                  <span className="text-xs text-text-secondary font-medium">{service.rating}</span>
                  <span className="text-text-muted text-xs">·</span>
                  <AccessTimeIcon className="text-text-muted" style={{ fontSize: 12 }} />
                  <span className="text-xs text-text-muted">{service.duration} min</span>
                </div>

                <div className="flex items-center justify-between">
                  {/* Price */}
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-text-primary">
                      ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")}
                    </span>
                    {service.discountedPrice && (
                      <span className="text-xs text-text-muted line-through">
                        ₹{service.basePrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-0 border border-accent-indigo rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQty(service.id, -1)}
                      className="px-2.5 py-1.5 text-accent-indigo hover:bg-accent-indigo-light transition-colors"
                    >
                      <RemoveIcon style={{ fontSize: 16 }} />
                    </button>
                    <span className="px-3 py-1.5 text-sm font-bold text-text-primary bg-white min-w-[32px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQty(service.id, 1)}
                      className="px-2.5 py-1.5 text-accent-indigo hover:bg-accent-indigo-light transition-colors"
                    >
                      <AddIcon style={{ fontSize: 16 }} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={() => removeItem(service.id)}
                className="self-start p-1.5 rounded-lg hover:bg-gray-100 text-text-muted hover:text-accent-red transition-colors"
              >
                <DeleteOutlineIcon style={{ fontSize: 18 }} />
              </button>
            </div>
          ))}

          {/* Membership Upsell */}
          {tier === "FREE" && (
            <div className="m-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl">
              <div className="flex items-start gap-3">
                <LocalOfferIcon className="text-accent-indigo mt-0.5 flex-shrink-0" fontSize="small" />
                <div>
                  <p className="text-sm font-bold text-text-primary">Save more with Smart Care</p>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Get 10% off on this order and all future bookings for just ₹999/year.
                  </p>
                  <Link href="/profile#membership">
                    <span className="text-xs font-semibold text-accent-indigo mt-1.5 inline-block hover:underline">
                      View Plans →
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
