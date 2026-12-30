"use client";

import React from "react";
import ShieldIcon from "@mui/icons-material/Shield";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LockIcon from "@mui/icons-material/Lock";

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto bg-white border border-brand-border rounded-3xl p-8 sm:p-12 shadow-xs space-y-8">
        
        {/* Header */}
        <div className="border-b border-brand-border pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
            <ShieldIcon style={{ fontSize: 14 }} /> 5-Layer Safety Protocol
          </span>
          <h1 className="text-3xl font-black text-text-primary">Safety & Quality Standards</h1>
          <p className="text-xs text-text-muted">How Homies protects your family and home during every service visit</p>
        </div>

        {/* Safety Pillars */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-5 bg-brand-bg border border-brand-border rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
              01
            </div>
            <h3 className="text-sm font-extrabold text-text-primary">Aadhaar & Police KYC Verification</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Every technician must present government identity documents, clear police background checks, and local address proof before taking their first job.
            </p>
          </div>

          <div className="p-5 bg-brand-bg border border-brand-border rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
              02
            </div>
            <h3 className="text-sm font-extrabold text-text-primary">Two-Factor OTP Job Control</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              No technician can mark a job started or finished without entering the single-use OTP sent to your phone, giving you complete entry and exit control.
            </p>
          </div>

          <div className="p-5 bg-brand-bg border border-brand-border rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
              03
            </div>
            <h3 className="text-sm font-extrabold text-text-primary">Mandatory PPE & Tool Certification</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Electricians and plumbers must carry insulated safety gear, digital multimeter tools, protective masks, and uniform badges on site.
            </p>
          </div>

          <div className="p-5 bg-brand-bg border border-brand-border rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
              04
            </div>
            <h3 className="text-sm font-extrabold text-text-primary">₹10,000 Property Damage Cover</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              All bookings are covered by Homies Care Insurance. If accidental property damage occurs during work, repair claims are settled promptly.
            </p>
          </div>
        </div>

        {/* Detailed Safety Rules */}
        <div className="space-y-6 pt-4 border-t border-brand-border text-xs sm:text-sm text-text-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-text-primary">Emergency Incident Support</h2>
            <p>
              In case of any safety concern or technical emergency during a job, tap the SOS button in your order tracking screen or call our priority hotline immediately at <a href="tel:+919198065478" className="text-brand-black font-bold underline">+91 91980 65478</a>.
            </p>
          </section>
        </div>

      </div>
    </div>
  );
}
