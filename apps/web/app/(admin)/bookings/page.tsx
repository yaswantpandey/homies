"use client";

import React, { useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import BuildIcon from "@mui/icons-material/Build";
import { clsx } from "clsx";

const MOCK_BOOKINGS = [
  { id: "BKG-001", customer: "Priya Sharma",  initials: "PS", worker: "Ramesh Kumar", service: "AC Service",         city: "Mumbai",    amount: 499,  status: "ON_THE_WAY",         scheduledAt: "2026-08-21 10:00", phone: "9876543210" },
  { id: "BKG-002", customer: "Rahul Gupta",   initials: "RG", worker: "Suresh Patel", service: "Pipe Leakage",        city: "Delhi",     amount: 249,  status: "JOB_STARTED",        scheduledAt: "2026-08-21 11:30", phone: "9123456780" },
  { id: "BKG-003", customer: "Ananya R.",     initials: "AR", worker: "Pending",      service: "Switchboard Repair",  city: "Bangalore", amount: 149,  status: "BOOKING_CONFIRMED",  scheduledAt: "2026-08-21 14:00", phone: "9987654321" },
  { id: "BKG-004", customer: "Vijay Kumar",   initials: "VK", worker: "Mohan Singh",  service: "Deep Cleaning",       city: "Chennai",   amount: 1999, status: "JOB_COMPLETED",      scheduledAt: "2026-08-21 09:00", phone: "9001234567" },
  { id: "BKG-005", customer: "Meera Singh",   initials: "MS", worker: "Kavya Nair",   service: "Fan Installation",    city: "Hyderabad", amount: 199,  status: "PAYMENT_SETTLED",    scheduledAt: "2026-08-21 08:00", phone: "9111223344" },
  { id: "BKG-006", customer: "Amit Patel",    initials: "AP", worker: "Arjun Reddy",  service: "Door Repair",         city: "Pune",      amount: 249,  status: "TECHNICIAN_ASSIGNED",scheduledAt: "2026-08-21 15:00", phone: "9222334455" },
  { id: "BKG-007", customer: "Deepa R.",      initials: "DR", worker: "Ramesh Kumar", service: "RO Service",          city: "Mumbai",    amount: 399,  status: "ON_THE_WAY",         scheduledAt: "2026-08-21 16:00", phone: "9333445566" },
];

const STATUSES = ["ALL", "BOOKING_CONFIRMED", "TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED", "JOB_COMPLETED", "PAYMENT_SETTLED"] as const;

const STATUS_STYLE: Record<string, { badge: string; dot: string; label: string }> = {
  BOOKING_CONFIRMED:   { badge: "bg-blue-50 text-blue-700 border-blue-200",     dot: "bg-blue-400",   label: "Confirmed" },
  TECHNICIAN_ASSIGNED: { badge: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-400", label: "Assigned" },
  ON_THE_WAY:          { badge: "bg-amber-50 text-amber-700 border-amber-200",   dot: "bg-amber-400",  label: "On The Way" },
  JOB_STARTED:         { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400", label: "In Progress" },
  JOB_COMPLETED:       { badge: "bg-teal-50 text-teal-700 border-teal-200",      dot: "bg-teal-400",   label: "Completed" },
  PAYMENT_SETTLED:     { badge: "bg-gray-50 text-gray-600 border-gray-200",      dot: "bg-gray-400",   label: "Settled" },
};

const AVATAR_COLORS = ["from-indigo-400 to-purple-500", "from-pink-400 to-rose-500", "from-teal-400 to-emerald-500", "from-amber-400 to-orange-500", "from-blue-400 to-cyan-500"];

type BookingStatus = typeof STATUSES[number];

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_BOOKINGS.filter((b) => {
    const matchSearch =
      b.customer.toLowerCase().includes(search.toLowerCase()) ||
      b.id.includes(search) ||
      b.service.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusCounts = STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = s === "ALL" ? MOCK_BOOKINGS.length : MOCK_BOOKINGS.filter((b) => b.status === s).length;
    return acc;
  }, {});

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const selectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((b) => b.id)));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Bookings</h1>
          <p className="text-sm text-gray-400 mt-0.5">{MOCK_BOOKINGS.length} total bookings today</p>
        </div>
        <button
          onClick={handleRefresh}
          className={clsx("flex items-center gap-2 px-3.5 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:border-gray-400 bg-white transition-all", refreshing && "opacity-60")}
        >
          <RefreshIcon fontSize="small" className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Status quick-count pills */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {(["BOOKING_CONFIRMED", "TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED", "JOB_COMPLETED", "PAYMENT_SETTLED"] as const).map((s) => {
          const style = STATUS_STYLE[s];
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? "ALL" : s)}
              className={clsx("flex flex-col items-center px-3 py-2.5 rounded-xl border text-center transition-all hover:shadow-sm", statusFilter === s ? style.badge + " shadow-sm" : "bg-white border-gray-200 text-gray-600 hover:border-gray-300")}
            >
              <span className="text-lg font-black leading-none">{statusCounts[s]}</span>
              <span className="text-[9px] font-bold uppercase tracking-wide mt-0.5 leading-tight">{style.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fontSize="small" />
          <input
            type="text"
            placeholder="Search by ID, customer, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <CloseIcon style={{ fontSize: 16 }} />
            </button>
          )}
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:border-gray-400 bg-white transition-all">
          <FilterListIcon fontSize="small" />
          Filters
        </button>
      </div>

      {/* Bulk Action Bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-indigo-600 rounded-xl text-white animate-fade-in">
          <span className="text-sm font-bold">{selected.size} selected</span>
          <div className="flex gap-2 ml-auto">
            <button className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">Assign Worker</button>
            <button className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">Cancel</button>
            <button onClick={() => setSelected(new Set())} className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors">Clear</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <p className="text-sm font-bold text-gray-900">{filtered.length} Booking(s)</p>
          <span className="text-xs text-gray-400 font-medium">Auto-refreshes every 30s</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onChange={selectAll}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 cursor-pointer"
                  />
                </th>
                {["Customer", "Technician", "Service", "City", "Amount", "Status", "Scheduled", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((b, i) => {
                const style = STATUS_STYLE[b.status] ?? { badge: "bg-gray-100 text-gray-600", dot: "bg-gray-400", label: b.status };
                const isExpanded = expandedId === b.id;
                const isSelected = selected.has(b.id);
                return (
                  <React.Fragment key={b.id}>
                    <tr className={clsx("transition-colors", isSelected ? "bg-indigo-50/60" : "hover:bg-gray-50/60")}>
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(b.id)}
                          className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center flex-shrink-0`}>
                            <span className="text-white text-[10px] font-black">{b.initials}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-xs">{b.customer}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{b.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-600 whitespace-nowrap">{b.worker}</td>
                      <td className="px-4 py-3.5 text-xs text-gray-600 whitespace-nowrap">{b.service}</td>
                      <td className="px-4 py-3.5 text-xs text-gray-600">{b.city}</td>
                      <td className="px-4 py-3.5 font-bold text-xs text-gray-900">₹{b.amount}</td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}>
                          <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                          {style.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[10px] text-gray-400 whitespace-nowrap font-mono">{b.scheduledAt}</td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : b.id)}
                          className={clsx("p-1.5 rounded-lg transition-colors", isExpanded ? "bg-indigo-100 text-indigo-600" : "hover:bg-gray-100 text-indigo-400 hover:text-indigo-600")}
                        >
                          <OpenInNewIcon style={{ fontSize: 14 }} />
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-indigo-50/40 border-b border-indigo-100">
                        <td colSpan={9} className="px-6 py-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs animate-fade-in">
                            {[
                              { Icon: PersonIcon, label: "Customer", value: `${b.customer} · ${b.phone}` },
                              { Icon: BuildIcon, label: "Technician", value: b.worker },
                              { Icon: LocationOnIcon, label: "Location", value: b.city },
                              { Icon: CalendarTodayIcon, label: "Scheduled", value: b.scheduledAt },
                            ].map(({ Icon, label, value }) => (
                              <div key={label} className="flex items-start gap-2">
                                <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center flex-shrink-0 border border-indigo-200">
                                  <Icon className="text-indigo-500" style={{ fontSize: 12 }} />
                                </div>
                                <div>
                                  <p className="text-gray-400 font-medium">{label}</p>
                                  <p className="font-semibold text-gray-900 mt-0.5">{value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2 mt-4">
                            <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors">Assign Worker</button>
                            <button className="px-3 py-1.5 bg-white border border-gray-200 hover:border-gray-400 text-gray-700 text-xs font-bold rounded-lg transition-colors">Contact Customer</button>
                            <button className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold rounded-lg transition-colors ml-auto">Cancel Booking</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-gray-400">
                    <SearchIcon style={{ fontSize: 32 }} className="mb-2 mx-auto opacity-30" />
                    <p className="text-sm font-semibold">No bookings found</p>
                    <p className="text-xs mt-1">Try adjusting your search or filter</p>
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
