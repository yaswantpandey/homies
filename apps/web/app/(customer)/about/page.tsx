"use client";

import React from "react";
import Link from "next/link";
import ShieldIcon from "@mui/icons-material/Shield";
import VerifiedIcon from "@mui/icons-material/Verified";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero Section */}
      <section className="bg-brand-black text-white py-16 px-4 sm:px-6 border-b border-gray-800 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full border border-amber-500/30">
            About Homies
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Standardizing Home Services with Trust, Transparency & AI
          </h1>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Founded in Prayagraj, Homies is building India&apos;s most reliable doorstep technician network. From instant electrician dispatch to AI property health assessments, we ensure safety and price integrity in every home.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        
        {/* Core Pillars */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <ElectricBoltIcon />
            </div>
            <h3 className="text-base font-extrabold text-text-primary">Instant Upfront Pricing</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              No hidden fees or unexpected surge charges. See exact labor costs before booking.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <VerifiedIcon />
            </div>
            <h3 className="text-base font-extrabold text-text-primary">100% Verified Partners</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Every electrician, plumber, and technician undergoes Aadhaar KYC and background checks.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <ShieldIcon />
            </div>
            <h3 className="text-base font-extrabold text-text-primary">30-Day Guarantee</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Includes ₹10,000 property damage insurance and a 30-day rework warranty on all jobs.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <SentimentSatisfiedAltIcon />
            </div>
            <h3 className="text-base font-extrabold text-text-primary">AI Diagnostics</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Our Gemini AI complaint assistant accurately diagnoses faults and estimates required parts.
            </p>
          </div>
        </section>

        {/* Our Story */}
        <section className="bg-white border border-brand-border rounded-3xl p-8 sm:p-12 shadow-xs grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-black uppercase text-amber-600 tracking-wider">Our Journey</span>
            <h2 className="text-2xl sm:text-3xl font-black text-text-primary leading-tight">
              Solving the Home Service Crisis in Tier 2 & 3 Cities
            </h2>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              For decades, households in cities like Prayagraj struggled with unpunctual mechanics, arbitrary pricing, and unverified strangers entering homes.
            </p>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Homies was founded to create a unified platform where customers get standardized pricing and real-time tracking, while skilled local technicians earn dignified, steady livelihoods with digital empowerment.
            </p>
          </div>

          <div className="bg-brand-bg rounded-2xl p-6 border border-brand-border space-y-4">
            <h3 className="text-base font-bold text-text-primary">Our Impact in Numbers</h3>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-white rounded-xl border border-brand-border">
                <p className="text-2xl font-black text-brand-black">10,000+</p>
                <p className="text-[11px] text-text-muted font-medium mt-0.5">Homes Serviced</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-brand-border">
                <p className="text-2xl font-black text-emerald-600">300+</p>
                <p className="text-[11px] text-text-muted font-medium mt-0.5">Active Partners</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-brand-border">
                <p className="text-2xl font-black text-indigo-600">4.87 / 5</p>
                <p className="text-[11px] text-text-muted font-medium mt-0.5">Avg Rating</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-brand-border">
                <p className="text-2xl font-black text-amber-600">&lt; 45 min</p>
                <p className="text-[11px] text-text-muted font-medium mt-0.5">Avg Arrival SLA</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <h2 className="text-2xl font-black text-white">Ready to Experience Homies?</h2>
          <p className="text-xs sm:text-sm text-gray-300 max-w-xl mx-auto">
            Book certified electricians, plumbers, AC service experts, and deep cleaners with a single tap.
          </p>
          <div className="pt-2">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md"
            >
              Browse Services <ArrowForwardIcon style={{ fontSize: 16 }} />
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
