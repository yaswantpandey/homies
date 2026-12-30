"use client";

import React from "react";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto bg-white border border-brand-border rounded-3xl p-8 sm:p-12 shadow-xs space-y-8">
        
        {/* Header */}
        <div className="border-b border-brand-border pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-200">
            <CurrencyRupeeIcon style={{ fontSize: 14 }} /> Transparent Refunds
          </span>
          <h1 className="text-3xl font-black text-text-primary">Refund Policy</h1>
          <p className="text-xs text-text-muted">Last Updated: August 2026 · 100% Satisfaction SLA</p>
        </div>

        {/* Policy Content */}
        <div className="space-y-6 text-xs sm:text-sm text-text-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-text-primary">1. Refund Eligibility</h2>
            <p>You are eligible for a 100% refund of service labor fees in the following circumstances:</p>
            <ul className="list-disc pl-5 space-y-1 text-text-muted">
              <li><strong>Technician No-Show:</strong> No technician arrived within 60 minutes of your selected time slot and you cancelled the order.</li>
              <li><strong>Unresolved Work:</strong> The reported fault was not resolved after a secondary rework inspection under our 30-day warranty.</li>
              <li><strong>Double Debit:</strong> Technical payment processing error resulting in multiple charges for a single booking.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-text-primary">2. Non-Refundable Items</h2>
            <ul className="list-disc pl-5 space-y-1 text-text-muted">
              <li>Physical spare parts purchased and installed with your explicit approval.</li>
              <li>Completed jobs where the customer verified work via end OTP without raising a dispute within 30 days.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-text-primary">3. Processing Timeline</h2>
            <p>
              Once approved by our resolution manager, refunds are processed instantly to your original payment method:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-text-muted">
              <li><strong>UPI & Wallets:</strong> 15 minutes – 2 hours.</li>
              <li><strong>Credit / Debit Cards:</strong> 3 – 5 banking business days.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-text-primary">4. How to Request a Refund</h2>
            <p>
              Go to <a href="/orders" className="text-brand-black font-bold underline">My Orders</a> select the relevant booking ID, and click &quot;Raise Dispute / Request Refund&quot;. Alternatively, email <a href="mailto:rayaraservices@gmail.com" className="text-brand-black font-bold underline">rayaraservices@gmail.com</a> with your Order ID.
            </p>
          </section>
        </div>

      </div>
    </div>
  );
}
