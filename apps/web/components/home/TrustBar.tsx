"use client";

import React from "react";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import CurrencyRupeeOutlinedIcon from "@mui/icons-material/CurrencyRupeeOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import { useLiveCatalog } from "@/lib/use-catalog";

export function TrustBar() {
  const { supportPhone, city } = useLiveCatalog();

  const trustPoints = [
    {
      icon: <VerifiedUserOutlinedIcon style={{ fontSize: 20 }} />,
      title: "Background-Verified Pros",
      desc: `ID & skill-screened local specialists across ${city}`,
    },
    {
      icon: <SecurityOutlinedIcon style={{ fontSize: 20 }} />,
      title: "Up to ₹10,000 Protection",
      desc: "30-day free rework coverage + service damage protection",
    },
    {
      icon: <CurrencyRupeeOutlinedIcon style={{ fontSize: 20 }} />,
      title: "Upfront Rate Card",
      desc: "Transparent pricing & clear exclusions before you book",
    },
    {
      icon: <SupportAgentOutlinedIcon style={{ fontSize: 20 }} />,
      title: "Local Help Desk",
      desc: `Open 7 AM – 10 PM daily · ${supportPhone}`,
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-2 md:py-4">
      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {trustPoints.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-ink">{item.title}</p>
                <p className="text-[11px] sm:text-xs text-ink-secondary leading-snug mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
