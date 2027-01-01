import React from "react";
import Link from "next/link";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink py-8 sm:py-12 px-4 sm:px-6 pb-24">
      <div className="max-w-4xl mx-auto bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-card space-y-8">
        {/* Header */}
        <div className="border-b border-line pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-tint text-primary text-xs font-bold rounded-full border border-primary/25">
            <CurrencyRupeeIcon style={{ fontSize: 14 }} /> Transparent Refunds
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Refund Policy
          </h1>
          <p className="text-xs text-ink-secondary">
            Last Updated: August 2026 · 100% Satisfaction SLA
          </p>
        </div>

        {/* Policy Content */}
        <div className="space-y-6 text-xs sm:text-sm text-ink-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">1. Refund Eligibility</h2>
            <p>You are eligible for a 100% refund of service labor fees in the following circumstances:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-ink">Technician No-Show:</strong> No technician arrived within 60 minutes of your selected time slot and you cancelled the order.
              </li>
              <li>
                <strong className="text-ink">Unresolved Work:</strong> The reported fault was not resolved after a secondary rework inspection under our 30-day warranty.
              </li>
              <li>
                <strong className="text-ink">Double Debit:</strong> Technical payment processing error resulting in multiple charges for a single booking.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">2. Non-Refundable Items</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Physical spare parts purchased and installed with your explicit approval.</li>
              <li>Completed jobs where the customer verified work via end OTP without raising a dispute within 30 days.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">3. Processing Timeline</h2>
            <p>
              Once approved by our resolution manager, refunds are processed instantly to your original payment method:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-ink">UPI &amp; Wallets:</strong> 15 minutes – 2 hours.
              </li>
              <li>
                <strong className="text-ink">Credit / Debit Cards:</strong> 3 – 5 banking business days.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">4. How to Request a Refund</h2>
            <p>
              Go to{" "}
              <Link href="/orders" className="text-primary font-bold underline">
                My Orders
              </Link>
              , select the relevant booking ID, and click &quot;Raise Dispute / Request Refund&quot;. Alternatively, email{" "}
              <a
                href="mailto:rayaraservices@gmail.com"
                className="text-primary font-bold underline"
              >
                rayaraservices@gmail.com
              </a>{" "}
              with your Order ID.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
