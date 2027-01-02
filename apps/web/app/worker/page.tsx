"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { PartnerHeader } from "@/components/worker/PartnerHeader";
import { PartnerBottomNav } from "@/components/worker/PartnerBottomNav";
import { TradeIcon } from "@/components/worker/TradeIcon";
import {
  PARTNER_BOOKING_STATUS_META,
  formatWorkerCategories,
  mergeWorkerTrades,
  type WorkerBookingRecord,
  type WorkerRecord,
  type WorkerTradeMeta,
} from "@/lib/worker-trades";
import { METRO_CITIES } from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { fetchWithRetry } from "@/lib/resilient-fetch";
import { createIdempotencyKey, dedupeInFlight } from "@/lib/request-dedupe";
import { useFirebaseAuth } from "@/components/auth/AuthProvider";
import { isServerAuthReady, resetServerAuthCache } from "@/lib/server-health";
import { addressPin, osmLink } from "@/lib/location";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AppRegistrationIcon from "@mui/icons-material/AppRegistration";
import LoginIcon from "@mui/icons-material/Login";
import RefreshIcon from "@mui/icons-material/Refresh";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NavigationIcon from "@mui/icons-material/Navigation";
import ScheduleIcon from "@mui/icons-material/Schedule";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import EditIcon from "@mui/icons-material/Edit";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import CallIcon from "@mui/icons-material/Call";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { clsx } from "clsx";

interface WorkerDashboardStats {
  activeJobs: number;
  completedJobs: number;
  completedValue: number;
}

function formatScheduleLabel(raw?: string): string {
  if (!raw) return "";
  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed) && /^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    return new Date(parsed).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
  return raw;
}

function PartnerTradesStrip({
  trades,
  heading,
  subheading,
  actionHref,
  actionLabel,
}: {
  trades: WorkerTradeMeta[];
  heading: string;
  subheading?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <section className="w-full bg-surface border-y border-line mt-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-ink">{heading}</h2>
            {subheading && <p className="text-xs text-ink-secondary mt-0.5">{subheading}</p>}
          </div>
          {actionHref && actionLabel ? (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline shrink-0"
            >
              {actionLabel}
              <ArrowForwardIcon sx={{ fontSize: 15 }} />
            </Link>
          ) : (
            <span className="text-xs text-ink-secondary shrink-0">
              {METRO_CITIES.length} areas covered
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
          {trades.map((trade) => (
            <Link
              key={trade.id}
              href={`/worker/register?trade=${encodeURIComponent(trade.id)}`}
              className="p-3 rounded-xl border border-line bg-elevated/50 hover:border-primary/40 hover:bg-primary-tint/40 transition-colors flex items-center sm:flex-col sm:items-start gap-2.5 sm:gap-2 min-w-0"
            >
              <span className="w-9 h-9 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <TradeIcon category={trade.id} size={18} />
              </span>
              <span className="text-xs font-bold text-ink leading-snug break-words min-w-0">
                {trade.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function WorkerPortalPage() {
  const pathname = usePathname();
  const { firebaseUser, loading: authLoading } = useFirebaseAuth();
  const { categories } = useLiveCatalog();
  const liveTrades = useMemo(() => mergeWorkerTrades(categories), [categories]);
  const signInHref = pathname?.startsWith("/partner-portal")
    ? "/auth?next=/partner-portal"
    : "/auth?next=/worker";

  const [worker, setWorker] = useState<WorkerRecord | null>(null);
  const [bookings, setBookings] = useState<WorkerBookingRecord[]>([]);
  const [availableBookings, setAvailableBookings] = useState<WorkerBookingRecord[]>([]);
  const [stats, setStats] = useState<WorkerDashboardStats>({
    activeJobs: 0,
    completedJobs: 0,
    completedValue: 0,
  });

  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [setupPending, setSetupPending] = useState(false);
  const [tab, setTab] = useState<"active" | "completed" | "profile">("active");
  const [completedLimit, setCompletedLimit] = useState(20);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const requested = new URLSearchParams(window.location.search).get("tab");
    if (requested === "active" || requested === "completed" || requested === "profile") {
      setTab(requested);
    }
  }, []);

  const [togglingAvail, setTogglingAvail] = useState(false);
  const [acceptingJobId, setAcceptingJobId] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [bookingErrors, setBookingErrors] = useState<Record<string, string>>({});

  const fetchDashboard = useCallback(
    async (forceRecheck = false) => {
      if (!firebaseUser) return;
      if (forceRecheck) resetServerAuthCache();
      setLoadingData(true);
      setApiError("");
      setStatusError("");
      setSetupPending(false);
      try {
        await dedupeInFlight(`worker:dashboard:${firebaseUser.uid}`, async () => {
          const ready = await isServerAuthReady();
          if (!ready) {
            setSetupPending(true);
            return;
          }
          const token = await firebaseUser.getIdToken();
          const res = await fetchWithRetry("/api/worker", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await res.json();
          if (!res.ok) {
            setApiError(data?.error || "Unable to load partner portal data.");
            return;
          }
          setWorker(data.worker ?? null);
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
          setAvailableBookings(Array.isArray(data.availableBookings) ? data.availableBookings : []);
          if (data.stats) setStats(data.stats);
        });
      } catch {
        setApiError("Network error while loading partner console.");
      } finally {
        setLoadingData(false);
      }
    },
    [firebaseUser]
  );

  useEffect(() => {
    if (!authLoading && firebaseUser) {
      fetchDashboard();
    }
  }, [authLoading, firebaseUser, fetchDashboard]);

  const activeBookings = useMemo(
    () =>
      bookings.filter((b) =>
        ["TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED", "DISPUTE"].includes(b.status)
      ),
    [bookings]
  );

  const completedBookings = useMemo(
    () =>
      bookings.filter((b) =>
        ["JOB_COMPLETED", "PAYMENT_SETTLED", "CANCELLED"].includes(b.status)
      ),
    [bookings]
  );

  const visibleCompletedBookings = useMemo(
    () => completedBookings.slice(0, completedLimit),
    [completedBookings, completedLimit]
  );

  const handleToggleAvailability = async () => {
    if (!firebaseUser || !worker || worker.kycStatus !== "VERIFIED") return;
    setTogglingAvail(true);
    setStatusError("");
    try {
      const token = await firebaseUser.getIdToken();
      const nextState = !worker.isAvailable;
      await dedupeInFlight(`worker:availability:${firebaseUser.uid}`, async () => {
        const res = await fetchWithRetry("/api/worker", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": createIdempotencyKey("avail"),
          },
          body: JSON.stringify({ isAvailable: nextState }),
        });
        const data = await res.json();
        if (!res.ok) {
          setStatusError(data?.error || "Failed to update availability.");
          return;
        }
        setWorker((prev) => (prev ? { ...prev, isAvailable: nextState } : prev));
        if (nextState) await fetchDashboard();
        else setAvailableBookings([]);
      });
    } catch {
      setStatusError("Network error updating online status. Tap Retry.");
    } finally {
      setTogglingAvail(false);
    }
  };

  const handleAcceptOpenJob = async (bookingId: string) => {
    if (!firebaseUser || !worker || worker.kycStatus !== "VERIFIED") return;
    setBookingErrors((prev) => ({ ...prev, [bookingId]: "" }));
    setAcceptingJobId(bookingId);
    try {
      await dedupeInFlight(`worker:accept:${bookingId}`, async () => {
        const token = await firebaseUser.getIdToken();
        const res = await fetchWithRetry("/api/worker", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": createIdempotencyKey("accept"),
          },
          body: JSON.stringify({
            bookingId,
            status: "TECHNICIAN_ASSIGNED",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setBookingErrors((prev) => ({
            ...prev,
            [bookingId]: data?.error || "Could not claim this request.",
          }));
          return;
        }
        await fetchDashboard();
      });
    } catch {
      setBookingErrors((prev) => ({
        ...prev,
        [bookingId]: "Network error while accepting booking.",
      }));
    } finally {
      setAcceptingJobId(null);
    }
  };

  const handleJobTransition = async (
    bookingId: string,
    targetStatus: "ON_THE_WAY" | "JOB_STARTED" | "JOB_COMPLETED"
  ) => {
    if (!firebaseUser) return;
    setBookingErrors((prev) => ({ ...prev, [bookingId]: "" }));

    const otp = (otpInputs[bookingId] || "").trim();
    if (
      (targetStatus === "JOB_STARTED" || targetStatus === "JOB_COMPLETED") &&
      !/^\d{4}$/.test(otp)
    ) {
      setBookingErrors((prev) => ({
        ...prev,
        [bookingId]: "Enter the 4-digit OTP shared by the customer.",
      }));
      return;
    }

    setUpdatingBookingId(bookingId);
    try {
      await dedupeInFlight(`worker:job:${bookingId}:${targetStatus}`, async () => {
        const token = await firebaseUser.getIdToken();
        const res = await fetchWithRetry("/api/worker", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": createIdempotencyKey("job"),
          },
          body: JSON.stringify({
            bookingId,
            status: targetStatus,
            ...(otp ? { otp } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setBookingErrors((prev) => ({
            ...prev,
            [bookingId]: data?.error || "Failed to update job status.",
          }));
          return;
        }

        setOtpInputs((prev) => ({ ...prev, [bookingId]: "" }));
        if (data?.booking) {
          setBookings((prev) =>
            prev.map((item) => (item.id === bookingId ? { ...item, ...data.booking } : item))
          );
        }
        await fetchDashboard();
      });
    } catch {
      setBookingErrors((prev) => ({
        ...prev,
        [bookingId]: "Network error while updating job status.",
      }));
    } finally {
      setUpdatingBookingId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink overflow-x-hidden pb-20 md:pb-0">
      <PartnerHeader hasWorker={Boolean(worker)} />

      <main className="flex-1 w-full">
        {/* 1. Loading Auth / Data */}
        {authLoading || (firebaseUser && loadingData && !worker && !apiError) ? (
          <section className="w-full bg-surface border-b border-line">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-4">
              <div className="h-6 w-48 skeleton" />
              <div className="h-4 w-72 skeleton" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 skeleton" />
                ))}
              </div>
            </div>
          </section>
        ) : !firebaseUser ? (
          /* 2. Unauthenticated Full-Screen Partner Portal */
          <div className="w-full">
            {/* Full-Bleed Teal & Warm Ivory Mobile-App Hero Section */}
            <section className="w-full bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] border-b border-line">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/90 border border-line text-primary text-[11px] font-bold uppercase tracking-wider mb-2.5">
                  <VerifiedUserIcon sx={{ fontSize: 14 }} />
                  Partner App
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight max-w-xl leading-tight">
                  Manage Bookings &amp; OTP Check-Ins
                </h1>
                <p className="text-xs sm:text-sm text-ink-secondary mt-2 max-w-lg leading-relaxed">
                  Sign in to go online, receive nearby Prayagraj jobs, and verify visits with OTP.
                </p>

                <div className="mt-5 grid grid-cols-2 sm:flex sm:flex-row gap-2.5 sm:gap-3">
                  <Link
                    href={signInHref}
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs sm:text-sm shadow-xs min-h-[44px] transition-colors"
                  >
                    <LoginIcon sx={{ fontSize: 18 }} />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/worker/register"
                    className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-3 rounded-xl bg-surface hover:bg-elevated text-ink border border-line font-semibold text-xs sm:text-sm min-h-[44px] transition-colors"
                  >
                    <AppRegistrationIcon sx={{ fontSize: 18 }} className="text-primary shrink-0" />
                    <span>Apply KYC</span>
                  </Link>
                </div>
              </div>
            </section>

            {/* Full-Bleed Core Capabilities Strip */}
            <section className="w-full bg-surface border-b border-line">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line">
                {[
                  {
                    icon: <PowerSettingsNewIcon sx={{ fontSize: 20 }} className="text-primary" />,
                    bg: "bg-primary-tint",
                    title: "Online Switch",
                    desc: "Accept jobs only when free.",
                  },
                  {
                    icon: <NavigationIcon sx={{ fontSize: 20 }} className="text-primary" />,
                    bg: "bg-primary-tint",
                    title: "1-Tap Map Pin",
                    desc: "Direct customer location & call.",
                  },
                  {
                    icon: <VerifiedUserIcon sx={{ fontSize: 20 }} className="text-[#D99B26]" />,
                    bg: "bg-accent-amber-light",
                    title: "OTP Verified Visits",
                    desc: "Safe 4-digit start & end checks.",
                  },
                ].map((item) => (
                  <div key={item.title} className="px-4 sm:px-6 py-4 flex items-center gap-3.5">
                    <div
                      className={clsx(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        item.bg
                      )}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-ink">{item.title}</h2>
                      <p className="text-xs text-ink-secondary mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <PartnerTradesStrip
              trades={liveTrades}
              heading="Select Your Trade"
              subheading={`All ${METRO_CITIES.length} Prayagraj areas covered`}
              actionHref="/worker/register"
              actionLabel="Apply"
            />

            {/* Full-Bleed How It Works Band */}
            <section className="w-full bg-surface border-t border-line mt-2">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
                <h2 className="font-display text-base font-bold text-ink mb-3.5">
                  Start in 3 Steps
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      step: "01",
                      title: "Fill Details & Aadhaar",
                      desc: "Pick your roles, areas, and payout account.",
                    },
                    {
                      step: "02",
                      title: "Quick Verification",
                      desc: "Admin approves your profile.",
                    },
                    {
                      step: "03",
                      title: "Go Online & Work",
                      desc: "Accept nearby customer bookings.",
                    },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-elevated/60 border border-line"
                    >
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-primary-cta text-white shrink-0">
                        {s.step}
                      </span>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-ink">{s.title}</p>
                        <p className="text-xs text-ink-secondary mt-0.5">
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        ) : setupPending || apiError ? (
          /* 3. Backend Setup / Service Alert + Partner Overview */
          <div className="w-full">
            <section
              className={clsx(
                "w-full border-b",
                setupPending
                  ? "bg-accent-amber-light border-[#F4B544]/35"
                  : "bg-accent-red-light border-accent-red/25"
              )}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ErrorOutlineIcon
                    sx={{ fontSize: 22 }}
                    className={clsx(
                      "shrink-0 mt-0.5",
                      setupPending ? "text-[#D99B26]" : "text-accent-red"
                    )}
                  />
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      {setupPending
                        ? "Server Admin Setup Needed"
                        : "Partner Console Unavailable"}
                    </h2>
                    <p
                      className={clsx(
                        "text-xs mt-0.5",
                        setupPending ? "text-ink-secondary" : "text-accent-red"
                      )}
                    >
                      {setupPending
                        ? "Jobs are temporarily unavailable. Please retry in a moment."
                        : apiError}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fetchDashboard(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer"
                  >
                    <RefreshIcon sx={{ fontSize: 16 }} />
                    Retry
                  </button>
                  <Link
                    href="/worker/register"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-line text-ink hover:border-primary text-xs font-bold"
                  >
                    Onboarding Form
                  </Link>
                </div>
              </div>
            </section>

            {/* Keep Partner Portal Capabilities & Trades Visible Instead of Blank Void */}
            <section className="w-full bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] border-b border-line">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight max-w-2xl leading-tight">
                  Prayagraj Partner Onboarding
                </h1>
                <p className="text-sm text-ink-secondary mt-2 max-w-xl leading-relaxed">
                  You can prepare or update your KYC &amp; trade details on the Onboarding page while partner console authentication is being configured.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/worker/register"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs"
                  >
                    <AppRegistrationIcon sx={{ fontSize: 18 }} />
                    Open Onboarding &amp; KYC
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-line text-ink font-semibold text-sm"
                  >
                    Customer Store
                  </Link>
                </div>
              </div>
            </section>

            <PartnerTradesStrip
              trades={liveTrades}
              heading="Trades Across Prayagraj"
            />
          </div>
        ) : !worker ? (
          /* 4. Signed In but Not Registered Yet (Full-Bleed Onboarding CTA) */
          <section className="w-full bg-surface border-b border-line">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
              <span className="inline-block text-[11px] font-bold bg-primary-tint border border-primary/25 px-3 py-1 rounded-full text-primary mb-3">
                Signed in as{" "}
                {firebaseUser.phoneNumber || firebaseUser.email || firebaseUser.uid.slice(0, 8)}
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
                Complete Your Homies Partner Onboarding
              </h1>
              <p className="text-sm text-ink-secondary mt-2 max-w-xl leading-relaxed">
                No technician KYC profile is linked to this account yet. Submit your Prayagraj
                service areas, trade, Aadhaar, and payout account to unlock your job queue.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/worker/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs transition-colors"
                >
                  <AppRegistrationIcon sx={{ fontSize: 18 }} />
                  Start Partner Registration
                </Link>
                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-line text-xs font-bold text-ink hover:bg-elevated"
                >
                  Customer Store
                </Link>
              </div>
            </div>
          </section>
        ) : (
          /* 5. Registered HomiesPartner Full-Screen Console */
          <div className="w-full">
            {/* Band 1: Mobile-App Partner Identity & Duty Control Header */}
            <section className="w-full bg-surface border-b border-line">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-3.5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-primary-tint text-primary flex items-center justify-center shrink-0 border border-primary/20">
                      <TradeIcon category={worker.primaryCategory} size={24} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h1 className="font-display text-base sm:text-xl font-extrabold text-ink truncate">
                          {worker.name}
                        </h1>
                        <span className="text-[11px] font-mono font-bold bg-elevated border border-line px-2 py-0.5 rounded-md text-ink shrink-0">
                          {worker.partnerRef}
                        </span>
                        <span
                          className={clsx(
                            "text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0",
                            worker.kycStatus === "VERIFIED"
                              ? "bg-primary-tint text-primary border border-primary/20"
                              : worker.kycStatus === "REJECTED"
                              ? "bg-accent-red-light text-accent-red border border-accent-red/25"
                              : "bg-accent-amber-light text-status-warning border border-[#F4B544]/40"
                          )}
                        >
                          KYC {worker.kycStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1 font-semibold text-primary">
                          <WorkOutlineIcon sx={{ fontSize: 13 }} className="shrink-0" />
                          <span>{formatWorkerCategories(worker, liveTrades)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CallIcon sx={{ fontSize: 13 }} className="text-ink-secondary shrink-0" />
                          <span>{worker.phone}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <LocationOnIcon sx={{ fontSize: 13 }} className="text-primary shrink-0" />
                          <span>{worker.city}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Single-Row Aligned Action Controls (Never Wraps Orphans) */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
                    {worker.kycStatus === "VERIFIED" ? (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={worker.isAvailable}
                        onClick={handleToggleAvailability}
                        disabled={togglingAvail}
                        className={clsx(
                          "w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs min-h-[44px] disabled:opacity-60 whitespace-nowrap",
                          worker.isAvailable
                            ? "bg-primary-cta hover:bg-primary-deep text-white"
                            : "bg-elevated hover:border-primary/40 border border-line text-ink"
                        )}
                      >
                        <span className="inline-flex items-center gap-2">
                          <span
                            className={clsx(
                              "w-2.5 h-2.5 rounded-full shrink-0",
                              worker.isAvailable
                                ? "bg-emerald-300 animate-pulse"
                                : "bg-ink-secondary/50"
                            )}
                          />
                          <span>
                            {togglingAvail
                              ? "Updating..."
                              : worker.isAvailable
                              ? "Online · Accepting Jobs"
                              : "Offline · Duty Paused"}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={clsx(
                            "w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0",
                            worker.isAvailable ? "bg-white/25 justify-end" : "bg-line justify-start"
                          )}
                        >
                          <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                        </span>
                      </button>
                    ) : (
                      <Link
                        href="/worker/register"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold min-h-[44px] transition-colors whitespace-nowrap"
                      >
                        <EditIcon sx={{ fontSize: 15 }} />
                        <span>Edit Application</span>
                      </Link>
                    )}

                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                      {worker.kycStatus === "VERIFIED" && (
                        <Link
                          href="/worker/register"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-line bg-elevated text-xs font-bold text-ink hover:border-primary/40 min-h-[44px] whitespace-nowrap"
                        >
                          <EditIcon sx={{ fontSize: 15 }} />
                          <span>Areas &amp; KYC</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => fetchDashboard(true)}
                        disabled={loadingData}
                        className={clsx(
                          "inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-line bg-elevated text-xs font-bold text-ink hover:border-primary/40 cursor-pointer min-h-[44px] disabled:opacity-60 whitespace-nowrap",
                          worker.kycStatus !== "VERIFIED" && "col-span-2 sm:col-span-1"
                        )}
                      >
                        <RefreshIcon
                          sx={{ fontSize: 16 }}
                          className={loadingData ? "animate-spin" : ""}
                        />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Status Error with Retry */}
                {statusError && (
                  <div className="mt-4 p-3 rounded-xl bg-accent-red-light border border-accent-red/25 flex flex-wrap items-center justify-between gap-2 text-xs text-accent-red">
                    <div className="flex items-center gap-2 font-semibold">
                      <ErrorOutlineIcon sx={{ fontSize: 17 }} className="shrink-0" />
                      <span>{statusError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleAvailability}
                      disabled={togglingAvail}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent-red text-white font-bold cursor-pointer"
                    >
                      <RefreshIcon sx={{ fontSize: 14 }} />
                      Retry
                    </button>
                  </div>
                )}

                {/* KYC Pending / Rejected Inline Alert */}
                {worker.kycStatus === "PENDING" && (
                  <div className="mt-4 p-3.5 rounded-xl bg-accent-amber-light border border-[#F4B544]/35 flex items-start gap-2.5 text-xs text-ink">
                    <HourglassTopIcon sx={{ fontSize: 18 }} className="text-status-warning shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">KYC Verification in Progress</p>
                      <p className="mt-0.5 text-ink-secondary">
                        Our Prayagraj operations admin is reviewing your Aadhaar &amp; trade details.
                        Once approved (VERIFIED), your Online availability switch will unlock to
                        receive live customer bookings.
                      </p>
                    </div>
                  </div>
                )}

                {worker.kycStatus === "REJECTED" && (
                  <div className="mt-4 p-3.5 rounded-xl bg-accent-red-light border border-accent-red/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-accent-red">
                    <div className="flex items-start gap-2">
                      <ErrorOutlineIcon sx={{ fontSize: 18 }} className="shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">KYC Needs Correction</p>
                        <p className="mt-0.5">
                          Please review your Aadhaar details, document upload, and payout info in
                          Onboarding and re-submit.
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/worker/register"
                      className="px-3.5 py-2 rounded-xl bg-accent-red text-white font-bold shrink-0 text-center"
                    >
                      Fix &amp; Re-submit
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {/* Band 2: Compact 3-Column App KPI Metrics Grid (No Mobile Vertical Stacking) */}
            <section className="w-full bg-surface border-b border-line">
              <div className="max-w-7xl mx-auto grid grid-cols-3 divide-x divide-line">
                {[
                  {
                    label: "Active Jobs",
                    value: String(stats.activeJobs),
                    icon: <WorkOutlineIcon sx={{ fontSize: 18 }} className="text-primary" />,
                    bg: "bg-primary-tint",
                  },
                  {
                    label: "Completed",
                    value: String(Math.max(worker.jobs, stats.completedJobs)),
                    icon: <CheckCircleIcon sx={{ fontSize: 18 }} className="text-status-success" />,
                    bg: "bg-primary-tint",
                  },
                  {
                    label: "Zones",
                    value: `${worker.areas.length} Areas`,
                    icon: <LocationOnIcon sx={{ fontSize: 18 }} className="text-primary" />,
                    bg: "bg-primary-tint",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="px-2.5 sm:px-6 py-3 sm:py-3.5 flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-3 text-center sm:text-left"
                  >
                    <div
                      className={clsx(
                        "w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0",
                        stat.bg
                      )}
                    >
                      {stat.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-ink-secondary truncate">
                        {stat.label}
                      </p>
                      <p className="text-sm sm:text-lg font-extrabold text-ink leading-tight mt-0.5">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Band 3: Zero-Clip Segmented Control + Full-Screen Mobile Jobs Section */}
            <section className="w-full bg-surface border-t border-b border-line mt-2">
              <div className="border-b border-line bg-surface px-4 sm:px-6 py-2.5">
                <div className="max-w-7xl mx-auto">
                  <div
                    role="tablist"
                    aria-label="Partner job sections"
                    className="grid grid-cols-3 sm:inline-flex rounded-xl bg-elevated border border-line p-1 gap-1 w-full sm:w-auto"
                  >
                    {[
                      { id: "active" as const, label: `Jobs (${activeBookings.length})` },
                      { id: "completed" as const, label: `History (${completedBookings.length})` },
                      { id: "profile" as const, label: "Profile & KYC" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.id}
                        onClick={() => setTab(t.id)}
                        className={clsx(
                          "px-2.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap",
                          tab === t.id
                            ? "bg-primary-cta text-white shadow-xs"
                            : "text-ink-secondary hover:text-ink"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="max-w-7xl mx-auto">
                {/* TAB: Active Jobs (+ Incoming Open Requests Matching Selected Roles) */}
                {tab === "active" && (
                  <div>
                    {worker.kycStatus === "VERIFIED" && worker.isAvailable && availableBookings.length > 0 && (
                      <div className="border-b border-line bg-primary-tint/25">
                        <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 border-b border-line/70">
                          <span className="text-xs font-extrabold text-primary uppercase tracking-wider">
                            New Job Requests ({availableBookings.length})
                          </span>
                          <span className="text-[11px] text-ink-secondary">
                            Matches your approved roles · 1-tap accept
                          </span>
                        </div>
                        <div className="divide-y divide-line">
                          {availableBookings.map((b) => {
                            const reqBusy = acceptingJobId === b.id;
                            const reqErr = bookingErrors[b.id];
                            return (
                              <div key={b.id} className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-ink">
                                      {b.service?.name || b.serviceName || "New Customer Booking"}
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-tint text-primary border border-primary/25 uppercase">
                                      Open Request
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-amber-light text-status-warning border border-[#F4B544]/35 uppercase">
                                      {b.paymentMethod && b.paymentMethod !== "CASH"
                                        ? b.paymentMethod
                                        : "Cash Job"}
                                    </span>
                                  </div>
                                  <p className="text-xs text-ink-secondary">
                                    {[b.address?.city, b.address?.pincode]
                                      .filter(Boolean)
                                      .join(", ") || "Prayagraj"}
                                    {b.scheduledAt ? ` · ${b.scheduledAt}` : ""}
                                  </p>
                                  {reqErr && (
                                    <p className="text-xs font-semibold text-accent-red">{reqErr}</p>
                                  )}
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                  <span className="text-base font-extrabold text-primary">
                                    ₹{Number(b.totalAmount || 0).toLocaleString("en-IN")}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={reqBusy}
                                    onClick={() => handleAcceptOpenJob(b.id)}
                                    className="px-4 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold min-h-[42px] cursor-pointer disabled:opacity-60"
                                  >
                                    {reqBusy ? "Accepting..." : "Accept Job"}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeBookings.length === 0 ? (
                      <div className="px-4 sm:px-6 py-12 text-center max-w-md mx-auto">
                        <WorkOutlineIcon
                          sx={{ fontSize: 40 }}
                          className="text-ink-secondary/40 mx-auto mb-3"
                        />
                        <h2 className="text-sm font-bold text-ink">
                          {availableBookings.length > 0
                            ? "No Accepted Jobs In Progress Yet"
                            : "No Active Bookings Assigned"}
                        </h2>
                        <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
                          {worker.kycStatus !== "VERIFIED"
                            ? "Bookings are routed to you automatically once Admin approves your KYC."
                            : availableBookings.length > 0
                            ? "Tap Accept Job above on any open booking matching your roles to start your trip."
                            : worker.isAvailable
                            ? "You are Online. New Prayagraj bookings in your approved job roles will appear here automatically."
                            : "Toggle your status to Online above when you are ready to receive customer bookings."}
                        </p>
                      </div>
                    ) : (
                    <div className="divide-y divide-line">
                      {activeBookings.map((b) => {
                        const meta = PARTNER_BOOKING_STATUS_META[b.status] ?? {
                          label: b.status,
                          bg: "bg-elevated",
                          text: "text-ink-secondary",
                        };
                        const pin = addressPin(b.address);
                        const isBusy = updatingBookingId === b.id;
                        const rowError = bookingErrors[b.id];

                        return (
                          <div key={b.id} className="px-4 sm:px-6 py-4 sm:py-5 bg-surface space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0 flex-1">
                                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                                  <TradeIcon
                                    category={
                                      b.service?.category ||
                                      b.serviceCategory ||
                                      worker.primaryCategory
                                    }
                                    size={20}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                    <h3 className="text-sm sm:text-base font-bold text-ink leading-snug">
                                      {b.service?.name || b.serviceName || "Home Service Booking"}
                                    </h3>
                                    <span
                                      className={clsx(
                                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0",
                                        meta.bg,
                                        meta.text
                                      )}
                                    >
                                      {meta.label}
                                    </span>
                                  </div>
                                  <p className="text-xs text-ink-secondary mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                    <span className="font-mono">#{b.id.slice(0, 10)}</span>
                                    {b.customerName && (
                                      <span className="font-semibold text-ink">
                                        {b.customerName}
                                      </span>
                                    )}
                                    {b.service?.duration ? (
                                      <span>{b.service.duration} mins</span>
                                    ) : null}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <p className="text-base sm:text-lg font-extrabold text-primary leading-none">
                                  ₹{Number(b.totalAmount || 0).toLocaleString("en-IN")}
                                </p>
                                <p className="text-[10px] font-bold uppercase text-status-warning mt-1">
                                  {b.paymentMethod && b.paymentMethod !== "CASH"
                                    ? `Paid (${b.paymentMethod})`
                                    : "Cash After OTP"}
                                </p>
                                {b.scheduledAt && (
                                  <p className="text-[11px] text-ink-secondary inline-flex items-center justify-end gap-1 mt-0.5">
                                    <ScheduleIcon sx={{ fontSize: 12 }} />
                                    <span>{formatScheduleLabel(b.scheduledAt)}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Balanced 3-Column Job Stepper */}
                            <div className="grid grid-cols-3 gap-1.5 py-2.5 border-y border-line text-[11px] font-bold">
                              {[
                                {
                                  key: "trip",
                                  label: "1. On the Way",
                                  done: ["ON_THE_WAY", "JOB_STARTED", "JOB_COMPLETED"].includes(b.status),
                                  current: b.status === "TECHNICIAN_ASSIGNED",
                                },
                                {
                                  key: "start",
                                  label: "2. Start OTP",
                                  done: ["JOB_STARTED", "JOB_COMPLETED"].includes(b.status),
                                  current: b.status === "ON_THE_WAY",
                                },
                                {
                                  key: "end",
                                  label: "3. End OTP",
                                  done: b.status === "JOB_COMPLETED",
                                  current: b.status === "JOB_STARTED",
                                },
                              ].map((st) => (
                                <span
                                  key={st.key}
                                  className={clsx(
                                    "inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-center leading-tight",
                                    st.done
                                      ? "bg-primary-tint text-status-success"
                                      : st.current
                                      ? "bg-primary-cta text-white"
                                      : "bg-elevated text-ink-secondary"
                                  )}
                                >
                                  {st.done ? "✓ " : ""}
                                  {st.label}
                                </span>
                              ))}
                            </div>

                            {b.adminNote && (
                              <div className="p-3 rounded-xl bg-accent-amber-light border border-[#F4B544]/35 flex items-start gap-2 text-xs text-ink">
                                <InfoOutlinedIcon
                                  sx={{ fontSize: 16 }}
                                  className="text-status-warning shrink-0 mt-0.5"
                                />
                                <div>
                                  <span className="font-bold text-status-warning">Dispatch Note: </span>
                                  <span>{b.adminNote}</span>
                                </div>
                              </div>
                            )}

                            {/* Flush-Aligned Address & Right-Aligned Action Controls */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
                              <div className="lg:col-span-7 space-y-2.5 text-xs">
                                <p className="font-semibold text-ink flex items-start gap-1.5">
                                  <LocationOnIcon sx={{ fontSize: 16 }} className="text-primary shrink-0 mt-0.5" />
                                  <span>
                                    {[
                                      b.address?.line1,
                                      b.address?.line2,
                                      b.address?.city,
                                      b.address?.pincode,
                                    ]
                                      .filter(Boolean)
                                      .join(", ") || "Prayagraj Customer Address"}
                                  </span>
                                </p>
                                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                                  {pin && (
                                    <a
                                      href={osmLink(pin)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary-tint/80 border border-primary/25 text-primary font-bold hover:bg-primary-tint min-h-[40px]"
                                    >
                                      <NavigationIcon sx={{ fontSize: 14 }} />
                                      <span>Open Map Pin</span>
                                    </a>
                                  )}
                                  {b.customerPhone && (
                                    <a
                                      href={`tel:${b.customerPhone}`}
                                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-elevated border border-line text-status-success font-bold hover:border-status-success/40 min-h-[40px]"
                                    >
                                      <CallIcon sx={{ fontSize: 14 }} />
                                      <span>Call Customer</span>
                                    </a>
                                  )}
                                </div>
                              </div>

                              {/* Status Action Controls */}
                              <div className="lg:col-span-5 flex flex-col lg:items-end gap-2">
                                {b.status === "TECHNICIAN_ASSIGNED" && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleJobTransition(b.id, "ON_THE_WAY")}
                                    className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer min-h-[44px] disabled:opacity-60"
                                  >
                                    <LocalShippingIcon sx={{ fontSize: 16 }} />
                                    {isBusy ? "Updating..." : "Mark On The Way"}
                                  </button>
                                )}

                                {(b.status === "ON_THE_WAY" || b.status === "JOB_STARTED") && (
                                  <div className="w-full lg:w-auto space-y-1.5 lg:text-right">
                                    <p className="text-[11px] font-semibold text-ink-secondary">
                                      {b.status === "ON_THE_WAY"
                                        ? "Ask customer for 4-digit Start OTP"
                                        : "Ask customer for 4-digit End OTP"}
                                    </p>
                                    <div className="flex items-center lg:justify-end gap-2">
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={4}
                                        aria-label={
                                          b.status === "ON_THE_WAY"
                                            ? `Start OTP for booking ${b.id.slice(0, 8)}`
                                            : `End OTP for booking ${b.id.slice(0, 8)}`
                                        }
                                        value={otpInputs[b.id] || ""}
                                        onChange={(e) =>
                                          setOtpInputs((prev) => ({
                                            ...prev,
                                            [b.id]: e.target.value.replace(/\D/g, ""),
                                          }))
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" && !isBusy) {
                                            e.preventDefault();
                                            handleJobTransition(
                                              b.id,
                                              b.status === "ON_THE_WAY"
                                                ? "JOB_STARTED"
                                                : "JOB_COMPLETED"
                                            );
                                          }
                                        }}
                                        placeholder="••••"
                                        className="w-28 h-11 px-3 text-center font-mono text-base tracking-[0.2em] font-bold bg-canvas text-ink border border-line rounded-xl focus:outline-none focus:border-primary shrink-0"
                                      />
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                          handleJobTransition(
                                            b.id,
                                            b.status === "ON_THE_WAY"
                                              ? "JOB_STARTED"
                                              : "JOB_COMPLETED"
                                          )
                                        }
                                        className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                                      >
                                        {b.status === "ON_THE_WAY" ? (
                                          <>
                                            <PlayArrowIcon sx={{ fontSize: 17 }} />
                                            {isBusy ? "Verifying..." : "Start Job"}
                                          </>
                                        ) : (
                                          <>
                                            <DoneAllIcon sx={{ fontSize: 17 }} />
                                            {isBusy ? "Verifying..." : "Complete Job"}
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {b.status === "DISPUTE" && (
                                  <span className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-accent-red-light border border-accent-red/25 text-xs font-bold text-accent-red">
                                    <ErrorOutlineIcon sx={{ fontSize: 16 }} />
                                    Under Ops Review
                                  </span>
                                )}
                              </div>
                            </div>

                            {rowError && (
                              <p className="text-xs font-semibold text-accent-red flex items-center gap-1">
                                <ErrorOutlineIcon sx={{ fontSize: 15 }} />
                                {rowError}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    )}
                  </div>
                )}

                {/* TAB: Completed History */}
                {tab === "completed" &&
                  (completedBookings.length === 0 ? (
                    <div className="px-4 sm:px-6 py-12 text-center text-xs text-ink-secondary">
                      No completed bookings recorded yet.
                    </div>
                  ) : (
                    <div>
                      <div className="divide-y divide-line">
                        {visibleCompletedBookings.map((b) => {
                          const meta = PARTNER_BOOKING_STATUS_META[b.status] ?? {
                            label: b.status,
                            bg: "bg-primary-tint border border-primary/25",
                            text: "text-primary",
                          };
                          return (
                            <div
                              key={b.id}
                              className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div>
                                <p className="text-sm font-bold text-ink">
                                  {b.service?.name || b.serviceName || "Service Job"}
                                </p>
                                <p className="text-xs text-ink-secondary mt-0.5">
                                  {b.address?.city || "Prayagraj"} · Booking #{b.id.slice(0, 10)}
                                  {b.updatedAt || b.scheduledAt
                                    ? ` · ${formatScheduleLabel(b.updatedAt || b.scheduledAt)}`
                                    : ""}
                                </p>
                                {b.adminNote && (
                                  <p className="text-[11px] text-status-warning mt-1 font-medium">
                                    Note: {b.adminNote}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <span
                                  className={clsx(
                                    "text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                                    meta.bg,
                                    meta.text
                                  )}
                                >
                                  {meta.label}
                                </span>
                                <span className="text-sm font-extrabold text-ink">
                                  ₹{Number(b.totalAmount || 0).toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {completedBookings.length > completedLimit && (
                        <div className="px-4 sm:px-6 py-3.5 border-t border-line text-center">
                          <button
                            type="button"
                            onClick={() => setCompletedLimit((n) => n + 20)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-line bg-elevated hover:border-primary/40 text-xs font-bold text-ink cursor-pointer"
                          >
                            Show More ({completedBookings.length - completedLimit} remaining)
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                {/* TAB: Profile & KYC Details */}
                {tab === "profile" && (
                  <div className="px-4 sm:px-6 py-5 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="border border-line rounded-xl p-4 space-y-2.5 bg-elevated/50">
                        <h3 className="text-sm font-bold text-ink">
                          Trade &amp; Coverage
                        </h3>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-secondary">Approved Roles</span>
                          <span className="font-bold text-ink text-right">
                            {formatWorkerCategories(worker, liveTrades)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-ink-secondary">Experience</span>
                          <span className="font-bold text-ink">{worker.experience} years</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-ink-secondary">Tool Kit</span>
                          <span className="font-bold text-ink">
                            {worker.hasOwnTools ? "Own Professional Tools" : "No"}
                          </span>
                        </div>
                        <div>
                          <span className="text-ink-secondary block mb-1.5">Sub-skills</span>
                          <div className="flex flex-wrap gap-1.5">
                            {worker.subskills.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-md bg-surface border border-line text-ink font-semibold"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="border border-line rounded-xl p-4 space-y-2.5 bg-elevated/50">
                        <h3 className="text-sm font-bold text-ink">
                          Verified KYC &amp; Payout
                        </h3>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-secondary shrink-0">Aadhaar Reference</span>
                          <span className="font-mono font-bold text-ink text-right break-all">
                            •••• •••• {worker.aadhaarLast4} ({worker.aadhaarDocName})
                          </span>
                        </div>
                        {worker.panMasked && (
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-secondary shrink-0">PAN Reference</span>
                            <span className="font-mono font-bold text-ink text-right">{worker.panMasked}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-secondary shrink-0">Payout Account</span>
                          <span className="font-mono font-bold text-ink text-right break-all">
                            {worker.upiId || `Bank ••••${worker.bankLast4} (${worker.ifscCode})`}
                          </span>
                        </div>
                        <div>
                          <span className="text-ink-secondary block mb-1.5">
                            Service Areas ({worker.areas.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {worker.areas.map((a) => (
                              <span
                                key={a}
                                className="px-2 py-0.5 rounded-md bg-primary-tint text-primary font-semibold"
                              >
                                {a}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/worker/register"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold min-h-[42px]"
                      >
                        <EditIcon sx={{ fontSize: 16 }} />
                        Update Profile or KYC Details
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Desktop website footer; native mobile app bottom bar on phones */}
      <Footer className="hidden md:block" />
      <PartnerBottomNav
        mode="portal"
        isSignedIn={Boolean(firebaseUser)}
        hasWorker={Boolean(worker)}
        activeTab={tab}
        onSelectTab={setTab}
        activeCount={activeBookings.length + availableBookings.length}
        completedCount={completedBookings.length}
        portalHref={pathname?.startsWith("/partner-portal") ? "/partner-portal" : "/worker"}
      />
    </div>
  );
}
