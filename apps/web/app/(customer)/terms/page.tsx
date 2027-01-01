import React from "react";
import GavelIcon from "@mui/icons-material/Gavel";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink py-8 sm:py-12 px-4 sm:px-6 pb-24">
      <div className="max-w-4xl mx-auto bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-card space-y-8">
        {/* Header */}
        <div className="border-b border-line pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-amber-light text-status-warning text-xs font-bold rounded-full border border-accent-amber/30">
            <GavelIcon style={{ fontSize: 14 }} /> Legal Terms &amp; User Agreement
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Terms of Service
          </h1>
          <p className="text-xs text-ink-secondary">
            Last Updated: August 2026 · Homies Services India Pvt Ltd
          </p>
        </div>

        {/* Policy Content */}
        <div className="space-y-6 text-xs sm:text-sm text-ink-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">1. Agreement to Terms</h2>
            <p>
              By creating an account, browsing our catalog, or placing a booking on Homies (web or mobile application), you agree to be bound by these Terms of Service. If you disagree with any clause, you must refrain from using the platform.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">2. Service Booking &amp; OTP Verification</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-ink">OTP Protocol:</strong> A 4-digit start OTP must be shared with the technician upon arrival to commence work. Share the end OTP only when work is completed to your satisfaction.
              </li>
              <li>
                <strong className="text-ink">Pricing &amp; Parts:</strong> Base labor fees are fixed upfront. Any spare parts purchased by technicians on your behalf require your verbal or digital consent and are billed at actual MRP.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">3. Cancellations &amp; Rescheduling</h2>
            <p>
              Free cancellation is allowed up to 1 hour before the scheduled arrival slot. Cancellations made within 30 minutes of technician arrival may incur a nominal ₹49 dispatch fee.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">4. 30-Day Guarantee &amp; Damage Protection</h2>
            <p>
              Homies provides a 30-day rework warranty on labor for all completed jobs. In the unlikely event of accidental property damage caused directly by a technician, Homies covers repair costs up to ₹10,000 subject to damage inspection.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">5. User Conduct &amp; Safety</h2>
            <p>
              Customers must ensure a safe and respectful environment for technicians during site visits. Homies maintains a zero-tolerance policy for harassment, verbal abuse, or unsafe work site conditions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
