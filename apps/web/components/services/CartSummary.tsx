"use client";

import React from "react";
import Link from "next/link";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import SecurityIcon from "@mui/icons-material/Security";
import { useCartStore, useAuthStore } from "@/lib/store";
import { useLiveCatalog } from "@/lib/use-catalog";
import { getMembershipDiscountPercent } from "@/lib/pricing-helpers";
import { SlotPicker } from "@/components/services/SlotPicker";
import { Button } from "@/components/ui/Button";

export function CartSummary() {
  const {
    items,
    updateQty,
    saveForLater,
    subtotal,
    mrpTotal,
    discountedTotal,
    scheduledDate,
    scheduledSlot,
    setSchedule,
  } = useCartStore();
  const { user } = useAuthStore();
  const { membershipPlans } = useLiveCatalog();

  const tier = user?.membership ?? "FREE";
  const mrp = mrpTotal();
  const sub = subtotal();
  const dealSavings = mrp - sub;
  const total = discountedTotal(tier, membershipPlans);
  const membershipSavings = sub - total;
  const totalSavings = mrp - total;
  const discountPct = getMembershipDiscountPercent(tier, membershipPlans);
  const totalCount = items.reduce((s, i) => s + i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="bg-white border border-fk-border rounded-xl p-6 text-center shadow-card">
        <div className="w-14 h-14 bg-fk-blue-light text-fk-blue rounded-full flex items-center justify-center mx-auto mb-3">
          <ShoppingCartIcon />
        </div>
        <p className="text-sm font-bold text-text-primary mb-1">Your Cart is Empty</p>
        <p className="text-xs text-text-muted font-medium">Add services from the list to book at upfront prices.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cart Items Summary */}
      <div className="bg-white border border-fk-border rounded-xl overflow-hidden shadow-card">
        <div className="px-4 py-3 border-b border-fk-border bg-fk-blue text-white">
          <p className="text-sm font-black flex items-center gap-2">
            <ShoppingCartIcon fontSize="small" className="text-fk-yellow" />
            {items.reduce((s, i) => s + i.quantity, 0)} Service(s) Selected
          </p>
        </div>
        <div className="divide-y divide-fk-border">
          {items.map(({ service, quantity }) => (
            <div key={service.id} className="px-4 py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <Link href={`/service/${service.id}`} className="text-xs font-bold text-text-primary hover:text-fk-blue line-clamp-1">
                    {service.name}
                  </Link>
                  <p className="text-xs text-text-muted font-semibold">
                    ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")} × {quantity}
                  </p>
                </div>
                <div className="flex items-center border border-fk-blue rounded-lg overflow-hidden font-black text-xs">
                  <button onClick={() => updateQty(service.id, -1)} className="px-2 py-1 bg-fk-blue-light text-fk-blue hover:bg-fk-blue hover:text-white font-bold transition-colors">−</button>
                  <span className="px-2.5 py-1 text-primary bg-surface">{quantity}</span>
                  <button onClick={() => updateQty(service.id, 1)} className="px-2 py-1 bg-fk-blue-light text-fk-blue hover:bg-fk-blue hover:text-white font-bold transition-colors">+</button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => saveForLater(service.id)}
                className="text-[11px] font-bold text-fk-blue hover:underline"
              >
                Save for later
              </button>
            </div>
          ))}
        </div>

        {/* Flipkart Price Details */}
        <div className="px-4 py-3.5 border-t border-fk-border bg-fk-canvas/70 space-y-1.5">
          <p className="text-[10px] font-black uppercase tracking-wider text-text-muted">Price Details</p>
          <div className="flex justify-between text-xs text-text-secondary font-medium">
            <span>Price ({totalCount} {totalCount === 1 ? "item" : "items"})</span>
            <span className="font-bold text-text-primary">₹{mrp.toLocaleString("en-IN")}</span>
          </div>
          {dealSavings > 0 && (
            <div className="flex justify-between text-xs text-fk-green font-extrabold">
              <span>Service Deal Discount</span>
              <span>−₹{dealSavings.toLocaleString("en-IN")}</span>
            </div>
          )}
          {membershipSavings > 0 && (
            <div className="flex justify-between text-xs text-fk-green font-extrabold">
              <span className="flex items-center gap-1">
                <LocalOfferIcon style={{ fontSize: 12 }} />
                {discountPct}% Membership Discount
              </span>
              <span>−₹{membershipSavings.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between text-xs text-text-secondary font-medium">
            <span>Visit &amp; Safety Fee</span>
            <span className="font-extrabold text-fk-green">FREE</span>
          </div>
          <div className="flex justify-between text-sm font-black text-text-primary border-t border-fk-border pt-2 mt-2">
            <span>Total Amount</span>
            <span className="text-base text-fk-blue">₹{total.toLocaleString("en-IN")}</span>
          </div>
          {totalSavings > 0 && (
            <p className="text-[11px] font-bold text-fk-green bg-fk-green-light px-2.5 py-1 rounded">
              You save ₹{totalSavings.toLocaleString("en-IN")} on this order
            </p>
          )}
        </div>
      </div>

      {/* Slot Picker */}
      <div className="bg-white border border-fk-border rounded-xl p-4 shadow-card">
        <SlotPicker
          selectedDate={scheduledDate}
          selectedSlot={scheduledSlot}
          onSelect={setSchedule}
        />
      </div>

      {/* Trust Chips */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-fk-green bg-fk-green-light rounded-lg px-3 py-1.5">
          <VerifiedIcon style={{ fontSize: 14 }} />
          Verified Technicians
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-fk-blue bg-fk-blue-light rounded-lg px-3 py-1.5">
          <SecurityIcon style={{ fontSize: 14 }} />
          30-Day Guarantee
        </div>
      </div>

      {/* Proceed */}
      <Button href="/booking" fullWidth size="lg" variant="primary" disabled={!scheduledDate || !scheduledSlot}>
        {scheduledDate && scheduledSlot
          ? `Proceed to Book · ₹${total.toLocaleString("en-IN")}`
          : "Select a Time Slot to Proceed"}
      </Button>
    </div>
  );
}
