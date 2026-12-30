"use client";

import React, { useState } from "react";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import DownloadIcon from "@mui/icons-material/Download";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { HomiesLogo } from "@/components/ui/HomiesLogo";

export default function PressPage() {
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMedia, setInquiryMedia] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !inquiryEmail) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* ─── Hero Banner ─────────────────────────────────────────────────── */}
      <section className="bg-brand-black text-white py-16 px-4 sm:px-6 border-b border-gray-800 relative overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-500/20 text-amber-300 text-xs font-extrabold rounded-full border border-amber-500/30 mb-4">
            <NewspaperIcon style={{ fontSize: 16 }} /> Homies Newsroom &amp; Media Kit
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight max-w-3xl mx-auto leading-tight">
            Building Reliable Home Services for Prayagraj
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-3 max-w-2xl mx-auto">
            Official company overview, brand assets, and media contact details for Homies.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-10 pt-8 border-t border-slate-800 text-center">
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-amber-400">38</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Prayagraj Localities</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-emerald-400">22</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Standardized Services</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-indigo-400">30 Days</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Service Warranty</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-white">Prayagraj</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Launch City</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Main Content Container ──────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* ─── Media Kit & Brand Assets ──────────────────────────────────── */}
        <section className="bg-white border border-brand-border rounded-3xl p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <DownloadIcon />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-text-primary">Media Kit &amp; Brand Assets</h2>
              <p className="text-xs text-text-muted">Official Homies icon and brand color reference</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 bg-brand-bg rounded-2xl border border-brand-border flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HomiesLogo badgeOnly size="md" />
                <div>
                  <h4 className="text-xs font-bold text-text-primary leading-tight">Homies Official Icon (512×512 PNG)</h4>
                  <p className="text-[11px] text-text-muted mt-0.5">PNG · Transparent / Brand Icon</p>
                </div>
              </div>
              <a
                href="/icon-512.png"
                download="homies-icon-512.png"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-brand-black hover:text-white text-text-primary border border-brand-border rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <DownloadIcon style={{ fontSize: 14 }} /> Download
              </a>
            </div>

            <div className="p-5 bg-brand-bg rounded-2xl border border-brand-border flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-text-primary">Official Brand Colors</p>
                <p className="text-[11px] text-text-muted mt-0.5">
                  Blue: #2874F0 | Yellow: #FFE500 | Green: #388E3C | Coral: #FB641B
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-6 h-6 rounded-full bg-fk-blue border border-white shadow-xs inline-block" title="#2874F0" />
                <span className="w-6 h-6 rounded-full bg-fk-yellow border border-white shadow-xs inline-block" title="#FFE500" />
                <span className="w-6 h-6 rounded-full bg-fk-green border border-white shadow-xs inline-block" title="#388E3C" />
                <span className="w-6 h-6 rounded-full bg-fk-coral border border-white shadow-xs inline-block" title="#FB641B" />
              </div>
            </div>
          </div>
        </section>

        {/* ─── Media Inquiries & Contact Form ──────────────────────────────── */}
        <section className="grid lg:grid-cols-3 gap-8">
          <div className="bg-slate-900 text-white rounded-3xl p-8 space-y-4 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center mb-4">
                <MailOutlineIcon />
              </div>
              <h3 className="text-xl font-extrabold text-white">Press Contacts</h3>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                For media inquiries, interview requests, or official press kit packages:
              </p>

              <div className="mt-6 space-y-3">
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Media Email</p>
                  <p className="text-xs font-bold text-amber-300 mt-0.5">press@homiesapp.in</p>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Headquarters</p>
                  <p className="text-xs font-bold text-white mt-0.5">Civil Lines, Prayagraj, UP - 211001</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <p className="text-[11px] text-gray-400">Response SLA: Under 4 business hours</p>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white border border-brand-border rounded-3xl p-8 shadow-xs">
            <h3 className="text-xl font-bold text-text-primary mb-1">Submit Media Inquiry</h3>
            <p className="text-xs text-text-muted mb-6">Get in touch directly with our communications team.</p>

            {submitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                  ✓
                </div>
                <h4 className="text-base font-bold text-emerald-900">Inquiry Received</h4>
                <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                  Thank you for reaching out! Our team will respond to {inquiryEmail} within 4 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Media Outlet / Publication</label>
                    <input
                      type="text"
                      value={inquiryMedia}
                      onChange={(e) => setInquiryMedia(e.target.value)}
                      placeholder="Publication or organization"
                      className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Official Email Address</label>
                  <input
                    type="email"
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="name@publication.com"
                    className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Inquiry / Interview Questions</label>
                  <textarea
                    rows={4}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Describe your story angle or requested interview topic..."
                    className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-black text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all shadow-md"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
