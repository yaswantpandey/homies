"use client";

import React, { useState } from "react";
import { submitInquiryRequest } from "@/lib/contact-client";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import DownloadIcon from "@mui/icons-material/Download";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { HomiesLogo } from "@/components/ui/HomiesLogo";

export default function PressPage() {
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMedia, setInquiryMedia] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    const result = await submitInquiryRequest({
      name: inquiryName.trim(),
      email: inquiryEmail.trim(),
      subject: `Press Inquiry: ${inquiryMedia.trim() || "Media Desk"}`,
      message: inquiryMessage.trim(),
      source: "press",
    });

    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setSubmittedId(result.id);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20 md:pb-8">
      {/* Hero Banner */}
      <section className="bg-[#101A20] text-white py-16 px-4 sm:px-6 border-b border-[#31434C] relative overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#F4B544]/20 text-[#F4B544] text-xs font-extrabold rounded-full border border-[#F4B544]/30 mb-4">
            <NewspaperIcon style={{ fontSize: 16 }} /> Homies Newsroom &amp; Media Kit
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-3xl mx-auto leading-tight">
            Building Reliable Home Services for Prayagraj
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl mx-auto">
            Official company overview, brand assets, and media contact details for Homies.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-10 pt-8 border-t border-[#22323B] text-center">
            <div className="p-3 bg-[#19262E] rounded-2xl border border-[#31434C]">
              <p className="text-2xl sm:text-3xl font-black text-[#F4B544]">38+</p>
              <p className="text-xs text-[#A9BAC3] font-medium mt-0.5">Prayagraj Localities</p>
            </div>
            <div className="p-3 bg-[#19262E] rounded-2xl border border-[#31434C]">
              <p className="text-2xl sm:text-3xl font-black text-[#2DD4BF]">153</p>
              <p className="text-xs text-[#A9BAC3] font-medium mt-0.5">Standardized Services</p>
            </div>
            <div className="p-3 bg-[#19262E] rounded-2xl border border-[#31434C]">
              <p className="text-2xl sm:text-3xl font-black text-emerald-400">30 Days</p>
              <p className="text-xs text-[#A9BAC3] font-medium mt-0.5">Service Warranty</p>
            </div>
            <div className="p-3 bg-[#19262E] rounded-2xl border border-[#31434C]">
              <p className="text-2xl sm:text-3xl font-black text-white">Prayagraj</p>
              <p className="text-xs text-[#A9BAC3] font-medium mt-0.5">Launch City</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Media Kit & Brand Assets */}
        <section className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-amber-light text-status-warning flex items-center justify-center">
              <DownloadIcon />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-ink">Media Kit &amp; Brand Assets</h2>
              <p className="text-xs text-ink-secondary">Official Homies icon and brand color reference</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 bg-elevated rounded-2xl border border-line flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HomiesLogo badgeOnly size="md" />
                <div>
                  <h3 className="text-xs font-bold text-ink leading-tight">Homies Official Icon (512×512 PNG)</h3>
                  <p className="text-[11px] text-ink-secondary mt-0.5">PNG · Official Brand Emblem</p>
                </div>
              </div>
              <a
                href="/icon-512.png"
                download="homies-icon-512.png"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface hover:bg-primary-cta hover:text-white text-ink border border-line rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <DownloadIcon style={{ fontSize: 14 }} /> Download
              </a>
            </div>

            <div className="p-5 bg-elevated rounded-2xl border border-line flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-ink">Official Brand Colors</p>
                <p className="text-[11px] text-ink-secondary mt-0.5">
                  Teal: #0F766E | Amber: #F4B544 | Green: #16835D | Slate: #172B3A
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-6 h-6 rounded-full bg-[#0F766E] border border-white shadow-xs inline-block" title="#0F766E" />
                <span className="w-6 h-6 rounded-full bg-[#F4B544] border border-white shadow-xs inline-block" title="#F4B544" />
                <span className="w-6 h-6 rounded-full bg-[#16835D] border border-white shadow-xs inline-block" title="#16835D" />
                <span className="w-6 h-6 rounded-full bg-[#172B3A] border border-white shadow-xs inline-block" title="#172B3A" />
              </div>
            </div>
          </div>
        </section>

        {/* Media Inquiries & Contact Form */}
        <section className="grid lg:grid-cols-3 gap-8">
          <div className="bg-[#101A20] text-[#F2F6F7] border border-[#22323B] rounded-3xl p-8 space-y-4 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#0F766E]/25 text-[#2DD4BF] flex items-center justify-center mb-4">
                <MailOutlineIcon />
              </div>
              <h3 className="text-xl font-extrabold text-white">Press Contacts</h3>
              <p className="text-xs text-[#A9BAC3] mt-2 leading-relaxed">
                For media inquiries, interview requests, or official press kit packages:
              </p>

              <div className="mt-6 space-y-3">
                <div className="p-3 bg-[#19262E] rounded-xl border border-[#31434C]">
                  <p className="text-[10px] text-[#A9BAC3] uppercase font-bold">Media &amp; Support Email</p>
                  <a href="mailto:rayaraservices@gmail.com" className="text-xs font-bold text-[#F4B544] mt-0.5 inline-block hover:underline">
                    rayaraservices@gmail.com
                  </a>
                </div>
                <div className="p-3 bg-[#19262E] rounded-xl border border-[#31434C]">
                  <p className="text-[10px] text-[#A9BAC3] uppercase font-bold">Headquarters</p>
                  <p className="text-xs font-bold text-white mt-0.5">Civil Lines, Prayagraj, UP - 211001</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#22323B]">
              <p className="text-[11px] text-[#A9BAC3]">Response SLA: Under 4 business hours</p>
            </div>
          </div>

          <div className="lg:col-span-2 bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-card">
            <h3 className="font-display text-xl font-bold text-ink mb-1">Submit Media Inquiry</h3>
            <p className="text-xs text-ink-secondary mb-6">Get in touch directly with our communications team.</p>

            {submitError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-accent-red-light border border-accent-red/25 text-xs text-accent-red font-medium flex items-start gap-2"
              >
                <ErrorOutlineIcon style={{ fontSize: 16 }} className="shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {submittedId ? (
              <div className="p-8 bg-primary-tint border border-primary/25 rounded-2xl text-center space-y-2">
                <div className="w-12 h-12 bg-surface text-primary rounded-full flex items-center justify-center mx-auto text-xl font-bold border border-primary/25">
                  ✓
                </div>
                <h4 className="text-base font-bold text-ink">Inquiry Received (#{submittedId})</h4>
                <p className="text-xs text-ink-secondary max-w-sm mx-auto">
                  Thank you for reaching out! Our team will respond to {inquiryEmail} within 4 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedId(null);
                    setInquiryMessage("");
                  }}
                  className="mt-4 px-4 py-2 bg-primary-cta text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Media Outlet / Publication</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={inquiryMedia}
                      onChange={(e) => setInquiryMedia(e.target.value)}
                      placeholder="Publication or organization"
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Official Email Address</label>
                  <input
                    type="email"
                    maxLength={160}
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="name@publication.com"
                    className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Inquiry / Interview Questions</label>
                  <textarea
                    rows={4}
                    maxLength={1500}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Describe your story angle or requested interview topic..."
                    className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-primary-cta hover:bg-primary-deep disabled:opacity-60 text-white rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Inquiry"}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
