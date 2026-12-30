"use client";

import React, { useState } from "react";
import Link from "next/link";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import BuildIcon from "@mui/icons-material/Build";
import { clsx } from "clsx";

interface BlogSection {
  heading: string;
  points: string[];
}

interface BlogPost {
  id: string;
  category: string;
  title: string;
  readTime: string;
  date: string;
  isFeatured?: boolean;
  summary: string;
  author: string;
  tagColor: string;
  recommendedServiceId: string;
  recommendedServiceLabel: string;
  sections: BlogSection[];
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: "post-5",
    category: "Seasonal Care",
    title: "Prayagraj Winter Home Care: Geyser Safety, Room Heater Load & Tank Checklist",
    readTime: "4 min read",
    date: "December 21, 2026",
    isFeatured: true,
    summary:
      "As December temperatures drop across Civil Lines, Naini, and Jhunsi, heavy geyser and room heater usage spikes MCB trips and pipe pressure issues. Prepare your home safely this winter.",
    author: "Homies Prayagraj Engineering Desk",
    tagColor: "bg-fk-blue-light text-fk-blue border-fk-blue/30",
    recommendedServiceId: "s7",
    recommendedServiceLabel: "Book Geyser Installation & Check (₹399)",
    sections: [
      {
        heading: "1. Geyser Thermostat & Pressure Valve Check",
        points: [
          "Set water heater thermostats between 55°C and 60°C so heating coils do not overheat or trip thermal cut-offs.",
          "Inspect the non-return / pressure-release valve and flexible inlet pipes for mineral scale or slow drips.",
          "Ensure every bathroom geyser runs through a dedicated 16A power socket with proper earthing.",
        ],
      },
      {
        heading: "2. Avoid Room Heater & Extension Board Overloads",
        points: [
          "Never plug 1500W–2000W room heaters or immersion rods into lightweight multi-plug adapters.",
          "Check your distribution board for discoloured MCB switches or loose neutral terminals before peak winter load.",
          "Test ELCB / RCCB trip buttons once a month to guard against damp bathroom leakage currents.",
        ],
      },
      {
        heading: "3. Winter Water Tank & Pipe Hygiene",
        points: [
          "Flush sediment and algae before cold weather slows evaporation inside rooftop tanks.",
          "Seal hairline terrace pipe joints early—night-time contraction widens small leaks behind tiles.",
        ],
      },
    ],
  },
  {
    id: "post-1",
    category: "Electrical Tips",
    title: "10 Monsoon Electrical Safety Tips Every Prayagraj Household Must Know",
    readTime: "4 min read",
    date: "August 18, 2026",
    summary:
      "Water seepage during monsoon increases the risk of MCB tripping, short circuits, and shock hazards. Here is your step-by-step home electrical audit checklist.",
    author: "Er. Alok Sharma (Lead Safety Audit Partner)",
    tagColor: "bg-amber-50 text-amber-800 border-amber-200",
    recommendedServiceId: "s3",
    recommendedServiceLabel: "Book MCB Installation & Earthing Check (₹349)",
    sections: [
      {
        heading: "Key Electrical Safety Steps",
        points: [
          "Test RCCB/ELCB sensitivity every quarter so earth faults isolate power within milliseconds.",
          "Keep balcony lights, inverter terminals, and pump starters covered against blowing rainwater.",
          "Replace sparking wall switches immediately rather than taping loose rocker plates.",
        ],
      },
    ],
  },
  {
    id: "post-2",
    category: "AC & Appliance Care",
    title: "AC Deep Foam Cleaning vs Filter Washing: How to Save 25% on Power Bills",
    readTime: "5 min read",
    date: "August 10, 2026",
    summary:
      "Dust accumulation inside cooling coils forces compressor motors to draw up to 30% more power. Discover how professional jet-foam service restores airflow and efficiency.",
    author: "Priya Tandon (Home Care Tech Editor)",
    tagColor: "bg-sky-50 text-sky-800 border-sky-200",
    recommendedServiceId: "s10",
    recommendedServiceLabel: "Book AC Service 1.5 Ton Split (₹499)",
    sections: [
      {
        heading: "Why Coil Cleaning Matters",
        points: [
          "Mesh filter rinsing clears front lint, whereas evaporator fins trap fine Prayagraj dust deep inside the blower.",
          "Jet-wash servicing clears drain trays, preventing indoor water dripping and musty odors.",
          "Checking refrigerant pressure stops compressors from short-cycling or freezing copper lines.",
        ],
      },
    ],
  },
  {
    id: "post-3",
    category: "Plumbing Maintenance",
    title: "How to Detect Hidden Pipe Leaks Before Concrete Wall Damage Occurs",
    readTime: "6 min read",
    date: "July 29, 2026",
    summary:
      "Damp patches on living room walls often originate from concealed bathroom supply pipes. Learn early warning checks before tile breakage spreads.",
    author: "Rakesh Verma (Senior Master Plumber)",
    tagColor: "bg-blue-50 text-blue-800 border-blue-200",
    recommendedServiceId: "s5",
    recommendedServiceLabel: "Book Pipe Leakage Repair (₹249)",
    sections: [
      {
        heading: "Early Leak Warning Signs",
        points: [
          "Turn off all taps and check if your overhead tank drops noticeably overnight.",
          "Look for bubbling paint or white salt efflorescence along skirtings opposite bathroom walls.",
          "Re-grout cracked bathroom floor joints before seepage reaches adjacent plaster.",
        ],
      },
    ],
  },
  {
    id: "post-4",
    category: "Home Safety",
    title: "What is a Home Safety Score & Why Proactive Maintenance Pays Off",
    readTime: "3 min read",
    date: "July 14, 2026",
    summary:
      "Evaluating wiring age, earthing continuity, and pipeline health protects your family from sudden breakdowns and emergency repair bills.",
    author: "Homies Research Team",
    tagColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
    recommendedServiceId: "s18",
    recommendedServiceLabel: "Book Water Tank Cleaning 1000L (₹599)",
    sections: [
      {
        heading: "Inside Your Home Health Score",
        points: [
          "Score 80+ indicates clean earthing, rated MCB protection, and zero active seepage.",
          "Track appliance service intervals twice a year to prevent peak-season compressor failure.",
        ],
      },
    ],
  },
];

const CATEGORIES = [
  "All",
  "Seasonal Care",
  "Electrical Tips",
  "Plumbing Maintenance",
  "AC & Appliance Care",
  "Home Safety",
];

export function BlogClient() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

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

  const featuredPost =
    activeCategory === "All" && !searchQuery.trim()
      ? filteredPosts.find((p) => p.isFeatured)
      : undefined;
  const gridPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : filteredPosts;

  return (
    <div className="min-h-screen bg-fk-canvas pb-32 md:pb-12">
      {/* Flipkart Blue Hero Header */}
      <section className="bg-gradient-to-r from-fk-blue to-fk-blue-dark text-white py-8 sm:py-12 px-4 sm:px-6 border-b border-fk-blue-dark">
        <div className="max-w-5xl mx-auto text-center space-y-3 sm:space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-fk-yellow text-slate-950 text-[11px] font-black rounded-md shadow-xs">
            <BookmarksIcon style={{ fontSize: 15 }} /> Homies Knowledge Hub · Prayagraj
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
            Home Care Guides &amp; Maintenance Tips
          </h1>
          <p className="text-xs sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Seasonal checklists, electrical &amp; plumbing safety advice, and energy-saving guides curated by verified Homies technicians.
          </p>

          {/* Search bar */}
          <div className="max-w-md mx-auto pt-1">
            <div className="relative">
              <SearchIcon
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fk-blue"
                style={{ fontSize: 19 }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search geyser, winter, AC servicing, plumbing..."
                className="w-full pl-10 pr-4 py-2.5 bg-white text-text-primary placeholder:text-text-muted rounded-lg text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fk-yellow shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Bar */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border",
                  activeCategory === cat
                    ? "bg-primary-cta text-white border-primary-cta shadow-xs"
                    : "bg-canvas border-line text-ink-secondary hover:border-primary"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline text-xs text-text-muted font-bold flex-shrink-0">
            {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
          </span>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-0 sm:px-6 pt-0 sm:py-6 space-y-3 sm:space-y-6">
        {/* Today's Featured Post Banner */}
        {featuredPost && (
          <article className="bg-white border-b sm:border border-fk-blue/30 rounded-none sm:rounded-2xl p-4 sm:p-6 sm:shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 bg-fk-green text-white text-[10px] font-black uppercase rounded">
                  New Today · {featuredPost.date}
                </span>
                <span
                  className={clsx(
                    "px-2.5 py-0.5 text-[10px] font-extrabold rounded border",
                    featuredPost.tagColor
                  )}
                >
                  {featuredPost.category}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-text-muted">
                <AccessTimeIcon style={{ fontSize: 14 }} /> {featuredPost.readTime}
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-2xl font-black text-text-primary leading-snug">
                {featuredPost.title}
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {featuredPost.summary}
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
              {featuredPost.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="bg-fk-canvas border border-fk-border rounded-xl p-3 space-y-1"
                >
                  <p className="text-xs font-black text-text-primary">{sec.heading}</p>
                  <p className="text-[11px] text-text-secondary leading-snug">
                    {sec.points[0]}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-fk-border flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-extrabold text-text-primary">{featuredPost.author}</p>
                <p className="text-[11px] text-text-muted flex items-center gap-1">
                  <CalendarTodayIcon style={{ fontSize: 11 }} /> Published {featuredPost.date}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/service/${featuredPost.recommendedServiceId}`}
                  className="px-3.5 py-2 bg-fk-orange hover:bg-amber-500 text-slate-950 text-xs font-black rounded-lg transition-colors"
                >
                  {featuredPost.recommendedServiceLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedPost(featuredPost)}
                  className="inline-flex items-center gap-1 px-4 py-2 bg-fk-blue hover:bg-fk-blue-dark text-white text-xs font-black rounded-lg transition-colors"
                >
                  Read Full Guide <ArrowForwardIcon style={{ fontSize: 14 }} />
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Posts Grid */}
        {gridPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] sm:gap-5 bg-fk-border sm:bg-transparent">
            {gridPosts.map((post) => (
              <article
                key={post.id}
                className="min-w-0 bg-white sm:border border-fk-border rounded-none sm:rounded-2xl p-4 sm:p-6 sm:shadow-card hover:border-fk-blue/60 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={clsx(
                        "px-2.5 py-0.5 text-[10px] font-extrabold rounded border",
                        post.tagColor
                      )}
                    >
                      {post.category}
                    </span>
                    <div className="flex items-center gap-1 text-xs font-semibold text-text-muted">
                      <AccessTimeIcon style={{ fontSize: 14 }} /> {post.readTime}
                    </div>
                  </div>

                  <h2 className="text-base sm:text-lg font-black text-text-primary group-hover:text-fk-blue transition-colors leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-text-secondary mt-2 leading-relaxed">
                    {post.summary}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-fk-border flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-text-primary truncate">
                      {post.author}
                    </p>
                    <p className="text-[10px] text-text-muted font-semibold">{post.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-fk-blue-light text-fk-blue hover:bg-fk-blue hover:text-white rounded-lg text-xs font-black transition-colors flex-shrink-0"
                  >
                    Read Guide <ArrowForwardIcon style={{ fontSize: 14 }} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          !featuredPost && (
            <div className="bg-white border-y sm:border border-fk-border rounded-none sm:rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-black text-text-primary">No matching guides found</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
                className="px-4 py-2 bg-fk-blue text-white text-xs font-black rounded-lg"
              >
                Show All Articles
              </button>
            </div>
          )
        )}

        {/* Home Safety Check & Expert Booking CTA */}
        <section className="bg-gradient-to-r from-fk-blue-dark to-fk-blue text-white rounded-none sm:rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:shadow-card border-y sm:border border-fk-blue">
          <div className="space-y-1.5">
            <h3 className="text-lg sm:text-xl font-black text-white">
              Check Your Home Safety Score for Free
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
              Audit wiring, earthing, geyser load, and plumbing health in 2 minutes or book a verified Homies technician in Prayagraj.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Link
              href="/health-card"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-fk-yellow hover:bg-fk-yellow-dark text-slate-950 font-black text-xs rounded-lg shadow-xs transition-colors"
            >
              <HealthAndSafetyIcon style={{ fontSize: 16 }} /> Free Health Pass
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-extrabold text-xs rounded-lg transition-colors"
            >
              <BuildIcon style={{ fontSize: 15 }} /> Browse Services
            </Link>
          </div>
        </section>
      </div>

      {/* Article Reader Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white border border-fk-border rounded-t-2xl sm:rounded-2xl max-h-[90dvh] overflow-y-auto max-w-2xl w-full shadow-2xl animate-scale-up">
            <div className="sticky top-0 bg-fk-blue text-white px-5 py-4 flex items-start justify-between gap-3 z-10">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2 py-0.5 bg-fk-yellow text-slate-950 text-[10px] font-black rounded uppercase">
                    {selectedPost.category}
                  </span>
                  <span className="text-[11px] text-blue-100 font-semibold">
                    {selectedPost.date} · {selectedPost.readTime}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                  {selectedPost.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close article"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex-shrink-0"
              >
                <CloseIcon fontSize="small" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <p className="text-xs font-bold text-text-muted">By {selectedPost.author}</p>
              <p className="text-sm text-text-secondary leading-relaxed font-medium">
                {selectedPost.summary}
              </p>

              <div className="space-y-4">
                {selectedPost.sections.map((section) => (
                  <div
                    key={section.heading}
                    className="bg-fk-canvas border border-fk-border rounded-xl p-4 space-y-2.5"
                  >
                    <h3 className="text-sm font-black text-text-primary">{section.heading}</h3>
                    <ul className="space-y-2">
                      {section.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs sm:text-sm text-text-secondary leading-relaxed"
                        >
                          <CheckCircleIcon
                            style={{ fontSize: 16 }}
                            className="text-fk-green mt-0.5 flex-shrink-0"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-fk-border flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/service/${selectedPost.recommendedServiceId}`}
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-2.5 bg-fk-orange hover:bg-amber-500 text-slate-950 text-xs font-black rounded-lg transition-colors"
                >
                  {selectedPost.recommendedServiceLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-2.5 bg-fk-canvas border border-fk-border text-text-primary text-xs font-bold rounded-lg hover:border-fk-blue"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
