"use client";

import React from "react";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";

const STEPS = [
  {
    number: "1",
    title: "1. Choose service",
    description: "Check upfront pricing, exact inclusions, and instant availability.",
    icon: <SearchOutlinedIcon style={{ fontSize: 22 }} />,
  },
  {
    number: "2",
    title: "2. Pick slot",
    description: "Select a convenient 2-hour arrival window for your Prayagraj address.",
    icon: <EventAvailableOutlinedIcon style={{ fontSize: 22 }} />,
  },
  {
    number: "3",
    title: "3. Professional visits",
    description: "Verified local specialist arrives on time with OTP-checked completion.",
    icon: <VerifiedUserOutlinedIcon style={{ fontSize: 22 }} />,
  },
] as const;

export function HowHomiesWorks() {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-4 md:py-6">
      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6 md:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4 sm:mb-6">
          <h2 className="font-display text-sm sm:text-lg font-bold text-ink tracking-tight">
            How Homies Works
          </h2>
          <span className="text-xs text-ink-secondary">
            Simple, transparent booking in under 60 seconds
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="flex sm:flex-col items-start sm:items-center sm:text-center gap-3 p-3 sm:p-4 rounded-xl bg-elevated/60 border border-line/70"
            >
              <div className="w-11 h-11 rounded-2xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                {step.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{step.title}</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
