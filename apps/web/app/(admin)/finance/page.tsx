"use client";

import { useState } from "react";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAdminData } from "@/lib/admin-client";
import type { PlatformSettings } from "@/lib/admin-settings";
import { formatCsvCell } from "@/lib/security";
import { clsx } from "clsx";

type Finance = {
  summary: { amount: number; count: number };
  payments: {
    id: string;
    service: string;
    createdAt: string | null;
    amount: number;
  }[];
};

export default function FinancePage() {
  const { data, error, loading, reload } = useAdminData<Finance>("finance");
  const settingsData = useAdminData<{ settings: PlatformSettings }>("settings");
  const [search, setSearch] = useState("");
  const filtered =
    data?.payments.filter((p) =>
      (p.id + " " + p.service).toLowerCase().includes(search.trim().toLowerCase())
    ) ?? [];

  const commissionPct = Number(settingsData.data?.settings?.commission ?? 25);
  const avgTicket =
    data && data.summary.count > 0
      ? Math.round(data.summary.amount / data.summary.count)
      : 0;
  const estCommission = data
    ? Math.round((data.summary.amount * commissionPct) / 100)
    : 0;

  function exportCsv() {
    const rows = filtered.map((p) =>
      [p.id, p.service, p.createdAt || "", p.amount].map(formatCsvCell).join(",")
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [["Booking,Service,Created,Amount (INR)", ...rows].join("\r\n")],
        { type: "text/csv" }
      )
    );
    link.download = "settled-bookings.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="space-y-5 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Finance
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Settled booking ledger &amp; CSV exports
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:border-primary/40 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshIcon fontSize="small" className={clsx("text-primary", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            disabled={!filtered.length}
            onClick={exportCsv}
            className="rounded-xl bg-primary-cta hover:bg-primary-deep px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs disabled:opacity-50 transition-colors cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button type="button" onClick={reload} className="underline font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {loading && !data && (
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl border border-line bg-surface animate-pulse" />
          ))}
        </div>
      )}

      {data && (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#115E59] p-5 text-white shadow-card">
              <p className="text-xs sm:text-sm text-white/80 font-medium">
                Total settled revenue
              </p>
              <strong className="font-display text-2xl sm:text-3xl font-extrabold mt-1 block">
                ₹{data.summary.amount.toLocaleString("en-IN")}
              </strong>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <p className="text-xs sm:text-sm text-ink-secondary font-medium">
                Settled bookings
              </p>
              <strong className="font-display text-2xl sm:text-3xl font-extrabold text-ink mt-1 block">
                {data.summary.count.toLocaleString("en-IN")}
              </strong>
              <p className="text-[11px] text-ink-muted mt-1">
                Avg order ₹{avgTicket.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <p className="text-xs sm:text-sm text-ink-secondary font-medium">
                Est. platform cut ({commissionPct}%)
              </p>
              <strong className="font-display text-2xl sm:text-3xl font-extrabold text-primary mt-1 block">
                ₹{estCommission.toLocaleString("en-IN")}
              </strong>
              <p className="text-[11px] text-ink-muted mt-1">
                Partner net ₹{(data.summary.amount - estCommission).toLocaleString("en-IN")}
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
            <input
              className="mb-3 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
              placeholder="Search by booking ID or service"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <p className="mb-3 text-xs text-ink-secondary">
              Showing {filtered.length} of {data.summary.count} settlements. Search and export cover up to 100 records.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                    {["Booking", "Service", "Booked on", "Amount"].map((label) => (
                      <th className="p-3" key={label}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-elevated/40">
                      <td className="p-3 font-mono text-xs text-ink-secondary">
                        {p.id}
                      </td>
                      <td className="p-3 text-xs font-semibold text-ink">
                        {p.service}
                      </td>
                      <td className="p-3 text-xs text-ink-secondary">
                        {p.createdAt
                          ? new Date(p.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td className="p-3 text-xs font-extrabold text-primary">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!filtered.length && (
              <p className="py-5 text-center text-sm text-ink-secondary">
                No matching settlements.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
