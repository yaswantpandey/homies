"use client";

import React from "react";
import Link from "next/link";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { useCartStore, useUIStore } from "@/lib/store";
import { CITY_CONFIG } from "@/lib/constants";

export function HeroBanner() {
  const { locality, pincode } = useCartStore();
  const { openAIDiagnosis } = useUIStore();

  const areaLabel =
    locality && locality !== CITY_CONFIG.city ? locality : CITY_CONFIG.defaultLocality;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-2 md:pt-5 md:pb-3">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] shadow-card">
        <div className="grid grid-cols-12 items-stretch min-h-[196px] sm:min-h-[248px] md:min-h-[300px]">
          {/* Left Editorial Column */}
          <div className="col-span-7 sm:col-span-7 md:col-span-6 p-4 sm:p-7 md:p-10 flex flex-col justify-center min-w-0 z-10">
            <div className="hidden sm:inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full bg-surface/80 dark:bg-surface/60 border border-line text-[11px] font-semibold text-primary mb-3">
              <VerifiedUserOutlinedIcon style={{ fontSize: 13 }} />
              <span>
                {areaLabel}, {CITY_CONFIG.city} · {pincode || CITY_CONFIG.defaultPincode}
              </span>
            </div>

            <h1 className="font-display text-[22px] sm:text-3xl md:text-[40px] font-extrabold text-ink leading-[1.12] tracking-tight">
              Ghar ke kaam,
              <br />
              ab aasaan.
            </h1>

            <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-ink-secondary leading-relaxed max-w-md">
              Trusted home care by verified local professionals in {CITY_CONFIG.city}.
            </p>

            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-1.5 bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl shadow-xs min-h-[40px] sm:min-h-[44px] transition-colors active:scale-[0.98]"
              >
                <span>Book a Service</span>
                <ArrowForwardIcon style={{ fontSize: 16 }} />
              </Link>

              <button
                type="button"
                onClick={() => openAIDiagnosis("text")}
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface/85 dark:bg-surface/75 hover:bg-surface border border-line text-xs sm:text-sm font-semibold text-ink min-h-[44px] transition-colors"
              >
                <AutoAwesomeIcon className="text-primary" style={{ fontSize: 16 }} />
                <span>AI Issue Check</span>
              </button>
            </div>
          </div>

          {/* Right Technician Visual Column */}
          <div className="col-span-5 sm:col-span-5 md:col-span-6 relative min-w-0 overflow-hidden">
            {/* Soft blend edge so image integrates seamlessly in Light & Dark modes */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 z-10 bg-gradient-to-r from-[#E6F0EC] via-[#E6F0EC]/65 to-transparent dark:from-[#14292F] dark:via-[#14292F]/70"
              aria-hidden="true"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85"
              alt="Verified Homies technician servicing a split AC unit"
              className="w-full h-full object-cover object-center brightness-[0.98] dark:brightness-[0.86]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
