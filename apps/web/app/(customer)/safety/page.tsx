import React from "react";
import ShieldIcon from "@mui/icons-material/Shield";

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink py-8 sm:py-12 px-4 sm:px-6 pb-24">
      <div className="max-w-4xl mx-auto bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-card space-y-8">
        {/* Header */}
        <div className="border-b border-line pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-tint text-primary text-xs font-bold rounded-full border border-primary/25">
            <ShieldIcon style={{ fontSize: 14 }} /> 5-Layer Safety Protocol
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Safety &amp; Quality Standards
          </h1>
          <p className="text-xs text-ink-secondary">
            How Homies protects your family and home during every service visit
          </p>
        </div>

        {/* Safety Pillars */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-5 bg-elevated border border-line rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary flex items-center justify-center font-bold text-xs">
              01
            </div>
            <h2 className="text-sm font-bold text-ink">Aadhaar &amp; Police KYC Verification</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Every technician must present government identity documents, clear police background checks, and local address proof before taking their first job.
            </p>
          </div>

          <div className="p-5 bg-elevated border border-line rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary flex items-center justify-center font-bold text-xs">
              02
            </div>
            <h2 className="text-sm font-bold text-ink">Two-Factor OTP Job Control</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              No technician can mark a job started or finished without entering the single-use OTP sent to your phone, giving you complete entry and exit control.
            </p>
          </div>

          <div className="p-5 bg-elevated border border-line rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-accent-amber-light text-status-warning flex items-center justify-center font-bold text-xs">
              03
            </div>
            <h2 className="text-sm font-bold text-ink">Mandatory PPE &amp; Tool Certification</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Electricians and plumbers must carry insulated safety gear, digital multimeter tools, protective masks, and uniform badges on site.
            </p>
          </div>

          <div className="p-5 bg-elevated border border-line rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary flex items-center justify-center font-bold text-xs">
              04
            </div>
            <h2 className="text-sm font-bold text-ink">₹10,000 Property Damage Cover</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              All bookings are covered by Homies Care Insurance. If accidental property damage occurs during work, repair claims are settled promptly.
            </p>
          </div>
        </div>

        {/* Detailed Safety Rules */}
        <div className="space-y-6 pt-4 border-t border-line text-xs sm:text-sm text-ink-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">Emergency Incident Support</h2>
            <p>
              In case of any safety concern or technical emergency during a job, tap the emergency contact option in your order tracking screen or call our priority hotline immediately at{" "}
              <a href="tel:+919198065478" className="text-primary font-bold underline">
                +91 91980 65478
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
