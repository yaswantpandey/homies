"use client";

import React from "react";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useCartStore, useUIStore, useAuthStore } from "@/lib/store";

export function MobileCartBar() {
  const { items, totalItems, subtotal, discountedTotal } = useCartStore();
  const { openCart } = useUIStore();
  const { user } = useAuthStore();

  const count = totalItems();
  if (count === 0) return null;

  const price = discountedTotal(user?.membership ?? "FREE");

  return (
    <div className="md:hidden fixed bottom-16 left-3 right-3 z-40 animate-slide-up">
      <button
        onClick={openCart}
        className="w-full bg-brand-black text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between border border-slate-700 active:scale-[0.98] transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-emerald text-white rounded-xl flex items-center justify-center font-bold text-xs relative">
            <ShoppingBagIcon style={{ fontSize: 18 }} />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-white text-brand-black text-[10px] font-black rounded-full flex items-center justify-center">
              {count}
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-white leading-tight">
              {count} {count === 1 ? "Item" : "Items"} added
            </p>
            <p className="text-xs font-extrabold text-emerald-400">
              ₹{price} <span className="text-[10px] text-slate-400 font-normal">plus taxes</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-extrabold text-accent-emerald bg-white/10 px-3 py-1.5 rounded-xl border border-emerald-500/30">
          <span>View Cart</span>
          <ArrowForwardIcon style={{ fontSize: 16 }} />
        </div>
      </button>
    </div>
  );
}
