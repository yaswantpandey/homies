"use client";

import Link from "next/link";
import BookOnline from "@mui/icons-material/BookOnline";
import Groups from "@mui/icons-material/Groups";
import Payments from "@mui/icons-material/Payments";
import PersonOutline from "@mui/icons-material/PersonOutline";
import VerifiedUser from "@mui/icons-material/VerifiedUser";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import CategoryIcon from "@mui/icons-material/Category";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import TuneIcon from "@mui/icons-material/Tune";
import { useAdminData } from "@/lib/admin-client";
import { BookingList, bookingRow } from "@/lib/admin-bookings";

type Stats = {
  totalBookings: number;
  activeBookings: number;
  unassignedBookings?: number;
  completedBookings: number;
  pendingKyc: number;
  totalWorkers: number;
  verifiedWorkers: number;
  totalRevenue: number;
  openDisputes: number;
  totalCustomers: number;
  totalServices?: number;
  totalCategories?: number;
};

type PendingWorkerPreview = {
  id: string;
  partnerRef?: string;
  name: string;
  primaryCategory?: string;
  city: string;
  pincode: string;
  idType: string;
  submittedAt: string;
};

export default function AdminDashboard() {
  const { data, error, reload, loading } = useAdminData<{ stats: Stats }>("stats");
  const recent = useAdminData<BookingList>("bookings?limit=100");
  const pending = useAdminData<{ workers: PendingWorkerPreview[] }>("workers?status=PENDING");
  const stats = data?.stats;
  const bookings = recent.data?.bookings.map(bookingRow) ?? [];
  const unassignedQueue = bookings.filter(
    (b) => b.status === "BOOKING_CONFIRMED" && !b.workerId
  );
  const pendingList = pending.data?.workers ?? [];
  const anyLoading = loading || recent.loading || pending.loading;

  const services = new Map<string, number>();
  for (const booking of bookings) {
    services.set(booking.service, (services.get(booking.service) ?? 0) + 1);
  }
  const popular = Array.from(services)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const metrics = stats && [
    {
      title: "Settled revenue",
      value: "₹" + stats.totalRevenue.toLocaleString("en-IN"),
      sub: "Cleared settlements",
      icon: Payments,
      tint: "bg-primary-tint text-primary",
      href: "/finance",
    },
    {
      title: "Active bookings",
      value: stats.activeBookings,
      sub: "Assigned to in-progress",
      icon: BookOnline,
      tint: "bg-primary-tint text-primary",
      href: "/bookings",
    },
    {
      title: "Needs dispatch",
      value: stats.unassignedBookings ?? unassignedQueue.length,
      sub: "Awaiting admin assignment",
      icon: ReportProblemOutlined,
      tint: "bg-accent-amber-light text-[#D99B26]",
      href: "/bookings?status=BOOKING_CONFIRMED",
    },
    {
      title: "Completed bookings",
      value: stats.completedBookings,
      sub: "Finished & settled",
      icon: BookOnline,
      tint: "bg-emerald-500/15 text-status-success",
      href: "/bookings?status=JOB_COMPLETED",
    },
    {
      title: "Registered customers",
      value: stats.totalCustomers,
      sub: "Customer CRM profiles",
      icon: PersonOutline,
      tint: "bg-primary-tint text-primary",
      href: "/users",
    },
    {
      title: "Pending KYC",
      value: stats.pendingKyc,
      sub: "Awaiting approval",
      icon: VerifiedUser,
      tint: "bg-accent-amber-light text-[#D99B26]",
      href: "/workers?status=PENDING",
    },
    {
      title: "Verified workers",
      value: stats.verifiedWorkers,
      sub: `of ${stats.totalWorkers.toLocaleString("en-IN")} registered`,
      icon: Groups,
      tint: "bg-emerald-500/15 text-status-success",
      href: "/workers?status=VERIFIED",
    },
    {
      title: "Open disputes",
      value: stats.openDisputes,
      sub: "Needs attention",
      icon: ReportProblemOutlined,
      tint: "bg-accent-red-light text-accent-red",
      href: "/bookings?status=DISPUTE",
    },
    {
      title: "Total bookings",
      value: stats.totalBookings,
      sub: "All-time volume",
      icon: BookOnline,
      tint: "bg-primary-tint text-primary",
      href: "/bookings",
    },
    {
      title: "Products & services",
      value: stats.totalServices ?? 0,
      sub: `${(stats.totalCategories ?? 0).toLocaleString("en-IN")} live categories`,
      icon: Inventory2Icon,
      tint: "bg-primary-tint text-primary",
      href: "/catalog",
    },
  ];

  const handleRefreshAll = () => {
    reload();
    recent.reload();
    pending.reload();
  };

  return (
    <div className="space-y-6 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Operations Dashboard
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Live bookings, technician KYC &amp; Prayagraj settlements
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-cta hover:bg-primary-deep px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          onClick={handleRefreshAll}
          disabled={anyLoading}
        >
          <RefreshIcon sx={{ fontSize: 16 }} className={anyLoading ? "animate-spin" : ""} />
          {anyLoading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button type="button" onClick={handleRefreshAll} className="underline font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Command Center Quick Management Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {[
          { label: "Products & Services", href: "/catalog", Icon: Inventory2Icon },
          { label: "Categories", href: "/categories", Icon: CategoryIcon },
          { label: "Pricing & Coupons", href: "/pricing", Icon: LocalOfferIcon },
          { label: "Customers & Users", href: "/users", Icon: PersonOutline },
          { label: "Bookings & Dispatch", href: "/bookings", Icon: BookOnline },
          { label: "Platform Settings", href: "/settings", Icon: TuneIcon },
        ].map(({ label, href, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 rounded-xl border border-line bg-surface hover:border-primary/40 hover:bg-primary-tint/35 px-3 py-2.5 text-xs font-bold text-ink shadow-card transition-all"
          >
            <Icon style={{ fontSize: 16 }} className="text-primary shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {metrics
          ? metrics.map(({ title, value, sub, icon: Icon, tint, href }) => (
              <Link
                key={title}
                href={href}
                className="rounded-2xl border border-line bg-surface p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all"
              >
                <span className={`${tint} inline-flex rounded-xl p-2`}>
                  <Icon fontSize="small" />
                </span>
                <p className="font-display mt-3.5 break-words text-xl sm:text-2xl font-extrabold text-ink">
                  {typeof value === "number" ? value.toLocaleString("en-IN") : value}
                </p>
                <p className="text-xs font-semibold text-ink-secondary mt-0.5">{title}</p>
                <p className="text-[11px] text-ink-muted mt-0.5">{sub}</p>
              </Link>
            ))
          : loading &&
            Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-line bg-surface p-4 shadow-card animate-pulse"
              >
                <div className="w-9 h-9 rounded-xl bg-elevated" />
                <div className="h-6 w-20 bg-elevated rounded mt-4" />
                <div className="h-3 w-24 bg-elevated rounded mt-2" />
              </div>
            ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-base font-bold text-ink">Needs Admin Dispatch</h2>
            <Link
              href="/bookings?status=BOOKING_CONFIRMED"
              className="text-xs font-bold text-primary hover:underline"
            >
              Open queue →
            </Link>
          </div>
          <p className="mb-4 text-xs text-ink-secondary">
            Bookings with no verified online technician nearby — assign a partner directly
          </p>
          {recent.loading ? (
            <p className="text-xs text-ink-secondary">Loading dispatch queue…</p>
          ) : unassignedQueue.length === 0 ? (
            <p className="text-xs text-ink-secondary py-2">
              All confirmed bookings are matched to a technician.
            </p>
          ) : (
            <div className="space-y-2.5">
              {unassignedQueue.slice(0, 5).map((b) => (
                <Link
                  key={b.id}
                  href={`/bookings?status=BOOKING_CONFIRMED&q=${encodeURIComponent(b.id)}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/20 hover:border-primary/40 px-3 py-2.5 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">
                      {b.service} · ₹{b.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-ink-secondary truncate">
                      {b.customer} · {b.city} {b.pincode ? `(${b.pincode})` : ""} · {b.scheduledAt}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-primary-cta text-white shrink-0">
                    Assign →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-base font-bold text-ink">Pending KYC Queue</h2>
            <Link
              href="/workers?status=PENDING"
              className="text-xs font-bold text-primary hover:underline"
            >
              Review →
            </Link>
          </div>
          <p className="mb-4 text-xs text-ink-secondary">
            Technicians awaiting verification
          </p>
          {pending.loading ? (
            <p className="text-xs text-ink-secondary">Loading queue…</p>
          ) : pendingList.length === 0 ? (
            <p className="text-xs text-ink-secondary py-2">
              All technician KYC requests reviewed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pendingList.slice(0, 5).map((w) => (
                <Link
                  key={w.id}
                  href="/workers?status=PENDING"
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-elevated/40 hover:border-primary/40 px-3 py-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{w.name}</p>
                    <p className="text-[11px] text-ink-secondary truncate">
                      {w.primaryCategory || w.idType} · {w.city || "Prayagraj"}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-amber-light text-ink border border-[#F4B544]/40 shrink-0">
                    PENDING
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="font-display text-base font-bold text-ink">Booking progress</h2>
          <p className="mb-4 text-xs text-ink-secondary">Across all bookings</p>
          {stats ? (
            <Breakdown
              total={stats.totalBookings}
              rows={[
                ["Active", stats.activeBookings],
                ["Completed", stats.completedBookings],
                ["In dispute", stats.openDisputes],
              ]}
            />
          ) : (
            <p className="text-xs text-ink-secondary">{loading ? "Loading…" : "Unavailable"}</p>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="font-display text-base font-bold text-ink">Most booked services</h2>
          <p className="mb-4 text-xs text-ink-secondary">
            Based on the latest {bookings.length} bookings
          </p>
          <Breakdown total={bookings.length} rows={popular} />
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between pb-3">
          <h2 className="font-display text-base font-bold text-ink">Recent bookings</h2>
          <Link
            className="text-xs sm:text-sm font-bold text-primary hover:underline"
            href="/bookings"
          >
            View bookings →
          </Link>
        </div>
        {recent.error && (
          <p role="alert" className="text-xs text-accent-red font-semibold py-2">
            {recent.error}
          </p>
        )}
        {!recent.loading && recent.data?.bookings.length === 0 && (
          <p className="text-xs text-ink-secondary py-2">No bookings yet.</p>
        )}
        {bookings.slice(0, 6).map((b) => (
          <Link
            key={b.id}
            href={`/bookings?q=${encodeURIComponent(b.id)}`}
            className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 text-sm hover:bg-elevated/40 px-2 -mx-2 rounded-lg transition-colors"
          >
            <div className="min-w-0 flex-1 break-words">
              <p className="font-semibold text-ink">{b.service}</p>
              <p className="text-xs text-ink-secondary">
                {b.customer} · Tech: {b.worker} · {b.city}
              </p>
            </div>
            <span className="rounded-full bg-primary-tint border border-primary/25 px-3 py-1 text-[11px] font-bold text-primary">
              {b.status.replaceAll("_", " ")}
            </span>
            <strong className="font-extrabold text-ink">
              ₹{b.amount.toLocaleString("en-IN")}
            </strong>
          </Link>
        ))}
      </section>
    </div>
  );
}

function Breakdown({ rows, total }: { rows: [string, number][]; total: number }) {
  if (!total) return <p className="text-xs text-ink-secondary">No bookings yet.</p>;
  return (
    <div className="space-y-3">
      {rows.map(([label, count]) => (
        <div key={label}>
          <div className="mb-1 flex justify-between gap-2 text-xs font-semibold text-ink">
            <span className="truncate">{label}</span>
            <span>{count.toLocaleString("en-IN")}</span>
          </div>
          <div className="h-2 rounded-full bg-elevated">
            <div
              className="h-2 rounded-full bg-primary-cta"
              style={{ width: Math.min(100, (100 * count) / total) + "%" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
