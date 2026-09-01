"use client";

import React, { useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import StarIcon from "@mui/icons-material/Star";
import GridViewIcon from "@mui/icons-material/GridView";
import TableRowsIcon from "@mui/icons-material/TableRows";
import CloseIcon from "@mui/icons-material/Close";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import BuildIcon from "@mui/icons-material/Build";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import { clsx } from "clsx";

const SKILL_META: Record<string, { color: string; bg: string; Icon: React.ElementType }> = {
  electrical:  { color: "text-amber-700", bg: "bg-amber-50 border-amber-200",   Icon: ElectricBoltIcon },
  plumbing:    { color: "text-blue-700",  bg: "bg-blue-50 border-blue-200",     Icon: PlumbingIcon },
  cleaning:    { color: "text-teal-700",  bg: "bg-teal-50 border-teal-200",     Icon: CleaningServicesIcon },
  appliances:  { color: "text-indigo-700",bg: "bg-indigo-50 border-indigo-200", Icon: ElectricBoltIcon },
  carpentry:   { color: "text-orange-700",bg: "bg-orange-50 border-orange-200", Icon: BuildIcon },
  painting:    { color: "text-pink-700",  bg: "bg-pink-50 border-pink-200",     Icon: FormatPaintIcon },
};

const MOCK_WORKERS = [
  { id: "w1", name: "Ramesh Kumar", initials: "RK", phone: "9876543210", skills: ["electrical", "appliances"], city: "Mumbai",    pincode: "400001", rating: 4.9,  jobs: 2341, kycStatus: "PENDING",  submittedAt: "2026-08-21", idType: "Aadhaar", gradient: "from-indigo-400 to-purple-500" },
  { id: "w2", name: "Suresh Patel", initials: "SP", phone: "9123456780", skills: ["plumbing"],                city: "Delhi",     pincode: "110001", rating: 4.7,  jobs: 1102, kycStatus: "PENDING",  submittedAt: "2026-08-20", idType: "PAN",     gradient: "from-blue-400 to-cyan-500" },
  { id: "w3", name: "Mohan Singh",  initials: "MS", phone: "9987654321", skills: ["cleaning"],               city: "Bangalore", pincode: "560001", rating: 4.8,  jobs: 987,  kycStatus: "VERIFIED", submittedAt: "2026-08-15", idType: "Aadhaar", gradient: "from-teal-400 to-emerald-500" },
  { id: "w4", name: "Arjun Reddy",  initials: "AR", phone: "9001234567", skills: ["carpentry", "painting"],  city: "Hyderabad", pincode: "500001", rating: 4.6,  jobs: 543,  kycStatus: "REJECTED", submittedAt: "2026-08-18", idType: "DL",      gradient: "from-rose-400 to-pink-500" },
  { id: "w5", name: "Kavya Nair",   initials: "KN", phone: "9111223344", skills: ["cleaning", "appliances"], city: "Chennai",   pincode: "600001", rating: 4.95, jobs: 1876, kycStatus: "VERIFIED", submittedAt: "2026-08-10", idType: "Aadhaar", gradient: "from-amber-400 to-orange-500" },
];

type KYCStatus = "PENDING" | "VERIFIED" | "REJECTED";
type ViewMode = "table" | "cards";

const KYC_STYLE: Record<KYCStatus, { badge: string; dot: string; label: string }> = {
  PENDING:  { badge: "bg-amber-50 text-amber-700 border-amber-200",   dot: "bg-amber-400",   label: "Pending Review" },
  VERIFIED: { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400", label: "Verified" },
  REJECTED: { badge: "bg-red-50 text-red-600 border-red-200",          dot: "bg-red-400",     label: "Rejected" },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <StarIcon
          key={s}
          style={{ fontSize: 11 }}
          className={s <= Math.round(rating) ? "text-amber-400" : "text-gray-200"}
        />
      ))}
      <span className="text-[10px] font-bold text-gray-600 ml-0.5">{rating}</span>
    </div>
  );
}

export default function WorkersPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<KYCStatus | "ALL">("ALL");
  const [workers, setWorkers] = useState(MOCK_WORKERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: KYCStatus } | null>(null);

  const filtered = workers.filter((w) => {
    const matchSearch = w.name.toLowerCase().includes(search.toLowerCase()) || w.phone.includes(search);
    const matchStatus = filterStatus === "ALL" || w.kycStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const updateKYC = (id: string, status: KYCStatus) => {
    setWorkers((ws) => ws.map((w) => (w.id === id ? { ...w, kycStatus: status } : w)));
    setSelectedId(null);
    setConfirmAction(null);
  };

  const selected = workers.find((w) => w.id === selectedId);

  const summaryItems = [
    { label: "Pending Review", key: "PENDING" as KYCStatus, color: "text-amber-600",  bg: "bg-amber-50 border-amber-200" },
    { label: "Verified",       key: "VERIFIED" as KYCStatus, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
    { label: "Rejected",       key: "REJECTED" as KYCStatus, color: "text-red-600",    bg: "bg-red-50 border-red-200" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Workers & KYC</h1>
          <p className="text-sm text-gray-400 mt-0.5">{workers.length} registered workers</p>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
            <button
              onClick={() => setViewMode("table")}
              className={clsx("p-1.5 rounded-lg transition-all", viewMode === "table" ? "bg-white shadow-sm text-gray-900" : "text-gray-400 hover:text-gray-600")}
            >
              <TableRowsIcon style={{ fontSize: 16 }} />
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={clsx("p-1.5 rounded-lg transition-all", viewMode === "cards" ? "bg-white shadow-sm text-gray-900" : "text-gray-400 hover:text-gray-600")}
            >
              <GridViewIcon style={{ fontSize: 16 }} />
            </button>
          </div>
        </div>
      </div>

      {/* KYC Summary */}
      <div className="grid grid-cols-3 gap-3">
        {summaryItems.map((s) => (
          <button
            key={s.key}
            onClick={() => setFilterStatus(filterStatus === s.key ? "ALL" : s.key)}
            className={clsx("flex items-center justify-between p-4 rounded-2xl border transition-all hover:shadow-sm", filterStatus === s.key ? s.bg + " shadow-sm" : "bg-white border-gray-200 hover:border-gray-300")}
          >
            <div className="text-left">
              <p className={`text-2xl font-black ${filterStatus === s.key ? s.color : "text-gray-900"}`}>
                {workers.filter((w) => w.kycStatus === s.key).length}
              </p>
              <p className="text-xs font-semibold text-gray-500 mt-0.5">{s.label}</p>
            </div>
            <div className={`w-2 h-2 rounded-full ${filterStatus === s.key ? (s.key === "PENDING" ? "bg-amber-400" : s.key === "VERIFIED" ? "bg-emerald-400" : "bg-red-400") : "bg-gray-200"}`} />
          </button>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fontSize="small" />
          <input
            type="text"
            placeholder="Search by name or phone..."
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
      </div>

      <div className={clsx("grid gap-6", selected ? "lg:grid-cols-5" : "")}>
        {/* Workers List */}
        <div className={selected ? "lg:col-span-3" : ""}>
          {viewMode === "table" ? (
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Worker</th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">Skills</th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Location</th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">KYC Status</th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((w) => {
                    const style = KYC_STYLE[w.kycStatus as KYCStatus];
                    return (
                      <tr key={w.id} className={clsx("transition-colors", selectedId === w.id ? "bg-indigo-50/60" : "hover:bg-gray-50/50")}>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${w.gradient} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white text-xs font-black">{w.initials}</span>
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-sm">{w.name}</p>
                              <StarRating rating={w.rating} />
                              <p className="text-[10px] text-gray-400 mt-0.5">{w.jobs.toLocaleString()} jobs</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 hidden md:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {w.skills.map((s) => {
                              const meta = SKILL_META[s];
                              const SIcon = meta?.Icon;
                              return (
                                <span key={s} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta?.bg ?? "bg-gray-100 border-gray-200 text-gray-600"} ${meta?.color ?? ""}`}>
                                  {SIcon && <SIcon style={{ fontSize: 10 }} />}
                                  {s}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-gray-500">{w.city} · {w.pincode}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}>
                            <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                            {style.label}
                          </span>
                          <p className="text-[10px] text-gray-400 mt-0.5">{w.idType}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setSelectedId(selectedId === w.id ? null : w.id)}
                              className={clsx("p-1.5 rounded-lg transition-colors", selectedId === w.id ? "bg-indigo-100 text-indigo-600" : "hover:bg-gray-100 text-gray-400 hover:text-indigo-600")}
                            >
                              <VisibilityIcon style={{ fontSize: 15 }} />
                            </button>
                            {w.kycStatus === "PENDING" && (
                              <>
                                <button onClick={() => setConfirmAction({ id: w.id, action: "VERIFIED" })} className="p-1.5 rounded-lg hover:bg-emerald-50 text-gray-400 hover:text-emerald-600 transition-colors">
                                  <CheckCircleIcon style={{ fontSize: 15 }} />
                                </button>
                                <button onClick={() => setConfirmAction({ id: w.id, action: "REJECTED" })} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                                  <CancelIcon style={{ fontSize: 15 }} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map((w) => {
                const style = KYC_STYLE[w.kycStatus as KYCStatus];
                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedId(selectedId === w.id ? null : w.id)}
                    className={clsx("bg-white border rounded-2xl p-4 cursor-pointer transition-all hover:shadow-md", selectedId === w.id ? "border-indigo-300 shadow-md bg-indigo-50/30" : "border-gray-200 hover:border-gray-300")}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${w.gradient} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white text-sm font-black">{w.initials}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900">{w.name}</p>
                        <StarRating rating={w.rating} />
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}>
                        <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                        {w.kycStatus}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {w.skills.map((s) => {
                        const meta = SKILL_META[s];
                        return (
                          <span key={s} className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta?.bg ?? ""} ${meta?.color ?? ""}`}>{s}</span>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{w.city}</span>
                      <span>{w.jobs.toLocaleString()} jobs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* KYC Detail Panel */}
        {selected && (
          <div className="lg:col-span-2 animate-slide-up">
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden sticky top-20">
              {/* Panel header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-sm font-bold text-gray-900">KYC Review</h3>
                <button onClick={() => setSelectedId(null)} className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 transition-colors">
                  <CloseIcon style={{ fontSize: 16 }} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Worker header */}
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selected.gradient} flex items-center justify-center`}>
                    <span className="text-white text-sm font-black">{selected.initials}</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{selected.name}</p>
                    <StarRating rating={selected.rating} />
                    <p className="text-xs text-gray-400 mt-0.5">{selected.jobs.toLocaleString()} completed jobs</p>
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { Icon: PhoneIcon,       label: "Phone",     value: selected.phone },
                    { Icon: LocationOnIcon,  label: "Location",  value: `${selected.city} · ${selected.pincode}` },
                    { Icon: BadgeIcon,       label: "ID Type",   value: selected.idType },
                    { Icon: CalendarTodayIcon, label: "Submitted", value: selected.submittedAt },
                  ].map(({ Icon, label, value }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="text-gray-400" style={{ fontSize: 12 }} />
                        <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{label}</span>
                      </div>
                      <p className="text-xs font-bold text-gray-900">{value}</p>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.skills.map((s) => {
                      const meta = SKILL_META[s];
                      const SIcon = meta?.Icon;
                      return (
                        <span key={s} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${meta?.bg ?? ""} ${meta?.color ?? ""}`}>
                          {SIcon && <SIcon style={{ fontSize: 11 }} />}
                          {s}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Document placeholders */}
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Documents</p>
                  <div className="space-y-2">
                    <div className="border-2 border-dashed border-gray-200 rounded-xl h-28 flex flex-col items-center justify-center text-gray-400 hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors cursor-pointer">
                      <BadgeIcon style={{ fontSize: 24 }} className="mb-1 opacity-40" />
                      <p className="text-xs font-semibold">Government ID</p>
                      <p className="text-[10px]">{selected.idType} Document</p>
                    </div>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl h-20 flex flex-col items-center justify-center text-gray-400 hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors cursor-pointer">
                      <p className="text-xs font-semibold">Selfie Verification</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {selected.kycStatus === "PENDING" ? (
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => updateKYC(selected.id, "VERIFIED")}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors"
                    >
                      <CheckCircleIcon style={{ fontSize: 15 }} />
                      Approve KYC
                    </button>
                    <button
                      onClick={() => updateKYC(selected.id, "REJECTED")}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-xl transition-colors"
                    >
                      <CancelIcon style={{ fontSize: 15 }} />
                      Reject
                    </button>
                  </div>
                ) : (
                  <div className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border ${KYC_STYLE[selected.kycStatus as KYCStatus].badge}`}>
                    <span className={`w-2 h-2 rounded-full ${KYC_STYLE[selected.kycStatus as KYCStatus].dot}`} />
                    KYC {selected.kycStatus}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      {confirmAction && (() => {
        const worker = workers.find((w) => w.id === confirmAction.id);
        const isApprove = confirmAction.action === "VERIFIED";
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setConfirmAction(null)} />
            <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in border border-gray-200">
              <div className={`w-12 h-12 rounded-xl ${isApprove ? "bg-emerald-50" : "bg-red-50"} flex items-center justify-center mb-4 mx-auto`}>
                {isApprove ? <CheckCircleIcon className="text-emerald-600" /> : <CancelIcon className="text-red-500" />}
              </div>
              <h3 className="text-base font-bold text-gray-900 text-center">{isApprove ? "Approve KYC?" : "Reject KYC?"}</h3>
              <p className="text-sm text-gray-500 text-center mt-1 mb-5">
                This will mark <strong>{worker?.name}</strong>&apos;s KYC as <strong>{confirmAction.action}</strong>.
              </p>
              <div className="flex gap-2">
                <button onClick={() => setConfirmAction(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={() => updateKYC(confirmAction.id, confirmAction.action)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-colors ${isApprove ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-500 hover:bg-red-600"}`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
