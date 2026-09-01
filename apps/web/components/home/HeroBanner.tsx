"use client";

import React from "react";
import { useRouter } from "next/navigation";
import VerifiedIcon from "@mui/icons-material/Verified";
import StarIcon from "@mui/icons-material/Star";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ShieldCheckIcon from "@mui/icons-material/Shield";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FlameIcon from "@mui/icons-material/Whatshot";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import { useCartStore, useUIStore } from "@/lib/store";

const POPULAR_TAGS = [
  "AC Service", "Electrician", "Pipe Leakage", "Deep Cleaning", "RO Service", "Fan Installation", "Sofa Cleaning", "Painting"
];

// Trending & Most Demanding Job visual cards for background scrolling
const TRENDING_JOBS_ROW_1 = [
  {
    title: "AC Servicing & Jet Clean",
    price: "₹499",
    rating: "4.91",
    tag: "🔥 #1 Most Demanded",
    tagBg: "bg-red-500/80 text-white border-red-400/40",
    img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80",
    href: "/services/appliances",
  },
  {
    title: "Electrician Switchboard Repair",
    price: "₹149",
    rating: "4.82",
    tag: "⚡ High Demand",
    tagBg: "bg-amber-500/80 text-white border-amber-400/40",
    img: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80",
    href: "/services/electrical",
  },
  {
    title: "Full Home Deep Sanitization",
    price: "₹1,999",
    rating: "4.92",
    tag: "🏆 10k+ Booked",
    tagBg: "bg-emerald-500/80 text-white border-emerald-400/40",
    img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
    href: "/services/cleaning",
  },
  {
    title: "Plumbing Pipe Leakage Fix",
    price: "₹249",
    rating: "4.85",
    tag: "💦 45-Min Dispatch",
    tagBg: "bg-blue-500/80 text-white border-blue-400/40",
    img: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80",
    href: "/services/plumbing",
  },
  {
    title: "RO Water Purifier Service",
    price: "₹399",
    rating: "4.86",
    tag: "🛡️ Verified Pro",
    tagBg: "bg-indigo-500/80 text-white border-indigo-400/40",
    img: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=600&q=80",
    href: "/services/appliances",
  },
];

const TRENDING_JOBS_ROW_2 = [
  {
    title: "3-Seater Sofa Foam Cleaning",
    price: "₹649",
    rating: "4.83",
    tag: "✨ Hot Favorite",
    tagBg: "bg-purple-500/80 text-white border-purple-400/40",
    img: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80",
    href: "/services/cleaning",
  },
  {
    title: "Geyser Mounting & Leak Check",
    price: "₹399",
    rating: "4.88",
    tag: "🔥 Winter Demand",
    tagBg: "bg-orange-500/80 text-white border-orange-400/40",
    img: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80",
    href: "/services/plumbing",
  },
  {
    title: "Single Room Interior Painting",
    price: "₹2,999",
    rating: "4.88",
    tag: "🎨 Top Rated",
    tagBg: "bg-pink-500/80 text-white border-pink-400/40",
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80",
    href: "/services/painting",
  },
  {
    title: "Door Repair & Hinge Fitting",
    price: "₹249",
    rating: "4.79",
    tag: "🛠️ Quick Repair",
    tagBg: "bg-amber-600/80 text-white border-amber-500/40",
    img: "https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=600&q=80",
    href: "/services/carpentry",
  },
  {
    title: "Refrigerator Gas Top-Up",
    price: "₹599",
    rating: "4.77",
    tag: "⚡ Fast Arrival",
    tagBg: "bg-teal-500/80 text-white border-teal-400/40",
    img: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80",
    href: "/services/appliances",
  },
];

export function HeroBanner() {
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { locality, pincode } = useCartStore();
  const { setSearchQuery } = useUIStore();

  const displayLocality = mounted ? locality : "Civil Lines";
  const displayPincode = mounted ? pincode : "211001";

  const handleTagClick = (tag: string) => {
    setSearchQuery(tag);
    router.push(`/services?q=${encodeURIComponent(tag)}`);
  };

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white min-h-[600px] flex flex-col justify-between select-none">
      
      {/* ─── Background Scrollable Image Marquee (Trending & Demanding Jobs) ─── */}
      <div className="absolute inset-0 pointer-events-auto z-0 overflow-hidden opacity-30 flex flex-col justify-center gap-4 py-8">
        
        {/* Track 1: Moving Right-to-Left */}
        <div className="animate-marquee-slow flex gap-4">
          {[...TRENDING_JOBS_ROW_1, ...TRENDING_JOBS_ROW_1].map((job, idx) => (
            <div
              key={`row1-${idx}`}
              onClick={() => router.push(job.href)}
              className="w-72 h-36 rounded-2xl relative overflow-hidden border border-white/15 flex-shrink-0 group cursor-pointer shadow-xl transition-all duration-300 hover:scale-105 hover:border-amber-400/50"
            >
              <img
                src={job.img}
                alt={job.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="absolute top-2.5 left-2.5">
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border backdrop-blur-md ${job.tagBg}`}>
                  {job.tag}
                </span>
              </div>
              <div className="absolute bottom-2.5 left-2.5 right-2.5">
                <p className="text-xs font-bold text-white truncate">{job.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-black text-amber-300">{job.price}</span>
                  <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold">
                    <StarIcon style={{ fontSize: 11 }} /> {job.rating}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Track 2: Moving Left-to-Right */}
        <div className="animate-marquee-reverse flex gap-4">
          {[...TRENDING_JOBS_ROW_2, ...TRENDING_JOBS_ROW_2].map((job, idx) => (
            <div
              key={`row2-${idx}`}
              onClick={() => router.push(job.href)}
              className="w-72 h-36 rounded-2xl relative overflow-hidden border border-white/15 flex-shrink-0 group cursor-pointer shadow-xl transition-all duration-300 hover:scale-105 hover:border-emerald-400/50"
            >
              <img
                src={job.img}
                alt={job.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="absolute top-2.5 left-2.5">
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border backdrop-blur-md ${job.tagBg}`}>
                  {job.tag}
                </span>
              </div>
              <div className="absolute bottom-2.5 left-2.5 right-2.5">
                <p className="text-xs font-bold text-white truncate">{job.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-black text-emerald-300">{job.price}</span>
                  <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold">
                    <StarIcon style={{ fontSize: 11 }} /> {job.rating}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* ─── Multi-stage Vignette & Dark Glass Overlays ────────────────── */}
      <div className="absolute inset-0 pointer-events-none z-[1] bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/60" />
      <div className="absolute inset-0 pointer-events-none z-[1] bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950" />
      
      {/* Ambient Glows */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none z-[1]" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none z-[1]" />

      {/* ─── Hero Foreground Content ──────────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 md:pt-20 pb-12 w-full">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Hero Copy & Popular Tags */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live AI Feature Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs text-amber-300 font-semibold backdrop-blur-md shadow-lg">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <AutoAwesomeIcon style={{ fontSize: 15 }} className="text-amber-300" />
              <span>AI-Powered Complaint Diagnosis · Prayagraj</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
              Expert Home Services,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-emerald-300 to-teal-200">
                Delivered in 45 Mins
              </span>
            </h1>

            <p className="text-sm sm:text-base text-gray-300 max-w-xl leading-relaxed">
              Verified electricians, plumbers, AC experts, and deep cleaners at your doorstep in{" "}
              <span className="font-bold text-white underline decoration-amber-400 decoration-2 underline-offset-4">
                {displayLocality} ({displayPincode})
              </span>
              . Upfront transparent rates with 30-day warranty.
            </p>

            {/* Trending & Popular One-Tap Tags */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-3">
                <FlameIcon className="text-amber-400" style={{ fontSize: 18 }} />
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Trending & Most Demanded Jobs
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-amber-400 hover:text-slate-950 border border-white/20 hover:border-amber-400 rounded-xl text-xs font-semibold text-gray-200 transition-all backdrop-blur-md flex items-center gap-1.5 active:scale-95 shadow-sm"
                  >
                    <ElectricBoltIcon style={{ fontSize: 13 }} className="text-amber-400 group-hover:text-slate-950" />
                    <span>{tag}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Floating Premium Trust Card */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="bg-slate-900/85 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />

              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <VerifiedIcon />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Verified Partner Dispatch</h3>
                    <p className="text-[11px] text-gray-400">Active in Prayagraj Pincodes</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded-full border border-emerald-400/30">
                  ● LIVE SLA
                </span>
              </div>

              {/* Perks Checklist */}
              <div className="space-y-3 text-xs text-gray-200">
                <div className="flex items-start gap-2.5">
                  <ShieldCheckIcon className="text-amber-400 shrink-0 mt-0.5" style={{ fontSize: 18 }} />
                  <div>
                    <p className="font-bold text-white">30-Day Homies Guarantee</p>
                    <p className="text-[11px] text-gray-400">₹10,000 damage protection & free rework warranty.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <AutoAwesomeIcon className="text-emerald-400 shrink-0 mt-0.5" style={{ fontSize: 18 }} />
                  <div>
                    <p className="font-bold text-white">Instant AI Price Estimator</p>
                    <p className="text-[11px] text-gray-400">Diagnose faults with Gemini AI before technician arrival.</p>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action */}
              <div className="pt-2">
                <button
                  onClick={() => router.push("/services")}
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  Explore All 100+ Home Services <ArrowForwardIcon style={{ fontSize: 15 }} />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ─── Bottom Stats Bar ────────────────────────────────────────────── */}
      <div className="relative border-t border-white/10 bg-slate-950/90 backdrop-blur-md z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { value: "10,000+", label: "Bookings Completed in UP" },
            { value: "300+",    label: "Verified Technicians" },
            { value: "4.87 / 5", label: "Average Customer Rating", icon: <StarIcon style={{ fontSize: 14 }} className="text-amber-400 inline -mt-0.5" /> },
            { value: "30 Days", label: "Rework Warranty Included" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <span className="text-xl sm:text-2xl font-black text-white">{stat.value}</span>
                {stat.icon}
              </div>
              <span className="text-[11px] text-gray-400 font-medium mt-0.5">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
