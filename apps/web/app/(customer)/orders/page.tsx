"use client";

import React, { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { StatusStepper } from "@/components/booking/StatusStepper";
import { BookingOtpPanel } from "@/components/booking/BookingOtpPanel";
import { type AuthSessionUser, useFirebaseAuth } from "@/components/auth/AuthProvider";
import { isServerAuthReady, resetServerAuthCache } from "@/lib/server-health";
import { fetchWithRetry } from "@/lib/resilient-fetch";
import { addressPin, osmLink } from "@/lib/location";
import { Badge } from "@/components/ui/Badge";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SosIcon from "@mui/icons-material/Sos";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import ShieldIcon from "@mui/icons-material/Shield";
import RefreshIcon from "@mui/icons-material/Refresh";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import type { Booking, BookingStatus, ServiceReview } from "@/lib/types";
import { clsx } from "clsx";
import { invalidateCatalogCache } from "@/lib/use-catalog";

type Order = Booking & { serviceName: string; workerId?: string | null };
type OrderFilter = "all" | "active" | "completed";

export default function OrdersPage() {
  const { firebaseUser, loading } = useFirebaseAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-fk-canvas flex items-center justify-center p-4">
        <div className="bg-white border border-fk-border rounded-xl px-6 py-5 shadow-card text-sm font-semibold text-text-secondary">
          Loading your bookings…
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-[60vh] bg-fk-canvas flex items-center justify-center px-0 sm:px-6 py-6 pb-28">
        <div className="bg-white border-y sm:border border-fk-border rounded-none sm:rounded-2xl p-6 sm:p-8 max-w-md w-full text-center sm:shadow-card space-y-4">
          <h1 className="text-xl font-black text-text-primary">Track Your Service Bookings</h1>
          <p className="text-sm text-text-secondary">
            Sign in with your Google account or email &amp; password to view live order status,
            technician arrival, and OTP verification codes.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <Link
              href="/auth?next=/orders"
              className="inline-flex items-center justify-center px-6 py-2.5 bg-fk-blue hover:bg-fk-blue-dark text-white text-sm font-black rounded-lg shadow-xs transition-colors"
            >
              Sign in to View Orders
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center px-6 py-2.5 bg-fk-canvas border border-fk-border hover:border-fk-blue text-text-primary text-sm font-bold rounded-lg transition-colors"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Orders key={firebaseUser.uid} user={firebaseUser} />;
}

function Orders({ user }: { user: AuthSessionUser }) {
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState(false);
  const [setupPending, setSetupPending] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [sosBooking, setSosBooking] = useState<Order | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [isNewOrder, setIsNewOrder] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [reviewedByBooking, setReviewedByBooking] = useState<Record<string, ServiceReview>>({});

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setIsNewOrder(new URLSearchParams(window.location.search).get("new") === "1");
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    setError(false);
    setSetupPending(false);
    setRefreshing(reloadTick > 0);

    async function load() {
      const ready = await isServerAuthReady(controller.signal);
      if (!ready) {
        if (!controller.signal.aborted) {
          setSetupPending(true);
          setOrders([]);
        }
        return;
      }
      const token = await user.getIdToken();
      const [response, revResponse] = await Promise.all([
        fetchWithRetry("/api/bookings", {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
          signal: controller.signal,
        }),
        fetch("/api/reviews?mine=1", {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
          signal: controller.signal,
        }).catch(() => null),
      ]);
      if (!response.ok) throw new Error();
      const { bookings } = await response.json();
      if (revResponse && revResponse.ok) {
        const revJson = await revResponse.json().catch(() => null);
        if (Array.isArray(revJson?.reviews)) {
          const map: Record<string, ServiceReview> = {};
          for (const r of revJson.reviews as ServiceReview[]) {
            if (r?.bookingId) map[r.bookingId] = r;
          }
          if (!controller.signal.aborted) setReviewedByBooking(map);
        }
      }
      if (!controller.signal.aborted) setOrders(bookings);
    }

    load()
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setRefreshing(false);
      });
    return () => controller.abort();
  }, [user, reloadTick]);

  // Keep Start/End OTP stage synced automatically while active bookings are in progress.
  const hasActiveOrder = Boolean(
    orders?.some((o) => o.status !== "JOB_COMPLETED" && o.status !== "PAYMENT_SETTLED")
  );
  React.useEffect(() => {
    if (!hasActiveOrder) return;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        setReloadTick((n) => n + 1);
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [hasActiveOrder]);

  const handleCopyBookingId = async (bookingId: string) => {
    try {
      await navigator.clipboard.writeText(bookingId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  };

  if (setupPending) {
    return (
      <div className="min-h-[60vh] bg-canvas px-0 sm:px-6 py-6 pb-28">
        <div className="max-w-xl mx-auto bg-surface border-y sm:border border-line rounded-none sm:rounded-2xl p-6 text-center sm:shadow-card space-y-3">
          <p className="text-sm font-bold text-ink">
            Booking history temporarily unavailable
          </p>
          <p className="text-xs text-ink-secondary">
            We could not sync your bookings. Retry before making another booking.
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                resetServerAuthCache();
                setReloadTick((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold rounded-xl"
            >
              <RefreshIcon style={{ fontSize: 15 }} /> Retry
            </button>
            <Link
              href="/services"
              className="inline-flex items-center px-4 py-2 bg-elevated border border-line text-ink text-xs font-bold rounded-xl hover:border-primary"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] bg-fk-canvas px-0 sm:px-6 py-6 pb-28">
        <div
          role="alert"
          className="max-w-xl mx-auto bg-white border-y sm:border border-rose-200 rounded-none sm:rounded-2xl p-6 text-center sm:shadow-card space-y-3"
        >
          <p className="text-sm font-extrabold text-rose-700">
            Could not load bookings right now.
          </p>
          <p className="text-xs text-text-muted">
            Check your connection or try refreshing. You can still browse or book home services.
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-fk-blue hover:bg-fk-blue-dark text-white text-xs font-black rounded-lg"
            >
              <RefreshIcon style={{ fontSize: 15 }} /> Try Again
            </button>
            <Link
              href="/services"
              className="inline-flex items-center px-4 py-2 bg-fk-canvas border border-fk-border text-text-primary text-xs font-bold rounded-lg hover:border-fk-blue"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!orders) {
    return (
      <div className="min-h-[60vh] bg-fk-canvas px-0 sm:px-6 py-6 pb-28">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="h-24 bg-white border-y sm:border border-fk-border sm:rounded-2xl animate-pulse" />
          <div className="h-56 bg-white border-y sm:border border-fk-border sm:rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="min-h-[60vh] bg-fk-canvas flex items-center justify-center px-0 sm:px-6 py-6 pb-28">
        <div className="bg-white border-y sm:border border-fk-border rounded-none sm:rounded-2xl p-6 sm:p-8 max-w-md w-full text-center sm:shadow-card space-y-4">
          <h1 className="text-lg font-black text-text-primary">No bookings yet</h1>
          <p className="text-sm text-text-secondary">
            Book verified electricians, plumbers, cleaners, or AC experts in 45 minutes.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary-cta hover:bg-primary-deep text-white text-sm font-bold rounded-xl shadow-xs transition-colors"
          >
            Browse Home Services
          </Link>
        </div>
      </div>
    );
  }

  const activeCount = orders.filter(
    (o) => o.status !== "JOB_COMPLETED" && o.status !== "PAYMENT_SETTLED"
  ).length;
  const completedCount = orders.length - activeCount;

  const filteredOrders = orders.filter((o) => {
    const isCompleted = o.status === "JOB_COMPLETED" || o.status === "PAYMENT_SETTLED";
    if (filter === "active") return !isCompleted;
    if (filter === "completed") return isCompleted;
    return true;
  });

  return (
    <div className="bg-fk-canvas min-h-screen pb-32 md:pb-12">
      {/* Calm Teal My Bookings Header */}
      <div className="bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] text-ink border-b border-line py-5 sm:py-7">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
              My Service Bookings
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              {orders.length} total · {activeCount} active · {completedCount} completed
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-surface border border-line hover:border-primary text-ink text-xs font-bold rounded-xl transition-colors disabled:opacity-60"
            >
              <RefreshIcon className={refreshing ? "animate-spin" : ""} style={{ fontSize: 15 }} />
              {refreshing ? "Refreshing..." : "Refresh Status"}
            </button>
            <Link
              href="/services"
              className="px-4 py-2.5 bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              + Book New Service
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {(
            [
              { id: "all", label: `All (${orders.length})` },
              { id: "active", label: `Active (${activeCount})` },
              { id: "completed", label: `Completed (${completedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={clsx(
                "px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors",
                filter === tab.id
                  ? "bg-primary-cta text-white border-primary-cta"
                  : "bg-canvas text-ink-secondary border-line hover:border-primary"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-0 sm:px-6 py-0 sm:py-6 space-y-3 sm:space-y-6">
        {isNewOrder && (() => {
          const latest = orders[0];
          const autoAssigned =
            Boolean(latest?.workerId) &&
            Boolean(latest?.workerName) &&
            latest?.workerName !== "Being Assigned";
          const queuedForAdmin =
            latest?.status === "BOOKING_CONFIRMED" && !latest?.workerId;
          return (
            <div className="bg-primary-tint border-y sm:border border-primary/25 sm:rounded-2xl px-4 py-3 text-xs font-bold text-primary">
              {autoAssigned
                ? `✓ Booking confirmed & auto-assigned to ${latest.workerName}! Share your Booking Start OTP when they arrive and pay ₹ cash after End OTP verification.`
                : queuedForAdmin
                ? "✓ Booking confirmed & queued for Admin Dispatch! No nearby online technician auto-matched yet — our dispatch team is assigning your partner shortly."
                : "✓ Booking confirmed! Pay ₹ cash directly after work completion & End OTP verification."}
            </div>
          );
        })()}
        {filteredOrders.length === 0 ? (
          <div className="bg-white border-y sm:border border-fk-border rounded-none sm:rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-text-secondary">
              No {filter} bookings found.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderDetails
              key={order.id}
              booking={order}
              user={user}
              existingReview={reviewedByBooking[order.id]}
              onReviewed={(review) => {
                setReviewedByBooking((prev) => ({ ...prev, [order.id]: review }));
                invalidateCatalogCache();
              }}
              onOpenSos={() => setSosBooking(order)}
            />
          ))
        )}
      </div>

      {/* Emergency SOS & Help Modal */}
      {sosBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white border border-fk-border rounded-t-2xl sm:rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-scale-up">
            <div className="bg-rose-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SosIcon />
                <div>
                  <h2 className="text-base font-black text-white">Emergency &amp; Booking Help</h2>
                  <p className="text-[11px] text-rose-100">Booking ID: {sosBooking.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSosBooking(null)}
                aria-label="Close help modal"
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <CloseIcon fontSize="small" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <a
                href="tel:+919198065478"
                className="w-full flex items-center justify-center gap-2 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black transition-colors"
              >
                <PhoneIcon fontSize="small" /> Call Priority Helpline (+91 91980 65478)
              </a>
              <a
                href={`mailto:rayaraservices@gmail.com?subject=${encodeURIComponent(
                  `Support for Booking ${sosBooking.id}`
                )}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-fk-blue-light text-fk-blue hover:bg-fk-blue hover:text-white rounded-xl text-xs font-black transition-colors"
              >
                <EmailIcon fontSize="small" /> Email Support (rayaraservices@gmail.com)
              </a>
              <button
                type="button"
                onClick={() => handleCopyBookingId(sosBooking.id)}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-fk-canvas border border-fk-border text-text-primary rounded-xl text-xs font-bold hover:border-fk-blue"
              >
                <ContentCopyIcon style={{ fontSize: 15 }} />
                <span>{copiedId ? "Booking ID Copied" : "Copy Booking ID"}</span>
              </button>
              <Link
                href="/safety"
                onClick={() => setSosBooking(null)}
                className="w-full flex items-center justify-center gap-1.5 pt-1 text-xs font-bold text-text-muted hover:text-fk-blue"
              >
                <ShieldIcon style={{ fontSize: 14 }} /> View Homies Safety Standards
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderDetails({
  booking,
  user,
  existingReview,
  onReviewed,
  onOpenSos,
}: {
  booking: Order;
  user: AuthSessionUser;
  existingReview?: ServiceReview;
  onReviewed: (review: ServiceReview) => void;
  onOpenSos: () => void;
}) {
  const currentStatus = booking.status;
  const isCompleted =
    currentStatus === "JOB_COMPLETED" || currentStatus === "PAYMENT_SETTLED";
  const [selectedStars, setSelectedStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReview) return;
    setSubmittingReview(true);
    setReviewError("");
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          bookingId: booking.id,
          rating: selectedStars,
          comment: reviewComment.trim(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.review) {
        throw new Error(json?.error || "Could not submit review.");
      }
      onReviewed(json.review as ServiceReview);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };
  const statusVariantMap: Record<
    BookingStatus,
    "info" | "purple" | "warning" | "success" | "default" | "muted"
  > = {
    BOOKING_CONFIRMED: "info",
    TECHNICIAN_ASSIGNED: "purple",
    ON_THE_WAY: "warning",
    JOB_STARTED: "success",
    JOB_COMPLETED: "success",
    PAYMENT_SETTLED: "muted",
  };

  const customerAddress = `${booking.address.line1}, ${booking.address.city} - ${booking.address.pincode}`;
  const pin = addressPin(booking.address);

  return (
    <section className="bg-white border-y sm:border border-fk-border rounded-none sm:rounded-2xl p-4 sm:p-6 sm:shadow-card space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-fk-border">
        <div>
          <h2 className="text-base sm:text-lg font-black text-text-primary">
            {booking.serviceName}
          </h2>
          <p className="text-xs text-text-muted font-medium">Booking ID: {booking.id}</p>
        </div>
        <Badge variant={statusVariantMap[currentStatus]} size="md" dot>
          {currentStatus.replace(/_/g, " ")}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 sm:gap-6">
        {/* Left — Status + OTP + Actions */}
        <div className="md:col-span-3 min-w-0 space-y-3.5">
          <div className="bg-fk-canvas/70 border border-fk-border rounded-xl p-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-text-muted mb-4">
              Order Status
            </h3>
            <StatusStepper
              currentStatus={currentStatus}
              timestamps={{ BOOKING_CONFIRMED: booking.createdAt }}
            />
          </div>

          <BookingOtpPanel
            status={currentStatus}
            startOtp={booking.startOtp}
            endOtp={booking.endOtp}
          />

          <button
            type="button"
            onClick={onOpenSos}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-black hover:bg-rose-600 hover:text-white transition-all"
          >
            <SosIcon fontSize="small" />
            <span>Emergency SOS &amp; Support</span>
          </button>

          {isCompleted && (
            <div className="bg-fk-canvas/70 border border-fk-border rounded-xl p-4 space-y-2.5">
              {existingReview ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-fk-green">
                      ✓ Verified Review Submitted
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-text-primary">
                      <StarIcon className="text-amber-500" style={{ fontSize: 15 }} />
                      {existingReview.rating}.0 / 5
                    </span>
                  </div>
                  {existingReview.comment && (
                    <p className="text-xs text-text-secondary leading-relaxed">
                      &ldquo;{existingReview.comment}&rdquo;
                    </p>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-black text-text-primary">
                      Rate &amp; Review Service
                    </h3>
                    <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Service rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSelectedStars(star)}
                          aria-label={`${star} star${star === 1 ? "" : "s"}`}
                          className="p-1 text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                        >
                          {star <= selectedStars ? (
                            <StarIcon style={{ fontSize: 18 }} />
                          ) : (
                            <StarBorderIcon style={{ fontSize: 18 }} className="text-text-muted" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how the technician performed (published live on the service page)..."
                    className="w-full px-3 py-2 text-xs bg-white text-text-primary border border-fk-border rounded-lg focus:outline-none focus:border-fk-blue"
                  />
                  {reviewError && (
                    <p className="text-[11px] font-semibold text-rose-600">{reviewError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2 rounded-lg bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submittingReview ? "Submitting Review..." : "Submit Verified Review"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right — Booking Details */}
        <div className="md:col-span-2 min-w-0 space-y-3">
          <div className="bg-fk-canvas/70 border border-fk-border rounded-xl p-4 space-y-2">
            <h3 className="text-[11px] font-black text-text-muted uppercase tracking-wider">
              Service Slot &amp; Address
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-text-secondary font-medium">
              <CalendarTodayIcon className="text-fk-blue flex-shrink-0" style={{ fontSize: 13 }} />
              <span>
                {Number.isNaN(Date.parse(booking.scheduledAt))
                  ? booking.scheduledAt
                  : format(new Date(booking.scheduledAt), "EEE, d MMM · h:mm a")}
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-xs text-text-secondary">
              <LocationOnIcon className="text-fk-coral flex-shrink-0 mt-0.5" style={{ fontSize: 14 }} />
              <span>{customerAddress}</span>
            </div>
            {pin && (
              <a
                href={osmLink(pin)}
                target="_blank"
                rel="noopener noreferrer"
                className="pt-1 inline-flex items-center gap-1 text-xs font-extrabold text-fk-blue hover:underline"
              >
                View pin on OpenStreetMap <OpenInNewIcon style={{ fontSize: 14 }} />
              </a>
            )}
          </div>

          {booking.workerName && (
            <div className="bg-fk-canvas/70 border border-fk-border rounded-xl p-4">
              <h3 className="text-[11px] font-black text-text-muted uppercase tracking-wider mb-2.5">
                Assigned Technician
              </h3>
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-10 h-10 bg-fk-blue-light text-fk-blue rounded-full flex items-center justify-center">
                  <PersonIcon fontSize="small" />
                </div>
                <p className="font-extrabold text-text-primary text-sm">{booking.workerName}</p>
              </div>
              {booking.workerPhone && (
                <a
                  href={`tel:${booking.workerPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-fk-blue text-white rounded-lg text-xs font-black hover:bg-fk-blue-dark transition-colors"
                >
                  <PhoneIcon style={{ fontSize: 14 }} /> Call Technician
                </a>
              )}
            </div>
          )}

          <div className="bg-fk-canvas/70 border border-fk-border rounded-xl p-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-text-secondary font-semibold">Total Payable</span>
              <span className="font-black text-text-primary">
                ₹{booking.totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-primary-tint text-primary border border-primary/25">
                {booking.paymentMethod && booking.paymentMethod !== "CASH"
                  ? booking.paymentMethod
                  : "Cash After Service"}
              </span>
              <span className="text-[11px] text-fk-green font-semibold">
                {booking.paymentStatus === "PAID"
                  ? "Payment Received"
                  : "Pay after work & completion OTP"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
