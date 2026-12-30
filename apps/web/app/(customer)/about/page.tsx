"use client";

import React from "react";
import Link from "next/link";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SecurityIcon from "@mui/icons-material/Security";
import PaymentsIcon from "@mui/icons-material/Payments";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { Footer } from "@/components/layout/Footer";
import { METRO_CITIES } from "@/lib/constants";

const PILLARS = [
  {
    icon: VerifiedUserOutlinedIcon,
    title: "KYC-Checked Local Technicians",
    body: "Every technician goes through identity verification and Prayagraj locality onboarding before receiving live customer bookings.",
  },
  {
    icon: ReceiptLongOutlinedIcon,
    title: "Upfront Rate-Card Pricing",
    body: "Browse transparent service rates, scope inclusions, and duration estimates upfront—and pay securely after work completion.",
  },
  {
    icon: SecurityIcon,
    title: "Start & Completion OTP Checks",
    body: "Customers verify arrival with a 4-digit start OTP and confirm completion with an end OTP for clean accountability.",
  },
  {
    icon: SupportAgentOutlinedIcon,
    title: "Prayagraj Support & Rework Desk",
    body: "Need help with a slot change, inspection scope, or follow-up check? Reach our local support team by phone or email.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Choose a Fixed-Scope Service",
    detail: "Pick from Electrical, Plumbing, Cleaning, AC & Appliances, Carpentry, Painting, or Pest Control.",
  },
  {
    step: "02",
    title: "Pick Your Prayagraj Area & Slot",
    detail: "Select Civil Lines, Tagore Town, Allahpur, Katra, Naini, Jhunsi, or your pin code and preferred window.",
  },
  {
    step: "03",
    title: "Verify Arrival via OTP & Pay",
    detail: "Track live job state in My Bookings, share start/end OTP with the technician, and pay cleanly post-service.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F766E] via-[#0B5E58] to-[#112A36] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold tracking-wide text-[#A7F3D0]">
              <LocationOnIcon style={{ fontSize: 15 }} className="text-[#F4B544]" />
              Prayagraj Home Services Network
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Ghar ke kaam, ab aasaan.
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              Homies connects households across Prayagraj with local electricians, plumbers, AC technicians,
              cleaners, carpenters, painters, and pest-control specialists—with upfront pricing, OTP-verified visits,
              and local customer support.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F4B544] hover:bg-[#e5a835] text-[#102029] text-sm font-bold shadow-sm transition-colors"
              >
                <span>Browse Services</span>
                <ArrowForwardIcon style={{ fontSize: 16 }} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors"
              >
                <span>Contact Support</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Standards */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12">
        <div className="mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
            Built Around Everyday Reliability
          </h2>
          <p className="text-sm text-ink-secondary mt-1">
            Practical safeguards across discovery, booking, doorstep work, and post-visit support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-surface border border-line rounded-2xl p-5 shadow-card flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center">
                  <Icon style={{ fontSize: 20 }} />
                </div>
                <h3 className="font-display text-base font-bold text-ink leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How Homies Works + Prayagraj Zones */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface border border-line rounded-2xl p-6 shadow-card space-y-5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
              How Homies Works
            </h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Book trusted home maintenance in three straightforward steps.
            </p>
          </div>
          <div className="space-y-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-elevated/70 border border-line"
              >
                <span className="shrink-0 w-8 h-8 rounded-lg bg-primary-cta text-white font-display text-xs font-extrabold flex items-center justify-center">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Active Prayagraj Zones */}
          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">
                Prayagraj Service Zones
              </h2>
              <Link href="/services" className="text-xs font-semibold text-primary hover:underline">
                View Catalog
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {METRO_CITIES.map((zone) => (
                <Link
                  key={zone.city + zone.pincode}
                  href="/services"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-elevated border border-line hover:border-primary/40 text-xs font-medium text-ink transition-colors"
                >
                  <LocationOnIcon style={{ fontSize: 13 }} className="text-primary" />
                  <span>{zone.city}</span>
                  <span className="text-ink-muted">({zone.pincode})</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Direct Support & Tools */}
          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-3.5">
            <h2 className="font-display text-base font-bold text-ink">
              Customer Help Desk &amp; Tools
            </h2>
            <div className="space-y-2 text-xs text-ink-secondary">
              <a
                href="tel:+919198065478"
                className="flex items-center gap-2 font-semibold text-ink hover:text-primary transition-colors"
              >
                <PhoneOutlinedIcon style={{ fontSize: 16 }} className="text-primary" />
                <span>+91 91980 65478 (07:00 AM – 10:00 PM)</span>
              </a>
              <a
                href="mailto:rayaraservices@gmail.com"
                className="flex items-center gap-2 font-semibold text-ink hover:text-primary transition-colors"
              >
                <EmailOutlinedIcon style={{ fontSize: 16 }} className="text-primary" />
                <span>rayaraservices@gmail.com</span>
              </a>
            </div>

            <div className="pt-2 border-t border-line flex flex-wrap gap-2">
              <Link
                href="/health-card"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-tint text-primary text-xs font-bold hover:opacity-90 transition-opacity"
              >
                <HealthAndSafetyOutlinedIcon style={{ fontSize: 15 }} />
                <span>Home Health Card</span>
              </Link>
              <Link
                href="/worker/register"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-elevated border border-line hover:border-primary/40 text-ink text-xs font-semibold transition-colors"
              >
                <PaymentsIcon style={{ fontSize: 15 }} className="text-primary" />
                <span>Join as Technician</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile app renders Footer inside About; desktop already renders it in CustomerLayout */}
      <Footer className="md:hidden mt-auto" />
    </div>
  );
}
