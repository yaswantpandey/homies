"use client";

import React from "react";
import Link from "next/link";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VerifiedIcon from "@mui/icons-material/Verified";
import SecurityIcon from "@mui/icons-material/Security";
import { useCartStore } from "@/lib/store";
import { useAuthStore } from "@/lib/store";
import { SlotPicker } from "@/components/services/SlotPicker";
import { Button } from "@/components/ui/Button";
import { MEMBERSHIP_DISCOUNT } from "@/lib/constants";

export function CartSummary() {
  const { items, updateQty, subtotal, discountedTotal, scheduledDate, scheduledSlot, setSchedule } = useCartStore();
  const { user } = useAuthStore();

  const tier = user?.membership ?? "FREE";
  const sub = subtotal();
  const total = discountedTotal(tier);
  const savings = sub - total;
  const discountPct = Math.round((MEMBERSHIP_DISCOUNT[tier] ?? 0) * 100);

  if (items.length === 0) {
    return (
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 text-center shadow-sm">
        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 border border-slate-200">
          <ShoppingCartIcon className="text-slate-500" />
        </div>
        <p className="text-sm font-bold text-slate-900 mb-1">Cart is empty</p>
        <p className="text-xs text-slate-600 font-medium">Add services from the list to proceed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cart Items Summary */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b-2 border-slate-200 bg-slate-900 text-white">
          <p className="text-sm font-black flex items-center gap-2">
            <ShoppingCartIcon fontSize="small" className="text-amber-400" />
            {items.reduce((s, i) => s + i.quantity, 0)} Service(s) Selected
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {items.map(({ service, quantity }) => (
            <div key={service.id} className="px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 line-clamp-1">{service.name}</p>
                <p className="text-xs text-slate-600 font-semibold">
                  ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")} × {quantity}
                </p>
              </div>
              <div className="flex items-center border border-indigo-600 rounded-lg overflow-hidden font-black text-xs">
                <button onClick={() => updateQty(service.id, -1)} className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold">−</button>
                <span className="px-2.5 py-1 text-slate-900 bg-white">{quantity}</span>
                <button onClick={() => updateQty(service.id, 1)} className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold">+</button>
              </div>
            </div>
          ))}
        </div>

        {/* Price Breakdown */}
        <div className="px-4 py-3 border-t-2 border-slate-200 bg-slate-50 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-700 font-medium">
            <span>Subtotal</span>
            <span className="font-bold">₹{sub.toLocaleString("en-IN")}</span>
          </div>
          {savings > 0 && (
            <div className="flex justify-between text-xs text-emerald-700 font-extrabold">
              <span className="flex items-center gap-1">
                <LocalOfferIcon style={{ fontSize: 12 }} />
                {discountPct}% Membership Discount
              </span>
              <span>−₹{savings.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-black text-slate-950 border-t border-slate-200 pt-2 mt-2">
            <span>Total</span>
            <span className="text-base text-indigo-700">₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Slot Picker */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 shadow-sm">
        <SlotPicker
          selectedDate={scheduledDate}
          selectedSlot={scheduledSlot}
          onSelect={setSchedule}
        />
      </div>

      {/* Trust Chips */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-1.5">
          <VerifiedIcon className="text-emerald-600" style={{ fontSize: 14 }} />
          Verified Technicians
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-300 rounded-xl px-3 py-1.5">
          <SecurityIcon className="text-indigo-600" style={{ fontSize: 14 }} />
          30-Day Homies Guarantee
        </div>
      </div>

      {/* Proceed */}
      <Button href="/booking" fullWidth size="lg" variant="secondary" disabled={!scheduledDate || !scheduledSlot}>
        {scheduledDate && scheduledSlot
          ? `Proceed to Book · ₹${total.toLocaleString("en-IN")}`
          : "Select a Time Slot to Proceed"}
      </Button>
    </div>
  );
}
