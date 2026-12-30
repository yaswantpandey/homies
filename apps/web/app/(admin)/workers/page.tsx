"use client";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import React, { useEffect, useState } from "react";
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
import RefreshIcon from "@mui/icons-material/Refresh";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import DescriptionIcon from "@mui/icons-material/Description";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import BuildIcon from "@mui/icons-material/Build";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import { clsx } from "clsx";

const SKILL_META: Record<string, { Icon: React.ElementType }> = {
  electrical: { Icon: ElectricBoltIcon },
  plumbing: { Icon: PlumbingIcon },
  cleaning: { Icon: CleaningServicesIcon },
  appliances: { Icon: ElectricBoltIcon },
  carpentry: { Icon: BuildIcon },
  painting: { Icon: FormatPaintIcon },
};

type Worker = {
  id: string;
  partnerRef?: string;
  name: string;
  phone: string;
  city: string;
  pincode: string;
  idType: string;
  primaryCategory?: string;
  categories?: string[];
  skills: string[];
  subskills?: string[];
  areas?: string[];
  servicePincodes?: string[];
  experience?: string;
  aadhaarLast4?: string;
  panMasked?: string;
  bankLast4?: string;
  ifscCode?: string;
  upiId?: string;
  aadhaarDocName?: string;
  aadhaarDocUrl?: string;
  panDocName?: string;
  panDocUrl?: string;
  isAvailable?: boolean;
  kycReviewedBy?: string;
  kycReviewedAt?: string;
  jobs: number;
  rating: number;
  submittedAt: string;
  kycStatus: KYCStatus;
};

type KYCStatus = "PENDING" | "VERIFIED" | "REJECTED";
type ViewMode = "table" | "cards";

const VALID_FILTERS = new Set<string>(["ALL", "PENDING", "VERIFIED", "REJECTED"]);

const KYC_STYLE: Record<KYCStatus, { badge: string; dot: string; label: string }> = {
  PENDING: {
    badge: "bg-accent-amber-light text-status-warning border-[#F4B544]/40",
    dot: "bg-[#F4B544]",
    label: "Pending Review",
  },
  VERIFIED: {
    badge: "bg-primary-tint text-primary border-primary/30",
    dot: "bg-primary",
    label: "Verified",
  },
  REJECTED: {
    badge: "bg-accent-red-light text-accent-red border-accent-red/30",
    dot: "bg-accent-red",
    label: "Rejected",
  },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <StarIcon
          key={s}
          style={{ fontSize: 11 }}
          className={s <= Math.round(rating) ? "text-accent" : "text-line"}
        />
      ))}
      <span className="text-[10px] font-bold text-ink-secondary ml-0.5">
        {rating}
      </span>
    </div>
  );
}

export default function WorkersPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<KYCStatus | "ALL">("ALL");
  const { data, error, loading, reload } = useAdminData<{ workers: Worker[] }>("workers");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    action: KYCStatus;
  } | null>(null);

  useEffect(() => {
    const statusParam = new URLSearchParams(window.location.search).get("status");
    if (statusParam && VALID_FILTERS.has(statusParam)) {
      setFilterStatus(statusParam as KYCStatus | "ALL");
    }
  }, []);

  useEffect(() => {
    if (!confirmAction) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) setConfirmAction(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmAction, saving]);

  const workers = (data?.workers ?? []).map((w) => ({
    ...w,
    initials: w.name.slice(0, 2).toUpperCase(),
  }));

  const q = search.trim().toLowerCase();
  const filtered = workers.filter((w) => {
    const matchSearch =
      !q ||
      w.name.toLowerCase().includes(q) ||
      w.phone.includes(q) ||
      (w.partnerRef || "").toLowerCase().includes(q) ||
      w.city.toLowerCase().includes(q);
    const matchStatus = filterStatus === "ALL" || w.kycStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const updateKYC = async (workerId: string, kycStatus: KYCStatus) => {
    if (saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await adminRequest("workers", {
        method: "PATCH",
        body: JSON.stringify({ workerId, kycStatus }),
      });
      setConfirmAction(null);
      reload();
    } catch {
      setSaveError("Worker status could not be saved. Please retry.");
    } finally {
      setSaving(false);
    }
  };

  const selected = workers.find((w) => w.id === selectedId);

  const summaryItems = [
    {
      label: "Pending Review",
      key: "PENDING" as KYCStatus,
      activeClass: "bg-accent-amber-light border-[#F4B544]/40",
      dotClass: "bg-[#F4B544]",
    },
    {
      label: "Verified",
      key: "VERIFIED" as KYCStatus,
      activeClass: "bg-primary-tint border-primary/40",
      dotClass: "bg-primary",
    },
    {
      label: "Rejected",
      key: "REJECTED" as KYCStatus,
      activeClass: "bg-accent-red-light border-accent-red/40",
      dotClass: "bg-accent-red",
    },
  ];

  return (
    <div className="space-y-5 text-ink">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Workers &amp; KYC
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            {workers.length} technicians shown (up to 100)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-line rounded-xl text-xs sm:text-sm font-semibold text-ink hover:border-primary/40 bg-surface transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshIcon fontSize="small" className={clsx("text-primary", loading && "animate-spin")} />
            Refresh
          </button>
          <div className="flex items-center bg-elevated rounded-xl p-1 border border-line">
            <button
              type="button"
              aria-label="Table view"
              onClick={() => setViewMode("table")}
              className={clsx(
                "p-1.5 rounded-lg transition-all cursor-pointer",
                viewMode === "table"
                  ? "bg-surface shadow-xs text-primary"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              <TableRowsIcon style={{ fontSize: 16 }} />
            </button>
            <button
              type="button"
              aria-label="Cards view"
              onClick={() => setViewMode("cards")}
              className={clsx(
                "p-1.5 rounded-lg transition-all cursor-pointer",
                viewMode === "cards"
                  ? "bg-surface shadow-xs text-primary"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              <GridViewIcon style={{ fontSize: 16 }} />
            </button>
          </div>
        </div>
      </div>

      {(error || saveError) && (
        <div
          role="alert"
          className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red flex items-center justify-between gap-3"
        >
          <span>{error || saveError}</span>
          <button
            type="button"
            onClick={reload}
            className="underline font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KYC Summary */}
      <div className="grid grid-cols-3 gap-3">
        {summaryItems.map((s) => {
          const active = filterStatus === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setFilterStatus(active ? "ALL" : s.key)}
              className={clsx(
                "flex items-center justify-between p-3 sm:p-4 rounded-2xl border transition-all hover:shadow-card cursor-pointer",
                active
                  ? s.activeClass + " shadow-xs"
                  : "bg-surface border-line hover:border-primary/40"
              )}
            >
              <div className="text-left min-w-0">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-ink">
                  {workers.filter((w) => w.kycStatus === s.key).length}
                </p>
                <p className="text-[11px] sm:text-xs font-semibold text-ink-secondary mt-0.5 truncate">
                  {s.label}
                </p>
              </div>
              <div
                className={`w-2 h-2 rounded-full shrink-0 ${active ? s.dotClass : "bg-line"}`}
              />
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <SearchIcon
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary"
          fontSize="small"
        />
        <input
          type="text"
          placeholder="Search by name, phone, partner ref, or area..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-9 py-2.5 border border-line rounded-xl text-sm bg-surface text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary transition-all"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink cursor-pointer"
          >
            <CloseIcon style={{ fontSize: 16 }} />
          </button>
        )}
      </div>

      <div className={clsx("grid grid-cols-1 gap-6", selected ? "lg:grid-cols-5" : "")}>
        {/* Workers List */}
        <div className={selected ? "lg:col-span-3" : ""}>
          {viewMode === "table" ? (
            <div className="bg-surface border border-line rounded-2xl overflow-x-auto shadow-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-elevated/60">
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider">
                      Worker
                    </th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider hidden md:table-cell">
                      Skills
                    </th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider hidden lg:table-cell">
                      Location
                    </th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider">
                      KYC Status
                    </th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {loading && !data ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td colSpan={5} className="px-4 py-4">
                          <div className="h-4 bg-elevated rounded w-full" />
                        </td>
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-ink-secondary">
                        <p className="text-sm font-semibold text-ink">
                          {error ? "Workers unavailable" : "No matching workers"}
                        </p>
                        {(search || filterStatus !== "ALL") && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setFilterStatus("ALL");
                            }}
                            className="mt-2.5 px-3 py-1.5 rounded-lg bg-primary-tint text-primary text-xs font-bold cursor-pointer"
                          >
                            Clear filters
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((w) => {
                      const style = KYC_STYLE[w.kycStatus] ?? KYC_STYLE.PENDING;
                      return (
                        <tr
                          key={w.id}
                          className={clsx(
                            "transition-colors",
                            selectedId === w.id
                              ? "bg-primary-tint/35"
                              : "hover:bg-elevated/50"
                          )}
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#115E59] flex items-center justify-center flex-shrink-0">
                                <span className="text-white text-xs font-black">
                                  {w.initials}
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-ink text-sm">{w.name}</p>
                                <StarRating rating={w.rating} />
                                <p className="text-[10px] text-ink-secondary mt-0.5">
                                  {w.jobs.toLocaleString()} jobs
                                  {w.isAvailable ? " · Online" : ""}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 hidden md:table-cell">
                            <div className="flex flex-wrap gap-1">
                              {(w.categories && w.categories.length > 0 ? w.categories : w.skills)
                                .slice(0, 4)
                                .map((s) => {
                                  const SIcon = SKILL_META[s]?.Icon;
                                  return (
                                    <span
                                      key={s}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-primary-tint text-primary border-primary/20 capitalize"
                                    >
                                      {SIcon && <SIcon style={{ fontSize: 10 }} />}
                                      {s.replace("-", " ")}
                                    </span>
                                  );
                                })}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-ink-secondary">
                            {w.city} · {w.pincode}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}
                            >
                              <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                              {style.label}
                            </span>
                            <p className="text-[10px] text-ink-secondary mt-0.5">
                              {w.idType}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                aria-label="View worker"
                                onClick={() =>
                                  setSelectedId(selectedId === w.id ? null : w.id)
                                }
                                className={clsx(
                                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                                  selectedId === w.id
                                    ? "bg-primary-tint text-primary"
                                    : "hover:bg-elevated text-ink-secondary hover:text-primary"
                                )}
                              >
                                <VisibilityIcon style={{ fontSize: 15 }} />
                              </button>
                              {w.kycStatus !== "VERIFIED" && (
                                <button
                                  type="button"
                                  aria-label="Approve KYC"
                                  disabled={saving || loading}
                                  onClick={() =>
                                    setConfirmAction({ id: w.id, action: "VERIFIED" })
                                  }
                                  className="p-1.5 rounded-lg hover:bg-primary-tint text-ink-secondary hover:text-primary transition-colors cursor-pointer"
                                >
                                  <CheckCircleIcon style={{ fontSize: 15 }} />
                                </button>
                              )}
                              {w.kycStatus !== "REJECTED" && (
                                <button
                                  type="button"
                                  aria-label="Reject KYC"
                                  disabled={saving || loading}
                                  onClick={() =>
                                    setConfirmAction({ id: w.id, action: "REJECTED" })
                                  }
                                  className="p-1.5 rounded-lg hover:bg-accent-red-light text-ink-secondary hover:text-accent-red transition-colors cursor-pointer"
                                >
                                  <CancelIcon style={{ fontSize: 15 }} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-surface border border-line rounded-2xl p-10 text-center text-ink-secondary">
              <p className="text-sm font-semibold text-ink">
                {loading ? "Loading workers…" : error ? "Workers unavailable" : "No matching workers"}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map((w) => {
                const style = KYC_STYLE[w.kycStatus] ?? KYC_STYLE.PENDING;
                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedId(selectedId === w.id ? null : w.id)}
                    className={clsx(
                      "bg-surface border rounded-2xl p-4 cursor-pointer transition-all hover:shadow-card-hover",
                      selectedId === w.id
                        ? "border-primary/45 shadow-card bg-primary-tint/25"
                        : "border-line hover:border-primary/35"
                    )}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#115E59] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-black">
                          {w.initials}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-ink truncate">{w.name}</p>
                        <StarRating rating={w.rating} />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}
                      >
                        <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                        {w.kycStatus}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {w.skills.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-primary-tint text-primary border-primary/20 capitalize"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-ink-secondary">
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
            <div className="bg-surface border border-line rounded-2xl overflow-hidden sticky top-20 shadow-card">
              <div className="flex items-center justify-between px-5 py-4 border-b border-line bg-elevated/60">
                <div>
                  <h3 className="text-sm font-bold text-ink">KYC Review</h3>
                  {selected.partnerRef && (
                    <p className="text-[10px] font-mono text-ink-secondary">
                      {selected.partnerRef}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Close detail"
                  onClick={() => setSelectedId(null)}
                  className="p-1.5 rounded-lg hover:bg-surface text-ink-secondary transition-colors cursor-pointer"
                >
                  <CloseIcon style={{ fontSize: 16 }} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#115E59] flex items-center justify-center">
                    <span className="text-white text-sm font-black">
                      {selected.initials}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-ink">{selected.name}</p>
                      <span
                        className={clsx(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                          selected.isAvailable
                            ? "bg-emerald-500/15 text-status-success border-emerald-500/30"
                            : "bg-elevated text-ink-secondary border-line"
                        )}
                      >
                        {selected.isAvailable ? "Online" : "Offline"}
                      </span>
                    </div>
                    <StarRating rating={selected.rating} />
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {selected.jobs.toLocaleString()} jobs
                      {selected.experience ? ` · ${selected.experience} yrs exp` : ""}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { Icon: PhoneIcon, label: "Phone", value: selected.phone || "—" },
                    {
                      Icon: LocationOnIcon,
                      label: "Location",
                      value: `${selected.city || "Prayagraj"} · ${selected.pincode || "—"}`,
                    },
                    {
                      Icon: BadgeIcon,
                      label: "Masked ID",
                      value: [
                        selected.aadhaarLast4 ? `Aadhaar •••• ${selected.aadhaarLast4}` : "",
                        selected.panMasked ? `PAN ${selected.panMasked}` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || selected.idType,
                    },
                    {
                      Icon: CalendarTodayIcon,
                      label: "Submitted",
                      value: selected.submittedAt,
                    },
                    {
                      Icon: DescriptionIcon,
                      label: "KYC Docs",
                      value:
                        [selected.aadhaarDocName, selected.panDocName]
                          .filter(Boolean)
                          .join(", ") || "—",
                    },
                    {
                      Icon: AccountBalanceIcon,
                      label: "Payout",
                      value:
                        [
                          selected.upiId,
                          selected.bankLast4
                            ? `A/C •••• ${selected.bankLast4}${selected.ifscCode ? ` (${selected.ifscCode})` : ""}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" · ") || "—",
                    },
                  ].map(({ Icon, label, value }) => (
                    <div
                      key={label}
                      className="bg-elevated/60 rounded-xl p-3 border border-line"
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="text-primary" style={{ fontSize: 12 }} />
                        <span className="text-[10px] text-ink-secondary font-semibold uppercase tracking-wide">
                          {label}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-ink break-words">
                        {value}
                      </p>
                      {label === "KYC Docs" && (selected.aadhaarDocUrl || selected.panDocUrl) && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {selected.aadhaarDocUrl && (
                            <a
                              href={selected.aadhaarDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-tint text-primary text-[11px] font-bold hover:underline"
                            >
                              <VisibilityIcon style={{ fontSize: 12 }} /> Aadhaar
                            </a>
                          )}
                          {selected.panDocUrl && (
                            <a
                              href={selected.panDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-tint text-primary text-[11px] font-bold hover:underline"
                            >
                              <VisibilityIcon style={{ fontSize: 12 }} /> PAN
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {selected.areas && selected.areas.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-ink-secondary uppercase tracking-wider mb-1.5">
                      Service Areas
                    </p>
                    <p className="text-xs text-ink font-medium">
                      {selected.areas.join(", ")}
                    </p>
                  </div>
                )}

                {selected.categories && selected.categories.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-ink-secondary uppercase tracking-wider mb-2">
                      Job Roles ({selected.categories.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.categories.map((cat) => {
                        const CIcon = SKILL_META[cat]?.Icon;
                        return (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border bg-primary-tint text-primary border-primary/25 capitalize"
                          >
                            {CIcon && <CIcon style={{ fontSize: 12 }} />}
                            {cat.replace("-", " ")}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-[10px] font-bold text-ink-secondary uppercase tracking-wider mb-2">
                    Skills &amp; Sub-skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(selected.subskills && selected.subskills.length > 0
                      ? selected.subskills
                      : selected.skills
                    ).map((s) => {
                      const SIcon = SKILL_META[s]?.Icon;
                      return (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-elevated text-ink border-line capitalize"
                        >
                          {SIcon && <SIcon style={{ fontSize: 11 }} />}
                          {s}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {selected.kycReviewedAt && (
                  <p className="text-[11px] text-ink-secondary">
                    Last reviewed {new Date(selected.kycReviewedAt).toLocaleDateString("en-IN")}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  {selected.kycStatus !== "VERIFIED" && (
                    <button
                      type="button"
                      disabled={saving || loading}
                      onClick={() =>
                        setConfirmAction({ id: selected.id, action: "VERIFIED" })
                      }
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      <CheckCircleIcon style={{ fontSize: 15 }} />
                      {selected.kycStatus === "REJECTED" ? "Re-Approve KYC" : "Approve KYC"}
                    </button>
                  )}
                  {selected.kycStatus !== "REJECTED" && (
                    <button
                      type="button"
                      disabled={saving || loading}
                      onClick={() =>
                        setConfirmAction({ id: selected.id, action: "REJECTED" })
                      }
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-accent-red hover:opacity-90 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      <CancelIcon style={{ fontSize: 15 }} />
                      {selected.kycStatus === "VERIFIED" ? "Revoke / Reject" : "Reject"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      {confirmAction &&
        (() => {
          const worker = workers.find((w) => w.id === confirmAction.id);
          const isApprove = confirmAction.action === "VERIFIED";
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => {
                  if (!saving) setConfirmAction(null);
                }}
              />
              <div className="relative bg-surface rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in border border-line">
                <div
                  className={`w-12 h-12 rounded-xl ${isApprove ? "bg-primary-tint text-primary" : "bg-accent-red-light text-accent-red"} flex items-center justify-center mb-4 mx-auto`}
                >
                  {isApprove ? <CheckCircleIcon /> : <CancelIcon />}
                </div>
                <h3 className="text-base font-bold text-ink text-center">
                  {isApprove ? "Approve KYC?" : "Reject KYC?"}
                </h3>
                <p className="text-sm text-ink-secondary text-center mt-1 mb-5">
                  This will mark <strong className="text-ink">{worker?.name}</strong>
                  &apos;s KYC as <strong className="text-ink">{confirmAction.action}</strong>
                  {!isApprove ? " and set them offline." : "."}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setConfirmAction(null)}
                    className="flex-1 py-2.5 border border-line bg-elevated rounded-xl text-sm font-bold text-ink hover:border-primary/40 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving || loading}
                    onClick={() => updateKYC(confirmAction.id, confirmAction.action)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-colors cursor-pointer disabled:opacity-60 ${isApprove ? "bg-primary-cta hover:bg-primary-deep" : "bg-accent-red hover:opacity-90"}`}
                  >
                    {saving ? "Saving…" : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
