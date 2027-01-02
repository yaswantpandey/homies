"use client";

import React from "react";
import { usePathname } from "next/navigation";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useCartStore, useUIStore, useAuthStore } from "@/lib/store";

export function MobileCartBar() {
  const { items, discountedTotal } = useCartStore();
  const { openCart } = useUIStore();
  const { user } = useAuthStore();

  const pathname = usePathname();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  if (user?.isTechnician || pathname === "/booking" || pathname.startsWith("/service/") || count === 0) return null;

  const price = discountedTotal(user?.membership ?? "FREE");

  return (
    <div className="md:hidden fixed bottom-[64px] left-3 right-3 z-40 animate-slide-up">
      <button
        onClick={openCart}
        className="w-full bg-surface text-ink px-4 py-2.5 rounded-2xl shadow-xl flex items-center justify-between border border-primary/30 active:scale-[0.98] transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-cta text-white rounded-xl flex items-center justify-center font-bold text-xs relative">
            <ShoppingBagIcon style={{ fontSize: 18 }} />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F4B544] text-[#172B3A] text-[10px] font-black rounded-full flex items-center justify-center">
              {count}
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-ink leading-tight">
              {count} {count === 1 ? "Service" : "Services"} added
            </p>
            <p className="text-sm font-extrabold text-primary">
              ₹{price.toLocaleString("en-IN")}{" "}
              <span className="text-[10px] text-ink-muted font-medium">Upfront total</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-white bg-primary-cta px-3.5 py-2 rounded-xl">
          <span>View Cart</span>
          <ArrowForwardIcon style={{ fontSize: 15 }} />
        </div>
      </button>
    </div>
  );
}
