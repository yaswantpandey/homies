"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import BuildIcon from "@mui/icons-material/Build";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import { clsx } from "clsx";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import { BookingList, BookingRow, bookingRow } from "@/lib/admin-bookings";
import { rankTechniciansForBooking } from "@/lib/dispatch-matching";
import { useWindowedList } from "@/lib/use-windowed-list";
import { formatCsvCell } from "@/lib/security";

const STATUSES = [
  "ALL",
  "BOOKING_CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "JOB_STARTED",
  "JOB_COMPLETED",
  "PAYMENT_SETTLED",
  "DISPUTE",
] as const;

const FILTER_PILL_STATUSES = [
  "BOOKING_CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "JOB_STARTED",
  "JOB_COMPLETED",
  "PAYMENT_SETTLED",
  "DISPUTE",
] as const;

const STATUS_STYLE: Record<string, { badge: string; dot: string; label: string }> = {
  BOOKING_CONFIRMED: {
    badge: "bg-primary-tint text-primary border-primary/25",
    dot: "bg-primary",
    label: "Confirmed",
  },
  TECHNICIAN_ASSIGNED: {
    badge: "bg-primary-tint text-primary border-primary/35",
    dot: "bg-primary",
    label: "Assigned",
  },
  ON_THE_WAY: {
    badge: "bg-accent-amber-light text-ink border-[#F4B544]/40",
    dot: "bg-[#F4B544]",
    label: "On The Way",
  },
  JOB_STARTED: {
    badge: "bg-primary/15 text-primary border-primary/35",
    dot: "bg-primary",
    label: "In Progress",
  },
  JOB_COMPLETED: {
    badge: "bg-emerald-500/15 text-status-success border-emerald-500/30",
    dot: "bg-emerald-500",
    label: "Completed",
  },
  PAYMENT_SETTLED: {
    badge: "bg-elevated text-ink-secondary border-line",
    dot: "bg-ink-muted",
    label: "Settled",
  },
  DISPUTE: {
    badge: "bg-accent-red-light text-accent-red border-accent-red/30",
    dot: "bg-accent-red",
    label: "Dispute",
  },
};

const AVATAR_GRADIENTS = [
  "from-[#0F766E] to-[#115E59]",
  "from-[#0D9488] to-[#0F766E]",
  "from-[#14B8A6] to-[#0F766E]",
  "from-[#115E59] to-[#134E4A]",
];

type BookingStatus = (typeof STATUSES)[number];

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{
    bookingId: string;
    expectedUpdatedAt: string | null;
    status: string;
    workerId: string;
    totalAmount: string;
    adminNote: string;
  } | null>(null);
  const [savingBooking, setSavingBooking] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const initialQueryRef = useRef<string | null>(null);
  const autoExpandedRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get("status");
    if (statusParam && (STATUSES as readonly string[]).includes(statusParam)) {
      setStatusFilter(statusParam as BookingStatus);
    }
    const queryParam = params.get("q");
    if (queryParam) {
      setSearch(queryParam);
      initialQueryRef.current = queryParam;
    }
  }, []);

  const {
    data,
    loading: refreshing,
    error,
    reload: handleRefresh,
  } = useAdminData<BookingList>("bookings?limit=100", 30000);
  const verifiedWorkersQuery = useAdminData<{
    workers: Array<{
      id: string;
      name: string;
      primaryCategory?: string;
      categories?: string[];
      skills?: string[];
      subskills?: string[];
      servicePincodes?: string[];
      pincode?: string;
      isAvailable?: boolean;
      jobs?: number;
      rating?: number;
    }>;
  }>("workers?status=VERIFIED");
  const verifiedWorkers = verifiedWorkersQuery.data?.workers ?? [];
  const bookings = useMemo(() => data?.bookings.map(bookingRow) ?? [], [data]);

  useEffect(() => {
    if (autoExpandedRef.current || !initialQueryRef.current || bookings.length === 0) return;
    const match = bookings.find((b) => b.id === initialQueryRef.current);
    if (match) {
      autoExpandedRef.current = true;
      setExpandedId(match.id);
      setDraft({
        bookingId: match.id,
        expectedUpdatedAt: match.updatedAt,
        status: match.status,
        workerId: match.workerId || "",
        totalAmount: String(match.amount),
        adminNote: match.adminNote || "",
      });
    }
  }, [bookings]);

  const q = search.trim().toLowerCase();
  const filtered = bookings.filter((b) => {
    const matchSearch =
      !q ||
      b.customer.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.service.toLowerCase().includes(q) ||
      b.worker.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.pincode.includes(q) ||
      b.phone.toLowerCase().includes(q);
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const {
    containerRef: tableRef,
    visibleItems: visibleBookings,
    topPaddingPx: tableTopPx,
    bottomPaddingPx: tableBottomPx,
  } = useWindowedList(filtered, { itemHeight: 62, columns: 1, overscanRows: 5, threshold: 30 });

  const statusCounts = STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] =
      s === "ALL" ? bookings.length : bookings.filter((b) => b.status === s).length;
    return acc;
  }, {});

  function handleCopyId(id: string) {
    navigator.clipboard?.writeText(id).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  }

  function toggleExpand(b: (typeof bookings)[number]) {
    if (expandedId === b.id) {
      setExpandedId(null);
      setDraft(null);
      return;
    }
    setExpandedId(b.id);
    setSaveMessage(null);
    setDraft({
      bookingId: b.id,
      expectedUpdatedAt: b.updatedAt,
      status: b.status,
      workerId: b.workerId || "",
      totalAmount: String(b.amount),
      adminNote: b.adminNote || "",
    });
  }

  async function saveBookingManage(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || savingBooking) return;
    const amt = Number(draft.totalAmount);
    if (!Number.isFinite(amt) || amt < 0 || amt > 1000000) {
      setSaveMessage({ ok: false, text: "Amount must be between ₹0 and ₹10,00,000." });
      return;
    }
    setSavingBooking(true);
    setSaveMessage(null);
    try {
      await adminRequest("bookings", {
        method: "PATCH",
        body: JSON.stringify({
          bookingId: draft.bookingId,
          expectedUpdatedAt: draft.expectedUpdatedAt,
          status: draft.status,
          workerId: draft.workerId,
          totalAmount: amt,
          adminNote: draft.adminNote,
        }),
      });
      setSaveMessage({ ok: true, text: `Updated booking ${draft.bookingId}.` });
      setDraft(null);
      setExpandedId(null);
      handleRefresh();
    } catch (err) {
      setSaveMessage({
        ok: false,
        text: err instanceof Error ? err.message : "Could not update booking.",
      });
    } finally {
      setSavingBooking(false);
    }
  }

  async function handleAutoAssignNearby(b: (typeof bookings)[number]) {
    if (savingBooking) return;
    setSavingBooking(true);
    setSaveMessage(null);
    try {
      const res = await adminRequest<{
        booking?: BookingRow;
        dispatch?: { reasonLabel?: string };
      }>("bookings", {
        method: "PATCH",
        body: JSON.stringify({
          bookingId: b.id,
          expectedUpdatedAt: b.updatedAt,
          autoAssign: true,
        }),
      });
      const assignedName = res.booking?.workerName || "nearby technician";
      setSaveMessage({
        ok: true,
        text: `Auto-assigned to ${assignedName}${
          res.dispatch?.reasonLabel ? ` (${res.dispatch.reasonLabel})` : ""
        }.`,
      });
      setDraft(null);
      setExpandedId(null);
      handleRefresh();
    } catch (err) {
      setSaveMessage({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : "No nearby verified technician available to auto-assign.",
      });
    } finally {
      setSavingBooking(false);
    }
  }

  function exportBookingsCsv() {
    const header = [
      "Booking ID",
      "Customer",
      "Customer Phone",
      "Technician",
      "Service",
      "City",
      "PIN Code",
      "Status",
      "Amount (INR)",
      "Scheduled",
    ];
    const rows = filtered.map((b) =>
      [
        b.id,
        b.customer,
        b.phone,
        b.worker,
        b.service,
        b.city,
        b.pincode,
        b.status,
        b.amount,
        b.scheduledAt,
      ]
        .map(formatCsvCell)
        .join(",")
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([[header.join(","), ...rows].join("\r\n")], { type: "text/csv" })
    );
    link.download = "homies-bookings.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="space-y-5 text-ink">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Bookings
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            {bookings.length} recent bookings (up to 100)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!filtered.length}
            onClick={exportBookingsCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-line rounded-xl text-xs sm:text-sm font-semibold text-ink hover:border-primary/40 bg-surface transition-all disabled:opacity-50 cursor-pointer"
          >
            <DownloadIcon fontSize="small" className="text-primary" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className={clsx(
              "flex items-center gap-2 px-3.5 py-2 border border-line rounded-xl text-xs sm:text-sm font-semibold text-ink hover:border-primary/40 bg-surface transition-all cursor-pointer",
              refreshing && "opacity-60"
            )}
          >
            <RefreshIcon
              fontSize="small"
              className={clsx("text-primary", refreshing && "animate-spin")}
            />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button type="button" onClick={handleRefresh} className="underline font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Status quick-count pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={clsx(
            "flex flex-col items-center px-3 py-2.5 rounded-xl border text-center transition-all hover:shadow-card cursor-pointer",
            statusFilter === "ALL"
              ? "bg-primary-tint text-primary border-primary/35 shadow-xs"
              : "bg-surface border-line text-ink-secondary hover:border-primary/40"
          )}
        >
          <span className="text-lg font-extrabold text-ink leading-none">
            {statusCounts.ALL}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wide mt-1 leading-tight">
            All
          </span>
        </button>

        {FILTER_PILL_STATUSES.map((s) => {
          const style = STATUS_STYLE[s];
          const active = statusFilter === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(active ? "ALL" : s)}
              className={clsx(
                "flex flex-col items-center px-3 py-2.5 rounded-xl border text-center transition-all hover:shadow-card cursor-pointer",
                active
                  ? style.badge + " shadow-xs"
                  : "bg-surface border-line text-ink-secondary hover:border-primary/40"
              )}
            >
              <span className="text-lg font-extrabold text-ink leading-none">
                {statusCounts[s]}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wide mt-1 leading-tight">
                {style.label}
              </span>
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
          placeholder="Search by booking ID, customer, technician, service, area, or PIN..."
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

      {/* Table */}
      <div ref={tableRef} className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between bg-elevated/60">
          <p className="text-sm font-bold text-ink">{filtered.length} Booking(s)</p>
          <span className="text-xs text-ink-secondary font-medium">
            Auto-refreshes every 30s
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                {[
                  "Customer",
                  "Technician",
                  "Service",
                  "City",
                  "Amount",
                  "Status",
                  "Scheduled",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-[10px] font-bold text-ink-secondary uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {refreshing && bookings.length === 0
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="h-4 bg-elevated rounded w-full" />
                      </td>
                    </tr>
                  ))
                : (
                  <>
                    {tableTopPx > 0 && (
                      <tr aria-hidden="true">
                        <td colSpan={8} style={{ height: tableTopPx, padding: 0 }} />
                      </tr>
                    )}
                    {visibleBookings.map((b, i) => {
                    const style = STATUS_STYLE[b.status] ?? {
                      badge: "bg-elevated text-ink-secondary border-line",
                      dot: "bg-ink-muted",
                      label: b.status,
                    };
                    const isExpanded = expandedId === b.id;
                    return (
                      <React.Fragment key={b.id}>
                        <tr className="hover:bg-elevated/50 transition-colors">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]} flex items-center justify-center flex-shrink-0`}
                              >
                                <span className="text-white text-[10px] font-black">
                                  {b.initials}
                                </span>
                              </div>
                              <div>
                                <p className="font-semibold text-ink text-xs">
                                  {b.customer}
                                </p>
                                <p className="text-[10px] text-ink-secondary font-mono">
                                  {b.id}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-ink-secondary whitespace-nowrap">
                            {b.worker}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-ink whitespace-nowrap">
                            {b.service}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-ink-secondary whitespace-nowrap">
                            {b.city}
                            {b.pincode ? ` · ${b.pincode}` : ""}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-xs text-ink">
                            ₹{b.amount.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}
                            >
                              <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                              {style.label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-[10px] text-ink-secondary whitespace-nowrap font-mono">
                            {b.scheduledAt}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              aria-label="Inspect booking details"
                              onClick={() => toggleExpand(b)}
                              className={clsx(
                                "p-1.5 rounded-lg transition-colors cursor-pointer",
                                isExpanded
                                  ? "bg-primary-tint text-primary"
                                  : "hover:bg-elevated text-ink-secondary hover:text-primary"
                              )}
                            >
                              <OpenInNewIcon style={{ fontSize: 14 }} />
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-primary-tint/35 border-b border-primary/20">
                            <td colSpan={8} className="px-6 py-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-mono text-ink-secondary">
                                    ID: {b.id}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyId(b.id)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-line bg-surface text-[10px] font-semibold text-ink hover:border-primary/40 cursor-pointer"
                                  >
                                    <ContentCopyIcon style={{ fontSize: 11 }} />
                                    {copiedId === b.id ? "Copied" : "Copy ID"}
                                  </button>
                                </div>
                                {b.mapUrl && (
                                  <a
                                    className="inline-block text-xs sm:text-sm font-bold text-primary hover:underline"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    href={b.mapUrl}
                                  >
                                    View service pin on OpenStreetMap →
                                  </a>
                                )}
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs animate-fade-in">
                                {[
                                  {
                                    Icon: PersonIcon,
                                    label: "Customer",
                                    value: `${b.customer} · ${b.phone}`,
                                  },
                                  {
                                    Icon: BuildIcon,
                                    label: "Technician",
                                    value: b.workerPhone
                                      ? `${b.worker} · ${b.workerPhone}`
                                      : b.worker,
                                  },
                                  {
                                    Icon: LocationOnIcon,
                                    label: "Address",
                                    value: b.fullAddress,
                                  },
                                  {
                                    Icon: CalendarTodayIcon,
                                    label: "Scheduled",
                                    value: b.scheduledAt,
                                  },
                                  {
                                    Icon: BuildIcon,
                                    label: "Payment",
                                    value:
                                      b.paymentMethod && b.paymentMethod !== "CASH"
                                        ? b.paymentMethod
                                        : "Cash After Service",
                                  },
                                ].map(({ Icon, label, value }) => (
                                  <div key={label} className="flex items-start gap-2">
                                    <div className="w-6 h-6 bg-surface rounded-lg flex items-center justify-center flex-shrink-0 border border-line">
                                      <Icon
                                        className="text-primary"
                                        style={{ fontSize: 12 }}
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-ink-secondary font-medium">
                                        {label}
                                      </p>
                                      <p className="font-semibold text-ink mt-0.5 break-words">
                                        {value}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {b.notes && (
                                <div className="rounded-xl bg-surface/80 border border-line px-3 py-2 text-xs text-ink-secondary">
                                  <strong className="text-ink">Customer Notes:</strong> {b.notes}
                                </div>
                              )}

                              {draft && draft.bookingId === b.id && (() => {
                                const rankedWorkers = rankTechniciansForBooking(
                                  {
                                    category: b.category,
                                    pincode: b.pincode,
                                    latitude: b.latitude,
                                    longitude: b.longitude,
                                  },
                                  verifiedWorkers.map((w) => ({
                                    id: w.id,
                                    name: w.name,
                                    kycStatus: "VERIFIED",
                                    isAvailable: w.isAvailable,
                                    primaryCategory: w.primaryCategory,
                                    categories: w.categories,
                                    skills: w.skills,
                                    subskills: w.subskills,
                                    servicePincodes:
                                      w.servicePincodes ?? (w.pincode ? [w.pincode] : []),
                                    pincode: w.pincode,
                                    jobs: w.jobs,
                                    rating: w.rating,
                                  }))
                                );
                                return (
                                <form
                                  onSubmit={saveBookingManage}
                                  className="rounded-2xl bg-surface border border-line p-4 space-y-3"
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <p className="text-xs font-extrabold text-ink">
                                      Manage Booking &amp; Dispatch
                                    </p>
                                    {saveMessage && (
                                      <span
                                        className={clsx(
                                          "text-[11px] font-bold",
                                          saveMessage.ok ? "text-primary" : "text-accent-red"
                                        )}
                                      >
                                        {saveMessage.text}
                                      </span>
                                    )}
                                  </div>
                                  {!b.workerId && b.status === "BOOKING_CONFIRMED" && (
                                    <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 dark:bg-amber-950/20 px-3 py-2 text-[11px] font-semibold text-ink">
                                      Awaiting admin dispatch — no verified online technician matched automatically in this service zone. Pick a ranked technician below or retry Auto-Assign Nearby.
                                    </div>
                                  )}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                                    <div>
                                      <label className="block font-bold text-ink-secondary mb-1">
                                        Lifecycle Status
                                      </label>
                                      <select
                                        value={draft.status}
                                        onChange={(e) =>
                                          setDraft({ ...draft, status: e.target.value })
                                        }
                                        className="w-full px-2.5 py-1.5 rounded-lg bg-canvas border border-line font-semibold text-ink"
                                      >
                                        {FILTER_PILL_STATUSES.map((st) => (
                                          <option key={st} value={st}>
                                            {STATUS_STYLE[st]?.label ?? st}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block font-bold text-ink-secondary mb-1">
                                        Assign Verified Technician
                                      </label>
                                      <select
                                        value={draft.workerId}
                                        onChange={(e) =>
                                          setDraft({
                                            ...draft,
                                            workerId: e.target.value,
                                            status: ["BOOKING_CONFIRMED", "TECHNICIAN_ASSIGNED"].includes(draft.status)
                                              ? (e.target.value ? "TECHNICIAN_ASSIGNED" : "BOOKING_CONFIRMED")
                                              : draft.status,
                                          })
                                        }
                                        className="w-full px-2.5 py-1.5 rounded-lg bg-canvas border border-line font-semibold text-ink"
                                      >
                                        <option value="">Unassigned</option>
                                        {rankedWorkers.map((match) => (
                                          <option key={match.worker.id} value={match.worker.id}>
                                            {match.worker.name} — {match.reasonLabel}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block font-bold text-ink-secondary mb-1">
                                        Bill Amount (₹)
                                      </label>
                                      <input
                                        type="number"
                                        min={0}
                                        max={1000000}
                                        value={draft.totalAmount}
                                        onChange={(e) =>
                                          setDraft({ ...draft, totalAmount: e.target.value })
                                        }
                                        className="w-full px-2.5 py-1.5 rounded-lg bg-canvas border border-line font-bold text-ink"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-ink-secondary mb-1">
                                        Admin / Resolution Note
                                      </label>
                                      <input
                                        value={draft.adminNote}
                                        onChange={(e) =>
                                          setDraft({ ...draft, adminNote: e.target.value })
                                        }
                                        placeholder="Slot or dispute note..."
                                        className="w-full px-2.5 py-1.5 rounded-lg bg-canvas border border-line text-ink"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-end gap-2 flex-wrap">
                                    {(!b.workerId || b.status === "BOOKING_CONFIRMED") && (
                                      <button
                                        type="button"
                                        disabled={savingBooking}
                                        onClick={() => handleAutoAssignNearby(b)}
                                        className="px-3.5 py-1.5 rounded-xl bg-elevated hover:bg-primary-tint border border-line text-ink text-xs font-bold cursor-pointer disabled:opacity-60"
                                      >
                                        Auto-Assign Nearby
                                      </button>
                                    )}
                                    <button
                                      type="submit"
                                      disabled={savingBooking}
                                      className="px-4 py-1.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                                    >
                                      {savingBooking ? "Saving…" : "Save Booking Update"}
                                    </button>
                                  </div>
                                </form>
                                );
                              })()}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                    {tableBottomPx > 0 && (
                      <tr aria-hidden="true">
                        <td colSpan={8} style={{ height: tableBottomPx, padding: 0 }} />
                      </tr>
                    )}
                  </>
                )}
              {!refreshing && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-14 text-ink-secondary">
                    <SearchIcon
                      style={{ fontSize: 32 }}
                      className="mb-2 mx-auto opacity-30"
                    />
                    <p className="text-sm font-semibold text-ink">
                      {error ? "Bookings unavailable" : "No bookings found"}
                    </p>
                    <p className="text-xs mt-1">
                      Try adjusting your search or status filter
                    </p>
                    {(search || statusFilter !== "ALL") && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("ALL");
                        }}
                        className="mt-3 px-3 py-1.5 rounded-lg bg-primary-tint text-primary text-xs font-bold hover:opacity-90 cursor-pointer"
                      >
                        Clear filters
                      </button>
                    )}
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
