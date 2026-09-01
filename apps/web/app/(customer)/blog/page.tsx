"use client";

import React, { useState } from "react";
import Link from "next/link";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import { clsx } from "clsx";

const BLOG_POSTS = [
  {
    id: "post-1",
    category: "Electrical Tips",
    title: "10 Monsoon Electrical Safety Tips Every Prayagraj Household Must Know",
    readTime: "4 min read",
    date: "August 18, 2026",
    summary:
      "Water seepage during monsoon increases the risk of MCB tripping, short circuits, and shock hazards. Here is your step-by-step home electrical audit checklist.",
    author: "Er. Alok Sharma (Lead Safety Audit Partner)",
    tagColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    id: "post-2",
    category: "AC & Appliance Care",
    title: "AC Deep Foam Cleaning vs Filter Washing: How to Save 25% on Power Bills",
    readTime: "5 min read",
    date: "August 10, 2026",
    summary:
      "Dust accumulation inside cooling coils forces compressor motors to draw up to 30% more power. Discover how professional steam foam service doubles AC lifespan.",
    author: "Priya Tandon (Home Care Tech Editor)",
    tagColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "post-3",
    category: "Plumbing Maintenance",
    title: "How to Detect Hidden Pipe Leaks Before Concrete Wall Damage Occurs",
    readTime: "6 min read",
    date: "July 29, 2026",
    summary:
      "Damp patches on living room walls often originate from concealed bathroom supply pipes. Learn non-invasive acoustic leak detection techniques.",
    author: "Rakesh Verma (Senior Master Plumber)",
    tagColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "post-4",
    category: "Home Safety",
    title: "What is a Home Safety Score & Why Insurance Companies Care About It",
    readTime: "3 min read",
    date: "July 14, 2026",
    summary:
      "Evaluating property age, earthing continuity, and pipeline integrity protects your family from domestic hazards while qualifying you for lower premium rates.",
    author: "Homies Research Team",
    tagColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  const filteredPosts = BLOG_POSTS.filter((post) => {
    if (activeCategory !== "All" && post.category !== activeCategory) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setSubscribed(true);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero Header */}
      <section className="bg-brand-black text-white py-14 px-4 sm:px-6 border-b border-gray-800 relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full border border-amber-500/30">
            <BookmarksIcon style={{ fontSize: 16 }} /> Homies Knowledge Hub
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Home Care, Maintenance Guides & DIY Fixes
          </h1>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Expert maintenance advice, safety checklists, and energy-saving tips curated by certified engineers.
          </p>

          {/* Search bar */}
          <div className="max-w-md mx-auto pt-2">
            <div className="relative">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AC servicing, plumbing tips, earthing..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-800 text-white placeholder-gray-400 rounded-xl text-xs border border-slate-700 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        
        {/* Category Pill Filters */}
        <div className="flex items-center justify-between gap-4 flex-wrap border-b border-brand-border pb-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {["All", "Electrical Tips", "Plumbing Maintenance", "AC & Appliance Care", "Home Safety"].map((cat) => (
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

          <span className="text-xs text-text-muted font-medium">{filteredPosts.length} articles published</span>
        </div>

        {/* Posts Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white border border-brand-border rounded-3xl p-6 shadow-xs hover:border-brand-black hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={clsx("px-2.5 py-0.5 text-[10px] font-bold rounded-full border", post.tagColor)}>
                    {post.category}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-text-muted">
                    <AccessTimeIcon style={{ fontSize: 14 }} /> {post.readTime}
                  </div>
                </div>

                <h2 className="text-lg font-extrabold text-text-primary group-hover:text-accent-indigo transition-colors leading-snug">
                  {post.title}
                </h2>

                <p className="text-xs text-text-muted mt-2 leading-relaxed">{post.summary}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-brand-border flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-text-primary">{post.author}</p>
                  <p className="text-[10px] text-text-muted">{post.date}</p>
                </div>
                <button
                  onClick={() => alert(`Opening article: "${post.title}"`)}
                  className="flex items-center gap-1 text-xs font-bold text-brand-black hover:text-accent-indigo transition-colors"
                >
                  Read Guide <ArrowForwardIcon style={{ fontSize: 14 }} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Newsletter Box */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <h3 className="text-xl font-extrabold text-white">Subscribe to Home Safety Tips</h3>
          <p className="text-xs text-gray-300 max-w-md mx-auto">
            Get seasonal home maintenance reminders, energy-saving checklists, and exclusive coupon offers directly in your inbox.
          </p>

          {subscribed ? (
            <div className="p-4 bg-emerald-500/20 text-emerald-300 rounded-xl max-w-sm mx-auto text-xs font-bold border border-emerald-500/30">
              ✓ Subscribed! Check your inbox for your welcome guide.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email..."
                className="flex-1 px-4 py-2.5 bg-slate-800 text-white placeholder-gray-400 rounded-xl text-xs border border-slate-700 focus:outline-none focus:border-amber-400"
                required
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs"
              >
                Subscribe
              </button>
            </form>
          )}
        </section>

      </div>
    </div>
  );
}
