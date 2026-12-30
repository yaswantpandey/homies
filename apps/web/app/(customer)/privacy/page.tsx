"use client";

import React from "react";
import LockIcon from "@mui/icons-material/Lock";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink py-8 sm:py-12 px-4 sm:px-6 pb-24">
      <div className="max-w-4xl mx-auto bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-card space-y-8">
        {/* Header */}
        <div className="border-b border-line pb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-tint text-primary text-xs font-bold rounded-full border border-primary/25">
            <LockIcon style={{ fontSize: 14 }} /> Data Privacy &amp; Protection
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Privacy Policy
          </h1>
          <p className="text-xs text-ink-secondary">
            Last Updated: December 2026 · Effective Date: January 1, 2026
          </p>
        </div>

        {/* Policy Content */}
        <div className="space-y-6 text-xs sm:text-sm text-ink-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">1. Information We Collect</h2>
            <p>
              When you use Homies services, we collect personal information necessary to connect
              you with verified technicians and fulfill your service orders in Prayagraj.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-ink">Contact Information:</strong> Full name, phone
                number, email address, and saved service locations.
              </li>
              <li>
                <strong className="text-ink">Booking &amp; Health Assessment Data:</strong>{" "}
                Appliance age, wiring conditions, and service history.
              </li>
              <li>
                <strong className="text-ink">Payment &amp; Transaction Details:</strong> Secure
                tokenized payment references processed via RBI-compliant gateways (UPI,
                Credit/Debit cards). We never store raw CVV or PIN numbers.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">2. How We Use Your Data</h2>
            <p>Your data is strictly used for the following operational purposes:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Dispatched technician allocation and real-time OTP job verification.</li>
              <li>Calculations of Home Safety Scores and preventive maintenance alerts.</li>
              <li>Sending live WhatsApp/SMS order status notifications and tax invoices.</li>
              <li>
                Improving AI complaint diagnostic accuracy without disclosing personally
                identifiable information (PII).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">3. Data Sharing &amp; Third Parties</h2>
            <p>
              We do not sell, rent, or trade your personal data to third-party advertisers.
              Information is shared only with:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Assigned Service Partners (Technicians): Only your name, address, and job
                description are revealed for dispatch.
              </li>
              <li>
                Supabase PostgreSQL &amp; Auth Infrastructure: Encrypted data hosting and
                authentication pipelines.
              </li>
              <li>
                Law Enforcement &amp; Regulatory Authorities: Only when explicitly required by
                Indian law or court orders.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">4. Data Security &amp; Storage</h2>
            <p>
              Homies enforces TLS encryption in transit and encrypted cloud database storage in
              compliance with the Digital Personal Data Protection Act (DPDP Act 2023).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-ink">
              5. User Rights &amp; Account Deletion
            </h2>
            <p>
              You have the right to request a copy of your stored personal data or initiate full
              account deletion at any time by contacting{" "}
              <a
                href="mailto:rayaraservices@gmail.com"
                className="text-primary font-bold underline"
              >
                rayaraservices@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
