"use client";

import React, { useState } from "react";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import DownloadIcon from "@mui/icons-material/Download";
import PaymentIcon from "@mui/icons-material/Payment";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import RefundIcon from "@mui/icons-material/CurrencyExchange";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { clsx } from "clsx";

const TRANSACTIONS = [
  { id: "TXN-001", type: "PAYMENT",    customer: "Priya Sharma",   service: "AC Service",        amount: 499,   status: "SUCCESS", date: "2026-08-21 10:45" },
  { id: "TXN-002", type: "PAYOUT",     customer: "Ramesh Kumar",   service: "Worker Payout",     amount: -374,  status: "SUCCESS", date: "2026-08-21 11:00" },
  { id: "TXN-003", type: "COMMISSION", customer: "HomiesApp",      service: "Platform Fee",      amount: 125,   status: "SUCCESS", date: "2026-08-21 11:00" },
  { id: "TXN-004", type: "PAYMENT",    customer: "Vijay Kumar",    service: "Deep Cleaning",     amount: 1999,  status: "SUCCESS", date: "2026-08-21 09:30" },
  { id: "TXN-005", type: "REFUND",     customer: "Meera Singh",    service: "Cancelled Order",   amount: -249,  status: "SUCCESS", date: "2026-08-20 16:20" },
  { id: "TXN-006", type: "PAYMENT",    customer: "Rahul Gupta",    service: "Pipe Leakage",      amount: 249,   status: "PENDING", date: "2026-08-21 12:00" },
  { id: "TXN-007", type: "PAYOUT",     customer: "Kavya Nair",     service: "Worker Payout",     amount: -1407, status: "SUCCESS", date: "2026-08-21 11:30" },
  { id: "TXN-008", type: "COMMISSION", customer: "HomiesApp",      service: "Platform Fee",      amount: 468,   status: "SUCCESS", date: "2026-08-21 11:30" },
];

const TYPES = ["ALL", "PAYMENT", "PAYOUT", "COMMISSION", "REFUND"] as const;
type TxnType = typeof TYPES[number];

const TYPE_META: Record<string, { badge: string; icon: React.ElementType; label: string }> = {
  PAYMENT:    { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: PaymentIcon,                label: "Payment" },
  PAYOUT:     { badge: "bg-blue-50 text-blue-700 border-blue-200",          icon: AccountBalanceWalletIcon,  label: "Payout" },
  COMMISSION: { badge: "bg-indigo-50 text-indigo-700 border-indigo-200",    icon: SwapHorizIcon,             label: "Commission" },
  REFUND:     { badge: "bg-red-50 text-red-600 border-red-200",             icon: RefundIcon,                label: "Refund" },
};

const STATUS_META: Record<string, { badge: string; dot: string }> = {
  SUCCESS: { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400" },
  PENDING: { badge: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400 animate-pulse" },
  FAILED:  { badge: "bg-red-50 text-red-600 border-red-200",              dot: "bg-red-400" },
};

function SummaryCard({ label, value, color, bg, icon: Icon, sub }: { label: string; value: string; color: string; bg: string; icon: React.ElementType; sub?: string }) {
  return (
    <div className={`${bg} border rounded-2xl p-5`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
          <Icon style={{ fontSize: 17 }} className="text-white" />
        </div>
        {sub && <span className="text-[10px] font-bold text-gray-400 bg-white/60 px-2 py-0.5 rounded-full border border-gray-200">{sub}</span>}
      </div>
      <p className="text-2xl font-black text-gray-900 leading-tight">{value}</p>
      <p className="text-xs font-semibold text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

// Donut-style visual using conic-gradient
function RevenueDonut({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let cumulative = 0;
  const segments = data.map((d) => {
    const start = (cumulative / total) * 360;
    cumulative += d.value;
    const end = (cumulative / total) * 360;
    return { ...d, start, end };
  });
  const gradient = segments.map((s) => `${s.color} ${s.start}deg ${s.end}deg`).join(", ");
  return (
    <div className="flex items-center gap-6">
      <div className="relative flex-shrink-0">
        <div className="w-24 h-24 rounded-full" style={{ background: `conic-gradient(${gradient})` }} />
        <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
          <p className="text-[10px] font-black text-gray-600 text-center leading-tight">₹{(total / 1000).toFixed(1)}K<br/>today</p>
        </div>
      </div>
      <div className="space-y-2">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2 text-xs">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
            <span className="text-gray-600 font-medium">{d.label}</span>
            <span className="font-bold text-gray-900 ml-auto pl-4">₹{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FinancePage() {
  const [typeFilter, setTypeFilter] = useState<TxnType>("ALL");
  const [search, setSearch] = useState("");

  const totalRevenue = TRANSACTIONS.filter((t) => t.type === "PAYMENT" && t.status === "SUCCESS").reduce((s, t) => s + t.amount, 0);
  const totalPayouts = TRANSACTIONS.filter((t) => t.type === "PAYOUT").reduce((s, t) => s + Math.abs(t.amount), 0);
  const commission    = TRANSACTIONS.filter((t) => t.type === "COMMISSION").reduce((s, t) => s + t.amount, 0);
  const refunds       = TRANSACTIONS.filter((t) => t.type === "REFUND").reduce((s, t) => s + Math.abs(t.amount), 0);

  const filtered = TRANSACTIONS.filter((t) => {
    const matchType = typeFilter === "ALL" || t.type === typeFilter;
    const matchSearch = t.id.includes(search) || t.customer.toLowerCase().includes(search.toLowerCase()) || t.service.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Finance</h1>
          <p className="text-sm text-gray-400 mt-0.5">Transaction ledger · Today</p>
        </div>
        <button className="flex items-center gap-2 px-3.5 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:border-gray-400 bg-white transition-all group">
          <DownloadIcon fontSize="small" className="group-hover:text-indigo-600 transition-colors" />
          Export CSV
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard label="Total Revenue"  value={`₹${totalRevenue.toLocaleString("en-IN")}`}  color="bg-emerald-500" bg="bg-emerald-50 border-emerald-200"  icon={PaymentIcon}               sub="Today" />
        <SummaryCard label="Worker Payouts" value={`₹${totalPayouts.toLocaleString("en-IN")}`}  color="bg-blue-500"    bg="bg-blue-50 border-blue-200"         icon={AccountBalanceWalletIcon}  sub="Today" />
        <SummaryCard label="Commission"     value={`₹${commission.toLocaleString("en-IN")}`}    color="bg-indigo-500"  bg="bg-indigo-50 border-indigo-200"     icon={SwapHorizIcon}             sub="Today" />
        <SummaryCard label="Refunds Issued" value={`₹${refunds.toLocaleString("en-IN")}`}       color="bg-red-500"     bg="bg-red-50 border-red-200"           icon={RefundIcon}                sub="Today" />
      </div>

      {/* Revenue Breakdown + Donut */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Revenue Split</h3>
          <RevenueDonut data={[
            { label: "Revenue",    value: totalRevenue, color: "#10B981" },
            { label: "Payouts",    value: totalPayouts, color: "#3B82F6" },
            { label: "Commission", value: commission,   color: "#6366F1" },
            { label: "Refunds",    value: refunds,      color: "#EF4444" },
          ]} />
        </div>

        <div className="md:col-span-2 bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Hourly Flow (Today)</h3>
          <div className="flex items-end gap-1.5 h-24">
            {[12, 18, 25, 32, 28, 45, 52, 38, 48, 58, 42, 65].map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md transition-all duration-500"
                  style={{ height: `${(v / 65) * 100}%`, background: i === 11 ? "linear-gradient(180deg, #6366F1, #818CF8)" : "#E5E7EB" }}
                />
                <span className="text-[8px] text-gray-400 font-medium">{i + 9}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {/* Table controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-3.5 border-b border-gray-100">
          <p className="text-sm font-bold text-gray-900 flex-shrink-0">Transaction Ledger</p>
          <div className="flex gap-1.5 flex-wrap ml-0 sm:ml-2">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={clsx("px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all", typeFilter === t ? "bg-gray-900 text-white border-gray-900" : "border-gray-200 text-gray-500 hover:border-gray-400")}
              >
                {t === "ALL" ? "All" : TYPE_META[t]?.label ?? t}
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-48">
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" style={{ fontSize: 14 }} />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-indigo-400 transition-all"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <CloseIcon style={{ fontSize: 12 }} />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {["Txn ID", "Type", "Party", "Description", "Amount", "Status", "Date"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t) => {
                const typeMeta = TYPE_META[t.type];
                const statusMeta = STATUS_META[t.status as keyof typeof STATUS_META] ?? STATUS_META.SUCCESS;
                const TIcon = typeMeta?.icon;
                return (
                  <tr key={t.id} className="hover:bg-gray-50/60 transition-colors group">
                    <td className="px-4 py-3.5 font-mono text-[10px] text-gray-400">{t.id}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${typeMeta?.badge ?? "bg-gray-100 border-gray-200 text-gray-600"}`}>
                        {TIcon && <TIcon style={{ fontSize: 10 }} />}
                        {typeMeta?.label ?? t.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-xs text-gray-900 whitespace-nowrap">{t.customer}</td>
                    <td className="px-4 py-3.5 text-xs text-gray-500">{t.service}</td>
                    <td className="px-4 py-3.5">
                      <span className={clsx("inline-flex items-center gap-0.5 font-bold text-xs whitespace-nowrap", t.amount < 0 ? "text-red-500" : "text-emerald-600")}>
                        {t.amount < 0 ? <ArrowDownwardIcon style={{ fontSize: 11 }} /> : <ArrowUpwardIcon style={{ fontSize: 11 }} />}
                        ₹{Math.abs(t.amount).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.badge}`}>
                        <span className={`w-1 h-1 rounded-full ${statusMeta.dot}`} />
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[10px] text-gray-400 whitespace-nowrap font-mono">{t.date}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    <FilterListIcon style={{ fontSize: 28 }} className="mb-2 mx-auto opacity-30" />
                    <p className="text-sm font-semibold">No transactions found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
