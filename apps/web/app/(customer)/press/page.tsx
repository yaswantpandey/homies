"use client";

import React, { useState } from "react";
import Link from "next/link";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import DownloadIcon from "@mui/icons-material/Download";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import VerifiedIcon from "@mui/icons-material/Verified";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ImageVectorIcon from "@mui/icons-material/Image";
import LaunchIcon from "@mui/icons-material/Launch";
import { clsx } from "clsx";

// Mock Press Releases & Coverage
const PRESS_RELEASES = [
  {
    id: "pr-1",
    category: "Funding & Growth",
    publication: "YourStory",
    logoText: "YOURSTORY",
    date: "August 12, 2026",
    title: "Homies Raises Pre-Series A Funding to Scale AI-Powered Home Services Across Uttar Pradesh",
    snippet:
      "HomiesApp announces fresh capital expansion to deploy its proprietary Home Health Card diagnostics and expand technician onboarding in Prayagraj and surrounding districts.",
    link: "#",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "pr-2",
    category: "Product & AI Launch",
    publication: "The Economic Times",
    logoText: "THE ECONOMIC TIMES",
    date: "July 28, 2026",
    title: "How Homies is Using AI to Eliminate Electrical & Plumbing Overcharging in Tier 2 Cities",
    snippet:
      "With automated issue analysis powered by Gemini AI and strict labor price standardization, Homies is bringing trust and safety to local home maintenance.",
    link: "#",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "pr-3",
    category: "Community & Worker Empowerment",
    publication: "Business Standard",
    logoText: "BUSINESS STANDARD",
    date: "June 15, 2026",
    title: "Empowering Local Electricians and Plumbers with Digital Identity and 2x Earnings",
    snippet:
      "HomiesApp partners with local vocational institutes to provide KYC verification, insurance coverage, and fair work distribution for home technicians.",
    link: "#",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    id: "pr-4",
    category: "Product & AI Launch",
    publication: "Inc42",
    logoText: "INC42",
    date: "May 04, 2026",
    title: "Homies Unveils 'Home Health Card'—The First Preventive Safety Index for Residential Homes",
    snippet:
      "Property owners can now scan wiring, plumbing, and appliance ages to prevent emergency breakdowns before they happen.",
    link: "#",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
];

const BRAND_ASSETS = [
  { name: "Homies Primary Brand Logo (SVG)", format: "SVG · Vector", size: "240 KB", type: "Logo" },
  { name: "Homies Dark Theme Logo (PNG)", format: "PNG · 3000x1000", size: "1.2 MB", type: "Logo" },
  { name: "Founder & Executive Photos", format: "ZIP · High-Res JPG", size: "14.5 MB", type: "Photos" },
  { name: "Product Screenshots & App Mockups", format: "ZIP · 4K Assets", size: "28.0 MB", type: "Mockups" },
];

export default function PressPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMedia, setInquiryMedia] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const filteredReleases =
    activeCategory === "All"
      ? PRESS_RELEASES
      : PRESS_RELEASES.filter((r) => r.category === activeCategory);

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
            <NewspaperIcon style={{ fontSize: 16 }} /> Homies Newsroom & Media Kit
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight max-w-3xl mx-auto leading-tight">
            Building the Future of Home Services in India
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-3 max-w-2xl mx-auto">
            Get official press releases, company news, media assets, and interview requests for HomiesApp.
          </p>

          {/* Quick Metrics Counter */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-10 pt-8 border-t border-slate-800 text-center">
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-amber-400">10,000+</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Completed Bookings</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-emerald-400">98.7%</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Customer Satisfaction</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-indigo-400">300+</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Verified Technicians</p>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <p className="text-2xl sm:text-3xl font-black text-white">Prayagraj</p>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Flagship City</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Main Content Container ──────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        
        {/* ─── Press Releases Section ─────────────────────────────────────── */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-text-primary">Press Releases & Coverage</h2>
              <p className="text-xs sm:text-sm text-text-muted mt-0.5">Latest announcements, product launches, and media stories</p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
              {["All", "Funding & Growth", "Product & AI Launch", "Community & Worker Empowerment"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={clsx(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border",
                    activeCategory === cat
                      ? "bg-brand-black text-white border-brand-black shadow-xs"
                      : "bg-white border-brand-border text-text-secondary hover:border-brand-black"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Press Articles Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {filteredReleases.map((pr) => (
              <div
                key={pr.id}
                className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs hover:border-brand-black hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {pr.logoText}
                    </span>
                    <span className="text-xs text-text-muted">{pr.date}</span>
                  </div>

                  <span className={clsx("inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-full border mb-2", pr.badgeColor)}>
                    {pr.category}
                  </span>

                  <h3 className="text-base font-extrabold text-text-primary group-hover:text-accent-indigo transition-colors leading-snug">
                    {pr.title}
                  </h3>

                  <p className="text-xs text-text-muted mt-2 leading-relaxed">{pr.snippet}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-brand-border flex items-center justify-between">
                  <span className="text-xs font-bold text-text-secondary">Source: {pr.publication}</span>
                  <a
                    href={pr.link}
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Read full coverage on ${pr.publication}`);
                    }}
                    className="flex items-center gap-1 text-xs font-bold text-brand-black hover:text-accent-indigo transition-colors"
                  >
                    Read Article <LaunchIcon style={{ fontSize: 14 }} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Media Kit & Brand Assets Download ──────────────────────────── */}
        <section className="bg-white border border-brand-border rounded-3xl p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <DownloadIcon />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-text-primary">Media Kit & Brand Assets</h2>
              <p className="text-xs text-text-muted">Download high-resolution logos, brand guidelines, and executive photos</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BRAND_ASSETS.map((asset, idx) => (
              <div
                key={idx}
                className="p-4 bg-brand-bg rounded-2xl border border-brand-border flex flex-col justify-between hover:border-gray-400 transition-all"
              >
                <div>
                  <div className="w-8 h-8 rounded-lg bg-white border border-brand-border flex items-center justify-center mb-3 text-text-muted">
                    <ImageVectorIcon style={{ fontSize: 18 }} />
                  </div>
                  <h4 className="text-xs font-bold text-text-primary leading-tight">{asset.name}</h4>
                  <p className="text-[11px] text-text-muted mt-1">{asset.format} · {asset.size}</p>
                </div>

                <button
                  onClick={() => alert(`Downloading ${asset.name}...`)}
                  className="mt-4 flex items-center justify-center gap-1.5 w-full py-2 bg-white hover:bg-brand-black hover:text-white text-text-primary border border-brand-border rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  <DownloadIcon style={{ fontSize: 14 }} /> Download
                </button>
              </div>
            ))}
          </div>

          {/* Color Palette Guidelines Note */}
          <div className="pt-4 border-t border-brand-border flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-text-primary">Official Brand Colors</p>
              <p className="text-[11px] text-text-muted">Primary Black: #0F172A | Accent Amber: #F59E0B | Emerald: #10B981 | Indigo: #6366F1</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 border border-white shadow-xs inline-block" title="#0F172A"></span>
              <span className="w-6 h-6 rounded-full bg-amber-500 border border-white shadow-xs inline-block" title="#F59E0B"></span>
              <span className="w-6 h-6 rounded-full bg-emerald-500 border border-white shadow-xs inline-block" title="#10B981"></span>
              <span className="w-6 h-6 rounded-full bg-indigo-600 border border-white shadow-xs inline-block" title="#6366F1"></span>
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
                For media inquiries, interview requests with founders, or press comments:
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

          {/* Inquiry Form */}
          <div className="lg:col-span-2 bg-white border border-brand-border rounded-3xl p-8 shadow-xs">
            <h3 className="text-xl font-bold text-text-primary mb-1">Submit Media Inquiry</h3>
            <p className="text-xs text-text-muted mb-6">Are you a journalist or reporter? Get in touch directly with our PR team.</p>

            {submitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                  ✓
                </div>
                <h4 className="text-base font-bold text-emerald-900">Inquiry Received</h4>
                <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                  Thank you for reaching out! Our press relation team will respond to {inquiryEmail} within 4 hours.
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
                      placeholder="e.g. Priya Sharma"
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
                      placeholder="e.g. Times of India / Freelance"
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
                    placeholder="priya@publication.com"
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
                  ></textarea>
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
