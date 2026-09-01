"use client";

import React, { useState } from "react";
import StarIcon from "@mui/icons-material/Star";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VerifiedIcon from "@mui/icons-material/Verified";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import ShieldIcon from "@mui/icons-material/Shield";
import { useCartStore } from "@/lib/store";
import type { Service } from "@/lib/types";
import { clsx } from "clsx";

interface ServiceCardProps {
  service: Service;
}

// Category & Service Image Mapping for vibrant visuals
const SERVICE_IMAGES: Record<string, string> = {
  // Electrical
  s1: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=400&q=80", // Fan
  s2: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80", // Switchboard
  s3: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80", // MCB Fuse Box Panel
  s4: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=400&q=80", // CCTV
  s17: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=800&q=80", // Inverter & Battery
  // Plumbing
  s5: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=400&q=80", // Pipe
  s6: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80", // Flush
  s7: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=400&q=80", // Geyser
  // Cleaning
  s8: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80", // Full home
  s9: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80", // Sofa
  // Appliances
  s10: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80", // AC
  s11: "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg", // RO Water Purifier Repair
  s12: "https://mygate.com/wp-content/uploads/2024/03/117.jpg", // Refrigerator Repair
  s20: "https://5.imimg.com/data5/KG/AE/ZV/SELLER-80759023/hitachi-split-ac-gas-charging.jpg", // AC Gas Charging
  // Carpentry
  s13: "https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=400&q=80", // Door
  s14: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=400&q=80", // Furniture
  // Painting
  s15: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=400&q=80", // Painting
  s16: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=80", // Waterproofing
  s21: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80", // Pest Control Gel
};

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  electrical: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=400&q=80",
  plumbing: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=400&q=80",
  cleaning: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80",
  appliances: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80",
  carpentry: "https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=400&q=80",
  painting: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=400&q=80",
  "pest-control": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80",
};

export function ServiceCard({ service }: ServiceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { items, addItem, updateQty } = useCartStore();
  const cartItem = mounted ? items.find((i) => i.service.id === service.id) : undefined;
  const qty = cartItem?.quantity ?? 0;

  const discount = service.discountedPrice
    ? Math.round(((service.basePrice - service.discountedPrice) / service.basePrice) * 100)
    : 0;

  const imageUrl = service.imageUrl || SERVICE_IMAGES[service.id] || CATEGORY_FALLBACK_IMAGES[service.category] || SERVICE_IMAGES.s1;

  return (
    <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-400 transition-all duration-200 group">
      <div className="p-5">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          
          {/* Left / Top: Service Image Thumbnail */}
          <div className="relative w-full sm:w-36 h-36 sm:h-32 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100">
            <img
              src={imageUrl}
              alt={service.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {discount > 0 && (
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-rose-600 text-white text-[10px] font-black rounded-md shadow-md flex items-center gap-0.5">
                <LocalOfferIcon style={{ fontSize: 10 }} /> {discount}% OFF
              </span>
            )}
          </div>

          {/* Center: Main Details */}
          <div className="flex-1 min-w-0 space-y-2">
            
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {service.isMostBooked && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-extrabold rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  Most Booked
                </span>
              )}
              <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {service.subcategory}
              </span>
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
              {service.name}
            </h3>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed line-clamp-2">
              {service.description}
            </p>

            {/* Meta Pill Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-200 rounded-md">
                <StarIcon className="text-amber-500" style={{ fontSize: 14 }} />
                <span className="font-extrabold text-slate-900">{service.rating}</span>
                <span className="text-slate-500 font-medium">({service.reviewCount.toLocaleString("en-IN")})</span>
              </div>

              <div className="flex items-center gap-1 text-slate-700 font-medium">
                <AccessTimeIcon style={{ fontSize: 14 }} className="text-slate-400" />
                <span>{service.duration} mins</span>
              </div>

              <div className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <VerifiedIcon style={{ fontSize: 14 }} />
                <span>30-Day Warranty</span>
              </div>
            </div>

            {/* Inclusions Toggle */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors pt-1"
            >
              {expanded ? <KeyboardArrowUpIcon style={{ fontSize: 16 }} /> : <KeyboardArrowDownIcon style={{ fontSize: 16 }} />}
              <span>{expanded ? "Hide" : "View"} Inclusions & Exclusions</span>
            </button>

            {/* Inclusions / Exclusions Dropdown */}
            {expanded && (
              <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl grid sm:grid-cols-2 gap-4 animate-slide-up">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircleIcon className="text-emerald-600" style={{ fontSize: 13 }} /> What&apos;s Included
                  </p>
                  <ul className="space-y-1.5">
                    {service.inclusions.map((item: string) => (
                      <li key={item} className="flex items-start gap-1.5 text-xs text-slate-800 font-medium">
                        <span className="text-emerald-600 font-bold">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CancelIcon className="text-rose-500" style={{ fontSize: 13 }} /> Excluded
                  </p>
                  <ul className="space-y-1.5">
                    {service.exclusions.map((item: string) => (
                      <li key={item} className="flex items-start gap-1.5 text-xs text-slate-500 font-medium">
                        <span className="text-rose-500 font-bold">✕</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: High-Contrast Pricing & Action Button */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0 gap-3">
            
            {/* Pricing Stack */}
            <div className="text-left sm:text-right">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-slate-950">
                  ₹{(service.discountedPrice ?? service.basePrice).toLocaleString("en-IN")}
                </span>
                {service.discountedPrice && (
                  <span className="text-xs text-slate-400 font-semibold line-through">
                    ₹{service.basePrice.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Upfront price · No extra fees</p>
            </div>

            {/* ADD / Quantity Counter Button */}
            {qty === 0 ? (
              <button
                onClick={() => addItem(service)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black rounded-xl shadow-md hover:shadow-indigo-200 transition-all active:scale-95 flex items-center gap-1.5"
              >
                <AddIcon style={{ fontSize: 16 }} />
                <span>ADD</span>
              </button>
            ) : (
              <div className="flex items-center bg-slate-900 border-2 border-slate-900 text-white rounded-xl overflow-hidden shadow-md">
                <button
                  onClick={() => updateQty(service.id, -1)}
                  className="px-3 py-1.5 hover:bg-slate-800 text-white transition-colors"
                >
                  <RemoveIcon style={{ fontSize: 16 }} />
                </button>
                <span className="px-3 py-1.5 text-xs font-black text-white bg-slate-900 min-w-[32px] text-center">
                  {qty}
                </span>
                <button
                  onClick={() => updateQty(service.id, 1)}
                  className="px-3 py-1.5 hover:bg-slate-800 text-white transition-colors"
                >
                  <AddIcon style={{ fontSize: 16 }} />
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
