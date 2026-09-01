"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import StarIcon from "@mui/icons-material/Star";
import GavelIcon from "@mui/icons-material/Gavel";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WifiIcon from "@mui/icons-material/Wifi";
import PaymentIcon from "@mui/icons-material/Payment";
import MapIcon from "@mui/icons-material/Map";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import BuildIcon from "@mui/icons-material/Build";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { clsx } from "clsx";

// ── Animated counter ─────────────────────────────────
function useCounter(target: number, duration = 1400) {
  const [n, setN] = useState(0);
  const ts = useRef<number | null>(null);
  useEffect(() => {
    let raf: number;
    const step = (t: number) => {
      if (!ts.current) ts.current = t;
      const p = Math.min((t - ts.current) / duration, 1);
      setN(Math.round((1 - Math.pow(1 - p, 4)) * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return n;
}

// ── Sparkline ────────────────────────────────────────
function Sparkline({ data, color, fill }: { data: number[]; color: string; fill?: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const W = 80, H = 32;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${H - ((v - min) / range) * H}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-20 h-8">
      {fill && (
        <polyline
          points={`0,${H} ${pts} ${W},${H}`}
          fill={fill}
          stroke="none"
        />
      )}
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={(data.length - 1) / (data.length - 1) * W} cy={H - ((data[data.length - 1] - min) / range) * H} r="2.5" fill={color} />
    </svg>
  );
}

// ── Metric card ──────────────────────────────────────
const METRICS = [
  { label: "GMV Today",      rawVal: 482190, fmt: (n: number) => `₹${(n/1000).toFixed(0)}K`,         change: "+12.4%", up: true,  g: "from-emerald-500 to-teal-400",   sColor: "#10B981", sFill: "rgba(16,185,129,0.08)", spark: [32,45,38,52,41,67,58,72,65,89,78,100], Icon: TrendingUpIcon },
  { label: "GMV Month",      rawVal: 124,    fmt: (n: number) => `₹${n}L`,                            change: "+8.7%",  up: true,  g: "from-indigo-500 to-violet-500",  sColor: "#6366F1", sFill: "rgba(99,102,241,0.08)",  spark: [40,55,48,62,51,70,66,75,72,88,82,100], Icon: TrendingUpIcon },
  { label: "Active Bookings",rawVal: 1842,   fmt: (n: number) => n.toLocaleString("en-IN"),           change: "+23",    up: true,  g: "from-blue-500 to-cyan-400",      sColor: "#3B82F6", sFill: "rgba(59,130,246,0.08)",  spark: [60,72,65,80,70,85,78,90,83,95,88,100], Icon: BookOnlineIcon },
  { label: "Pending KYC",    rawVal: 47,     fmt: (n: number) => n.toString(),                        change: "−5",     up: false, g: "from-amber-500 to-orange-400",   sColor: "#F59E0B", sFill: "rgba(245,158,11,0.08)",  spark: [100,88,92,80,85,78,82,70,75,65,60,55], Icon: VerifiedUserIcon },
  { label: "Total Workers",  rawVal: 12491,  fmt: (n: number) => n.toLocaleString("en-IN"),           change: "+89",    up: true,  g: "from-violet-500 to-purple-600",  sColor: "#8B5CF6", sFill: "rgba(139,92,246,0.08)",  spark: [50,55,60,65,63,68,72,76,80,85,90,100], Icon: PeopleIcon },
  { label: "Open Disputes",  rawVal: 23,     fmt: (n: number) => n.toString(),                        change: "−3",     up: false, g: "from-red-500 to-rose-500",       sColor: "#EF4444", sFill: "rgba(239,68,68,0.08)",   spark: [100,95,90,85,88,80,75,70,72,65,60,55], Icon: GavelIcon },
  { label: "Avg Rating",     rawVal: 487,    fmt: (n: number) => (n/100).toFixed(2),                  change: "+0.02",  up: true,  g: "from-yellow-400 to-amber-500",   sColor: "#F59E0B", sFill: "rgba(245,158,11,0.08)",  spark: [80,82,85,84,87,86,88,90,89,92,94,100], Icon: StarIcon },
  { label: "Customers",      rawVal: 2140,   fmt: (n: number) => `${(n/1000).toFixed(2)}M`,           change: "+1.2K",  up: true,  g: "from-teal-500 to-emerald-400",   sColor: "#14B8A6", sFill: "rgba(20,184,166,0.08)",  spark: [40,50,55,60,65,68,72,78,82,88,94,100], Icon: PeopleIcon },
];

// Weekly revenue data (₹ in Lakhs)
const WEEKLY = [
  { day: "Mon", val: 38 },
  { day: "Tue", val: 52 },
  { day: "Wed", val: 45 },
  { day: "Thu", val: 61 },
  { day: "Fri", val: 58 },
  { day: "Sat", val: 72 },
  { day: "Sun", val: 65 },
];

// Booking funnel
const FUNNEL = [
  { label: "Confirmed",  count: 1842, pct: 100, color: "#6366F1" },
  { label: "Assigned",   count: 1620, pct: 88,  color: "#8B5CF6" },
  { label: "On The Way", count: 1390, pct: 75,  color: "#F59E0B" },
  { label: "In Progress",count: 1102, pct: 60,  color: "#3B82F6" },
  { label: "Completed",  count: 980,  pct: 53,  color: "#10B981" },
];

// Top workers
const TOP_WORKERS = [
  { rank: 1, name: "Kavya Nair",    jobs: 1876, rating: 4.95, amt: "₹2.3L", city: "Chennai",   g: "from-amber-400 to-orange-500" },
  { rank: 2, name: "Ramesh Kumar",  jobs: 2341, rating: 4.9,  amt: "₹2.1L", city: "Mumbai",    g: "from-indigo-400 to-purple-500" },
  { rank: 3, name: "Mohan Singh",   jobs: 987,  rating: 4.8,  amt: "₹1.2L", city: "Bangalore", g: "from-teal-400 to-emerald-500" },
];

const ACTIVITY = [
  { Icon: VerifiedUserIcon, c: "text-amber-600 bg-amber-50",   text: "Ramesh Kumar submitted KYC", time: "2m" },
  { Icon: BookOnlineIcon,   c: "text-blue-600 bg-blue-50",     text: "New booking BKG-009 • AC Service", time: "5m" },
  { Icon: StarIcon,         c: "text-yellow-600 bg-yellow-50", text: "5★ review by Priya Sharma", time: "12m" },
  { Icon: GavelIcon,        c: "text-red-600 bg-red-50",       text: "Dispute on BKG-007 by Deepa R.", time: "28m" },
  { Icon: CheckCircleIcon,  c: "text-emerald-600 bg-emerald-50", text: "KYC approved — Kavya Nair", time: "45m" },
  { Icon: TrendingUpIcon,   c: "text-indigo-600 bg-indigo-50", text: "Daily payout ₹2.4L processed", time: "1h" },
];

const HEALTH = [
  { label: "API Gateway",    ok: true,  Icon: WifiIcon },
  { label: "Payments",       ok: true,  Icon: PaymentIcon },
  { label: "Maps Service",   ok: true,  Icon: MapIcon },
  { label: "Dispute Queue",  ok: false, Icon: GavelIcon },
];

const SERVICES = [
  { cat: "Appliances & AC", pct: 38, color: "#6366F1", Icon: ElectricBoltIcon },
  { cat: "Electrical",      pct: 27, color: "#F59E0B", Icon: ElectricBoltIcon },
  { cat: "Cleaning",        pct: 18, color: "#10B981", Icon: CleaningServicesIcon },
  { cat: "Plumbing",        pct: 12, color: "#3B82F6", Icon: PlumbingIcon },
  { cat: "Carpentry",       pct: 5,  color: "#92400E", Icon: BuildIcon },
];

const RECENT_BOOKINGS = [
  { id: "BKG-001", customer: "Priya Sharma",  init: "PS", service: "AC Service",        area: "Civil Lines", amount: 499,  status: "On Way",    sc: "bg-amber-50 text-amber-700",   dot: "bg-amber-400",   g: "from-indigo-400 to-purple-500" },
  { id: "BKG-002", customer: "Rahul Gupta",   init: "RG", service: "Pipe Leakage",       area: "Katra",       amount: 249,  status: "Started",   sc: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-400", g: "from-blue-400 to-cyan-500" },
  { id: "BKG-003", customer: "Ananya R.",     init: "AR", service: "Switchboard Repair", area: "Naini",       amount: 149,  status: "Confirmed", sc: "bg-blue-50 text-blue-700",     dot: "bg-blue-400",    g: "from-teal-400 to-emerald-500" },
  { id: "BKG-004", customer: "Vijay Kumar",   init: "VK", service: "Deep Cleaning",      area: "Allahpur",    amount: 1999, status: "Completed", sc: "bg-gray-100 text-gray-600",    dot: "bg-gray-400",    g: "from-rose-400 to-pink-500" },
];

function MetricCard({ m }: { m: typeof METRICS[0] }) {
  const n = useCounter(m.rawVal);
  const { Icon } = m;
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-lg transition-all duration-300 group cursor-pointer"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)" }}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${m.g} flex items-center justify-center shadow-sm`}>
          <Icon className="text-white" style={{ fontSize: 17 }} />
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.up ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
          {m.up ? "↑" : "↓"} {m.change}
        </span>
      </div>
      <p className="text-[22px] font-black text-gray-900 leading-none tabular-nums">{m.fmt(n)}</p>
      <p className="text-[11px] text-gray-400 font-medium mt-1 mb-3">{m.label}</p>
      <Sparkline data={m.spark} color={m.sColor} fill={m.sFill} />
    </div>
  );
}

export default function AdminDashboard() {
  const maxWeekly = Math.max(...WEEKLY.map((w) => w.val));
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900">Operations Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Prayagraj Region · Live
            </div>
            <span className="text-gray-200">·</span>
            <span className="text-xs text-gray-400 font-medium">26 Aug 2026</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-bold text-gray-600 hover:border-gray-400 transition-all">
            <FileDownloadIcon style={{ fontSize: 15 }} /> Export
          </button>
          <Link href="/bookings" className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors">
            <AddCircleOutlineIcon style={{ fontSize: 15 }} /> New Booking
          </Link>
        </div>
      </div>

      {/* ── Platform Health ─────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {HEALTH.map((h) => {
          const HIcon = h.Icon;
          return (
            <div key={h.label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${h.ok ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-600"}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${h.ok ? "bg-emerald-400" : "bg-red-400 animate-pulse"}`} />
              <HIcon style={{ fontSize: 12 }} /> {h.label}
              <span className={`text-[9px] font-bold px-1 py-0.5 rounded ${h.ok ? "bg-emerald-100" : "bg-red-100"}`}>{h.ok ? "OK" : "DEGRADED"}</span>
            </div>
          );
        })}
      </div>

      {/* ── Metrics Grid ────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {METRICS.map((m) => <MetricCard key={m.label} m={m} />)}
      </div>

      {/* ── Weekly Revenue + Funnel ─────────────── */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Weekly Revenue Bar Chart (2/3) */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-5" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-900">Weekly Revenue</h2>
              <p className="text-xs text-gray-400 mt-0.5">This week · ₹ in Lakhs</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-[10px] font-bold px-2.5 py-1 bg-indigo-600 text-white rounded-lg">Week</button>
              <button className="text-[10px] font-bold px-2.5 py-1 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">Month</button>
              <button className="text-[10px] font-bold px-2.5 py-1 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">Year</button>
            </div>
          </div>
          <div className="flex items-end gap-3 h-36">
            {WEEKLY.map((w, i) => {
              const heightPct = (w.val / maxWeekly) * 100;
              const isSelected = selectedDay === i;
              const isLast = i === WEEKLY.length - 1;
              return (
                <div key={w.day} className="flex-1 flex flex-col items-center gap-2 cursor-pointer group" onClick={() => setSelectedDay(isSelected ? null : i)}>
                  {(isSelected || isLast) && (
                    <div className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-100">
                      ₹{w.val}L
                    </div>
                  )}
                  <div className="w-full rounded-xl transition-all duration-300 relative overflow-hidden"
                    style={{
                      height: `${heightPct}%`,
                      minHeight: 8,
                      background: isSelected ? "linear-gradient(180deg, #6366F1 0%, #818CF8 100%)"
                        : isLast ? "linear-gradient(180deg, #6366F1 0%, #818CF8 100%)"
                        : "linear-gradient(180deg, #E5E7EB 0%, #F3F4F6 100%)",
                      boxShadow: (isSelected || isLast) ? "0 4px 12px rgba(99,102,241,0.3)" : undefined,
                    }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: "linear-gradient(180deg, rgba(99,102,241,0.6) 0%, rgba(129,140,248,0.6) 100%)" }} />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-400">{w.day}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs">
              <div>
                <span className="text-gray-400">Total</span>
                <span className="font-black text-gray-900 ml-1.5">₹{WEEKLY.reduce((s, w) => s + w.val, 0)}L</span>
              </div>
              <div>
                <span className="text-gray-400">Avg/day</span>
                <span className="font-black text-gray-900 ml-1.5">₹{Math.round(WEEKLY.reduce((s, w) => s + w.val, 0) / 7)}L</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
              <ArrowUpwardIcon style={{ fontSize: 11 }} /> 14.2% vs last week
            </div>
          </div>
        </div>

        {/* Booking Funnel (1/3) */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <h2 className="text-sm font-bold text-gray-900 mb-1">Booking Funnel</h2>
          <p className="text-xs text-gray-400 mb-4">Today&apos;s conversion</p>
          <div className="space-y-3">
            {FUNNEL.map((f, i) => (
              <div key={f.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: f.color }} />
                    <span className="font-semibold text-gray-700">{f.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-gray-900">{f.count.toLocaleString()}</span>
                    {i > 0 && (
                      <span className="text-[9px] font-bold text-gray-400">
                        {Math.round((f.count / FUNNEL[0].count) * 100)}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${f.pct}%`, backgroundColor: f.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-50 text-center">
            <p className="text-xs text-gray-400">Completion rate</p>
            <p className="text-2xl font-black text-gray-900">53<span className="text-base text-gray-400">%</span></p>
          </div>
        </div>
      </div>

      {/* ── Recent Bookings + Activity + Leaderboard ── */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl overflow-hidden" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-bold text-gray-900">Recent Bookings</h2>
            <Link href="/bookings" className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
              View all <span>→</span>
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {RECENT_BOOKINGS.map((b) => (
              <div key={b.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50/60 transition-colors group cursor-pointer">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${b.g} flex items-center justify-center flex-shrink-0 text-white text-[10px] font-black`}>{b.init}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-gray-900 truncate">{b.customer}</p>
                    <span className="text-[9px] text-gray-400 font-mono hidden sm:block">{b.id}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">{b.service} · {b.area}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-black text-gray-900">₹{b.amount}</p>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold mt-0.5 px-1.5 py-0.5 rounded-full ${b.sc}`}>
                    <span className={`w-1 h-1 rounded-full ${b.dot}`} />{b.status}
                  </span>
                </div>
                <MoreHorizIcon className="text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" style={{ fontSize: 16 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div className="px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-bold text-gray-900">Live Activity</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {ACTIVITY.map((a, i) => {
              const AIcon = a.Icon;
              return (
                <div key={i} className="flex gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors">
                  <div className={`w-7 h-7 rounded-xl ${a.c} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <AIcon style={{ fontSize: 13 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-gray-700 font-medium leading-snug">{a.text}</p>
                    <p className="text-[9px] text-gray-400 mt-0.5 font-medium">{a.time} ago</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Top Workers + Service Split ────────── */}
      <div className="grid md:grid-cols-2 gap-5">

        {/* Top Workers Leaderboard */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900">Top Workers This Month</h3>
            <EmojiEventsIcon className="text-amber-400" style={{ fontSize: 18 }} />
          </div>
          <div className="space-y-3">
            {TOP_WORKERS.map((w) => (
              <div key={w.rank} className="flex items-center gap-3">
                <div className={clsx("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0",
                  w.rank === 1 ? "bg-amber-400 text-white" : w.rank === 2 ? "bg-gray-300 text-gray-700" : "bg-orange-300 text-white")}>
                  {w.rank}
                </div>
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${w.g} flex items-center justify-center text-white text-[10px] font-black flex-shrink-0`}>
                  {w.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{w.name}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <StarIcon className="text-amber-400" style={{ fontSize: 10 }} />
                    <span className="text-[10px] text-gray-500">{w.rating} · {w.jobs.toLocaleString()} jobs · {w.city}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-black text-gray-900">{w.amt}</p>
                  <p className="text-[9px] text-gray-400">earned</p>
                </div>
              </div>
            ))}
          </div>
          <Link href="/workers" className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-indigo-600 hover:underline pt-3 border-t border-gray-50">
            View all workers →
          </Link>
        </div>

        {/* Service Category Split */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <h3 className="text-sm font-bold text-gray-900 mb-4">Service Category Split</h3>
          <div className="space-y-3.5">
            {SERVICES.map((s) => {
              const SIcon = s.Icon;
              return (
                <div key={s.cat}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: s.color + "18" }}>
                        <SIcon style={{ fontSize: 12, color: s.color }} />
                      </div>
                      <span className="font-semibold text-gray-700">{s.cat}</span>
                    </div>
                    <span className="text-xs font-black" style={{ color: s.color }}>{s.pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Quick Actions ────────────────────────── */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        <h3 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Review Pending KYC",    href: "/workers",  color: "bg-amber-500 hover:bg-amber-600",   count: "47 pending" },
            { label: "View Active Bookings",  href: "/bookings", color: "bg-blue-600 hover:bg-blue-700",    count: "1,842 live" },
            { label: "Open Disputes",         href: "/bookings", color: "bg-red-500 hover:bg-red-600",      count: "23 open" },
            { label: "Finance Report",        href: "/finance",  color: "bg-indigo-600 hover:bg-indigo-700",count: "Today" },
            { label: "Platform Settings",     href: "/settings", color: "bg-gray-700 hover:bg-gray-800",    count: "" },
          ].map((a) => (
            <Link key={a.label} href={a.href}
              className={`flex items-center gap-2 px-4 py-2.5 ${a.color} text-white rounded-xl text-xs font-bold transition-colors`}>
              {a.label}
              {a.count && <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[9px] font-black">{a.count}</span>}
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}
