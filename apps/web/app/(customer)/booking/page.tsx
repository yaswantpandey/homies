"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/store";
import { useAuthStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SlotPicker } from "@/components/services/SlotPicker";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { ServiceMap } from "@/components/booking/ServiceMap";
import { addressPin, Pin, osmLink } from "@/lib/location";
import { useFirebaseAuth } from "@/components/auth/AuthProvider";
import { createIdempotencyKey, dedupeInFlight } from "@/lib/request-dedupe";
import { fetchWithRetry } from "@/lib/resilient-fetch";
import PaymentIcon from "@mui/icons-material/Payment";
import PaymentsIcon from "@mui/icons-material/Payments";
import QrCodeIcon from "@mui/icons-material/QrCode";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ShieldIcon from "@mui/icons-material/Shield";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { validWindow } from "@/lib/service-schedule";
import { isServerAuthReady } from "@/lib/server-health";
import { clsx } from "clsx";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { useLiveCatalog } from "@/lib/use-catalog";
import { calculateBookingLinePricing, getMembershipDiscountPercent } from "@/lib/pricing-helpers";

const PAYMENT_METHODS = [
  {
    id: "cash",
    label: "Cash After Service",
    sub: "Pay cash after work & End OTP",
    icon: <PaymentsIcon />,
    available: true,
  },
  {
    id: "upi",
    label: "UPI / QR",
    sub: "Online gateway coming soon",
    icon: <QrCodeIcon />,
    available: false,
  },
  {
    id: "card",
    label: "Cards & Net Banking",
    sub: "Online gateway coming soon",
    icon: <PaymentIcon />,
    available: false,
  },
] as const;

export default function BookingPage() {
  const { items, pincode, updateQty, scheduledDate, scheduledSlot, setSchedule, selectedAddress, setAddress, couponCode, setCouponCode } = useCartStore();
  const { user, signOut } = useAuthStore();
  const { membershipPlans, coupons } = useLiveCatalog();

  const [step, setStep] = useState<"address" | "slot" | "payment">(
    selectedAddress?.line1 ? "slot" : "address"
  );
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "card">("cash");
  const [notes, setNotes] = useState("");
  const [couponInput, setCouponInput] = useState(couponCode ?? "");
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const { firebaseUser } = useFirebaseAuth();
  const [pin, setPin] = useState<Pin | null>(() => addressPin(selectedAddress));
  const [error, setError] = useState("");
  const [addressForm, setAddressForm] = useState({
    line1: selectedAddress?.line1 ?? "", line2: selectedAddress?.line2 ?? "",
  });
  React.useEffect(() => {
    setPin(addressPin(selectedAddress));
    if (!selectedAddress?.line1) setStep("address");
  }, [selectedAddress, pincode]);
  const saveAddress = () => {
    if (!pin || !addressForm.line1.trim()) return;
    setAddress({ ...addressForm, ...pin, city: "Prayagraj", state: "Uttar Pradesh",
      id: "service", label: "Home", isDefault: false });
    setStep("slot");
    setError("");
  };
  const [loading, setLoading] = useState(false);

  const tier = user?.membership ?? "FREE";
  const activeCouponObj = React.useMemo(
    () => (couponCode ? coupons.find((c) => c.isActive !== false && c.code === couponCode) ?? null : null),
    [couponCode, coupons]
  );

  const pricingBreakdown = React.useMemo(() => {
    let rawSubtotal = 0;
    let memberDiscount = 0;
    let couponDiscount = 0;
    let payable = 0;

    for (const { service, quantity } of items) {
      const unitPrice = service.discountedPrice ?? service.basePrice;
      const line = calculateBookingLinePricing({
        unitPrice,
        membershipTier: tier,
        plans: membershipPlans,
        coupon: activeCouponObj,
      });
      rawSubtotal += line.baseUnit * quantity;
      memberDiscount += line.memberDiscountAmount * quantity;
      couponDiscount += line.couponDiscountAmount * quantity;
      payable += line.finalUnit * quantity;
    }

    return {
      rawSubtotal,
      memberDiscount,
      memberPct: getMembershipDiscountPercent(tier, membershipPlans),
      couponDiscount,
      payable,
    };
  }, [items, tier, membershipPlans, activeCouponObj]);

  const total = items.length ? pricingBreakdown.payable : 0;

  const handleApplyCoupon = (rawCode?: string) => {
    const code = (rawCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponCode(null);
      setCouponInput("");
      setCouponFeedback(null);
      return;
    }
    const found = coupons.find((c) => c.isActive !== false && c.code === code);
    if (!found) {
      setCouponFeedback({ ok: false, msg: `Coupon '${code}' is invalid or expired.` });
      return;
    }
    const anyEligible = items.some(({ service }) => {
      const line = calculateBookingLinePricing({
        unitPrice: service.discountedPrice ?? service.basePrice,
        membershipTier: tier,
        plans: membershipPlans,
        coupon: found,
      });
      return line.couponDiscountAmount > 0;
    });
    if (!anyEligible) {
      setCouponFeedback({
        ok: false,
        msg: `${found.code} applies on a service at or above ₹${found.minOrder.toLocaleString("en-IN")} after membership savings.`,
      });
      return;
    }
    setCouponCode(found.code);
    setCouponInput(found.code);
    setCouponFeedback({ ok: true, msg: `Applied ${found.code} (${found.discountPercent}% off up to ₹${found.maxDiscount}).` });
  };

  // Retain only unresolved units for an unchanged checkout, including after a lost response.
  const pendingUnits = React.useRef(new Map<string, string[]>());

  const handleConfirmBooking = async () => {
    if (!selectedAddress || !scheduledDate || !scheduledSlot || !items.length || !firebaseUser || loading) return;
    if (!validWindow(scheduledDate, scheduledSlot)) {
      setStep("slot");
      setError("That time is no longer available. Choose a new slot.");
      return;
    }
    setLoading(true);
    setError("");
    let completed = 0;
    try {
      await dedupeInFlight(`booking:submit:${firebaseUser.uid}`, async () => {
        if (!(await isServerAuthReady())) throw new Error("Booking is temporarily unavailable. Your cart is saved.");
        const token = await firebaseUser.getIdToken();
        const scheduledAt = scheduledDate + " " + scheduledSlot;
        const unitTasks: Array<{ serviceId: string; group: string; idempotencyKey: string }> = [];
        const groups = new Map<string, string[]>();
        for (const { service, quantity } of items) {
          const group = JSON.stringify([firebaseUser.uid, service.id, scheduledAt, selectedAddress, notes.trim(), couponCode]);
          const keys = pendingUnits.current.get(group)?.slice(0, quantity) ?? [];
          while (keys.length < quantity) keys.push(createIdempotencyKey("bk"));
          groups.set(group, keys);
          for (const idempotencyKey of keys) unitTasks.push({ serviceId: service.id, group, idempotencyKey });
        }
        pendingUnits.current = groups;

        // Execute independent unit bookings in bounded parallel batches of 4
        const BATCH_SIZE = 4;
        for (let idx = 0; idx < unitTasks.length; idx += BATCH_SIZE) {
          const batch = unitTasks.slice(idx, idx + BATCH_SIZE);
          const settled = await Promise.allSettled(
            batch.map(async (task) => {
              const serviceObj = items.find((i) => i.service.id === task.serviceId)?.service;
              const unitLine = serviceObj
                ? calculateBookingLinePricing({
                    unitPrice: serviceObj.discountedPrice ?? serviceObj.basePrice,
                    membershipTier: tier,
                    plans: membershipPlans,
                    coupon: activeCouponObj,
                  })
                : null;
              const sendCoupon = unitLine && unitLine.couponDiscountAmount > 0 ? unitLine.couponCode : null;

              const response = await fetchWithRetry("/api/bookings", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: "Bearer " + token,
                  "Idempotency-Key": task.idempotencyKey,
                },
                body: JSON.stringify({
                  serviceId: task.serviceId,
                  address: selectedAddress,
                  scheduledAt,
                  paymentMethod: "CASH",
                  ...(sendCoupon ? { couponCode: sendCoupon } : {}),
                  ...(notes.trim() ? { notes: notes.trim() } : {}),
                }),
              });
              if (!response.ok) {
                const payload = await response.json().catch(() => null);
                if (response.status === 422) setStep("address");
                if (payload?.code === "INVALID_SLOT") setStep("slot");
                throw new Error(
                  payload?.error ||
                    (response.status === 422
                      ? "Please verify your service pin again."
                      : "Booking failed. Check your orders before retrying.")
                );
              }
              const keys = groups.get(task.group) ?? [];
              groups.set(task.group, keys.filter((key) => key !== task.idempotencyKey));
              updateQty(task.serviceId, -1);
              completed++;
            })
          );
          const firstFailure = settled.find((r) => r.status === "rejected");
          if (firstFailure && firstFailure.status === "rejected") {
            throw firstFailure.reason instanceof Error
              ? firstFailure.reason
              : new Error("Booking failed. Check your orders before retrying.");
          }
        }
      });
      window.location.assign("/orders?new=1");
    } catch (err) {
      setError((completed ? completed + " booked. " : "") + (err instanceof Error ? err.message : "Please try again."));
      setLoading(false);
    }
  };

  const steps = [
    { id: "address", label: "Address", num: 2 },
    { id: "slot",    label: "Slot",    num: 3 },
    { id: "payment", label: "Summary", num: 4 },
  ] as const;

  const activeIdx = steps.findIndex((x) => x.id === step);

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20">
      {/* Screen 4 Top Title Bar */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (step === "payment") setStep("slot");
              else if (step === "slot") setStep("address");
              else window.history.back();
            }}
            aria-label="Go back"
            className="w-9 h-9 rounded-full hover:bg-elevated flex items-center justify-center text-ink transition-colors"
          >
            <ArrowBackIcon style={{ fontSize: 20 }} />
          </button>
          <h1 className="font-display text-lg sm:text-xl font-bold text-ink">
            Book a Slot
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {user?.isTechnician ? (
          <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 text-center max-w-lg mx-auto shadow-card space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-accent-amber-light text-status-warning border border-[#F4B544]/40 flex items-center justify-center mx-auto">
              <ShieldIcon style={{ fontSize: 28 }} />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                Booking Is Restricted to Customers
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed">
                This account is registered as a Homies Technician Partner
                {user.workerPartnerRef ? ` (${user.workerPartnerRef})` : ""}. Technicians can
                only accept and complete assigned customer jobs — use a separate customer account
                to book home services.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <Link
                href="/worker"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
              >
                Open Technician Job Portal
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-elevated border border-line hover:border-primary/40 text-ink text-xs sm:text-sm font-semibold transition-colors"
              >
                Back to Profile
              </Link>
            </div>
            <button
              type="button"
              onClick={() => signOut()}
              className="text-xs font-semibold text-ink-secondary hover:text-accent-red underline"
            >
              Sign out to sign in with a customer account
            </button>
          </div>
        ) : !items.length && !loading ? (
          <div className="bg-surface border border-line rounded-2xl p-8 text-center max-w-lg mx-auto shadow-card space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary flex items-center justify-center mx-auto">
              <ShoppingCartOutlinedIcon style={{ fontSize: 28 }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">No Services in Cart Yet</h2>
              <p className="text-xs text-ink-secondary mt-1">
                Pick a service first, then choose your Prayagraj address, slot, and Cash After Service.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-sm font-bold shadow-xs transition-colors"
            >
              Browse Home Services
            </Link>
          </div>
        ) : (
        <>
        {/* 4-Stage Visual Progress Stepper matching Screen 4 */}
        <div className="bg-surface border border-line rounded-2xl p-4 sm:px-6 mb-6 shadow-card">
          <div className="grid grid-cols-4 items-center gap-2">
            <Link href="/services" className="flex flex-col items-center text-center group">
              <span className="w-7 h-7 rounded-full bg-primary-cta text-white flex items-center justify-center text-xs font-bold">
                <CheckCircleIcon style={{ fontSize: 16 }} />
              </span>
              <span className="text-[11px] font-semibold text-primary mt-1 group-hover:underline">
                1. Service
              </span>
            </Link>

            {steps.map((s, idx) => {
              const isActive = s.id === step;
              const isDone = activeIdx > idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => isDone && setStep(s.id)}
                  disabled={!isDone && !isActive}
                  className="flex flex-col items-center text-center disabled:cursor-default"
                >
                  <span
                    className={clsx(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors",
                      isDone
                        ? "bg-primary-cta text-white border-primary-cta"
                        : isActive
                        ? "bg-primary-cta text-white border-primary-cta ring-4 ring-primary-tint"
                        : "bg-elevated text-ink-secondary border-line"
                    )}
                  >
                    {isDone ? <CheckCircleIcon style={{ fontSize: 16 }} /> : s.num}
                  </span>
                  <span
                    className={clsx(
                      "text-[11px] mt-1 font-semibold",
                      isActive || isDone ? "text-primary" : "text-ink-secondary"
                    )}
                  >
                    {s.num}. {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — Form */}
          <div className="min-w-0 lg:col-span-2 space-y-4">

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-accent-red-light border border-accent-red/20 p-3 text-sm text-accent-red font-medium flex items-center justify-between gap-3"
              >
                <span>{error}</span>
                {step === "payment" && firebaseUser && items.length > 0 && selectedAddress && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleConfirmBooking}
                    className="px-3 py-1 rounded-lg bg-accent-red text-white text-xs font-bold shrink-0 hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Compact Deliver To Banner when past address step */}
            {step !== "address" && selectedAddress?.line1 && (
              <div className="bg-surface border border-line rounded-2xl p-4 flex items-center justify-between gap-3 shadow-card">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                    Deliver to:
                  </p>
                  <p className="text-sm font-bold text-ink truncate mt-0.5">
                    {selectedAddress.line1}
                    {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""},{" "}
                    Prayagraj - {pin?.pincode ?? pincode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("address")}
                  className="px-3 py-1.5 rounded-lg border border-line bg-elevated hover:border-primary text-xs font-semibold text-primary shrink-0 transition-colors"
                >
                  Change
                </button>
              </div>
            )}

            {/* ── Step 2: Address ── */}
            {step === "address" && (
              <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6 space-y-4 animate-fade-in shadow-card">
                <h2 className="text-base font-bold text-ink flex items-center gap-2">
                  <LocationOnIcon className="text-primary" fontSize="small" />
                  Service Address in Prayagraj
                </h2>
                <ServiceMap key={selectedAddress?.latitude + ":" + selectedAddress?.longitude + ":" + pincode} initial={pin} area={pincode} onChange={setPin} />
                <Input maxLength={200} label="Flat / House No., Building" placeholder="e.g. 42B, Tagore Town or Flat 4B" required value={addressForm.line1} onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))} />
                <Input label="Street / Locality" placeholder="e.g. Civil Lines" value={addressForm.line2} onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))} />
                <p className="text-sm text-ink-secondary">Prayagraj, Uttar Pradesh {pin && " · " + pin.pincode}</p>
                <Button fullWidth onClick={saveAddress} disabled={!addressForm.line1.trim() || !pin}>
                  Save Address &amp; Choose Slot
                </Button>
              </div>
            )}

            {/* ── Step 3: Schedule Slot ── */}
            {step === "slot" && (
              <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6 animate-fade-in shadow-card">
                <h2 className="text-base font-bold text-ink mb-4">Select Date &amp; Time</h2>
                <SlotPicker
                  selectedDate={scheduledDate}
                  selectedSlot={scheduledSlot}
                  onSelect={setSchedule}
                />
                <Button
                  fullWidth
                  size="lg"
                  className="mt-6"
                  onClick={() => { setError(""); setStep("payment"); }}
                  disabled={!scheduledDate || !scheduledSlot}
                >
                  Confirm Slot &amp; Review · ₹{total.toLocaleString("en-IN")}
                </Button>
              </div>
            )}

            {/* ── Step 4: Summary & Payment ── */}
            {step === "payment" && (
              <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6 space-y-4 animate-fade-in shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-ink">Summary &amp; Payment Method</h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary border border-primary/25">
                    Pay Cash After Work
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        disabled={!pm.available}
                        aria-disabled={!pm.available}
                        onClick={() => {
                          if (pm.available) setPaymentMethod(pm.id);
                        }}
                        className={clsx(
                          "relative flex sm:flex-col items-center justify-between sm:justify-center gap-2 p-3.5 sm:p-4 rounded-xl border-2 text-xs font-semibold transition-all text-left sm:text-center",
                          !pm.available
                            ? "border-line bg-elevated/40 text-ink-secondary/65 cursor-not-allowed opacity-75"
                            : selected
                            ? "border-primary bg-primary-tint text-primary cursor-pointer shadow-xs"
                            : "border-line bg-elevated/30 text-ink-secondary hover:border-primary/40 cursor-pointer"
                        )}
                      >
                        <div className="flex sm:flex-col items-center gap-2">
                          {pm.icon}
                          <div>
                            <p className="font-bold text-ink">{pm.label}</p>
                            <p className="text-[10px] text-ink-secondary font-medium mt-0.5">
                              {pm.sub}
                            </p>
                          </div>
                        </div>
                        <span
                          className={clsx(
                            "text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0",
                            pm.available
                              ? "bg-primary-cta text-white"
                              : "bg-elevated border border-line text-ink-secondary"
                          )}
                        >
                          {pm.available ? "Active" : "Soon"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-bold text-ink mb-1.5"
                  >
                    Instructions for Technician (Optional)
                  </label>
                  <input
                    id="booking-notes"
                    type="text"
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Call at gate / AC unit on 2nd floor"
                    className="w-full h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>

                {coupons.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-elevated/60 border border-line space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                        <LocalOfferOutlinedIcon className="text-primary" style={{ fontSize: 15 }} />
                        Promo Coupon (from DB)
                      </span>
                      {couponCode && (
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon("")}
                          className="text-[11px] font-semibold text-accent-red hover:underline cursor-pointer"
                        >
                          Remove {couponCode}
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={24}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter coupon code"
                        aria-label="Promo coupon code"
                        className="flex-1 min-w-0 h-10 px-3 text-xs font-bold uppercase bg-surface text-ink border border-line rounded-lg focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-4 h-10 rounded-lg bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {coupons.filter((c) => c.isActive !== false).map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className={clsx(
                            "px-2.5 py-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer",
                            couponCode === c.code
                              ? "bg-primary-cta text-white border-primary-cta"
                              : "bg-surface text-ink-secondary border-line hover:border-primary hover:text-primary"
                          )}
                        >
                          {c.code} · {c.discountPercent}% OFF (min ₹{c.minOrder})
                        </button>
                      ))}
                    </div>
                    {couponFeedback && (
                      <p
                        className={clsx(
                          "text-[11px] font-semibold",
                          couponFeedback.ok ? "text-status-success" : "text-accent-red"
                        )}
                      >
                        {couponFeedback.msg}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-start gap-3 p-3.5 bg-primary-tint/50 border border-primary/20 rounded-xl">
                  <ShieldIcon className="text-primary flex-shrink-0 mt-0.5" fontSize="small" />
                  <p className="text-xs text-ink font-medium">
                    Pay ₹{total.toLocaleString("en-IN")} in cash directly to the verified technician after service completion &amp; End OTP. Online payment gateway options coming soon.
                  </p>
                </div>
                {!firebaseUser && <Link className="block text-sm font-bold text-primary hover:underline" href="/auth?next=/booking">Sign in to place your booking →</Link>}
                <Button fullWidth size="lg" variant="primary" disabled={!firebaseUser || !items.length || !selectedAddress} loading={loading} onClick={handleConfirmBooking}>
                  {loading ? "Placing Booking..." : `Confirm Booking · Pay ₹${total.toLocaleString("en-IN")} Cash`}
                </Button>
              </div>
            )}
          </div>

          {/* Right — Summary Card */}
          <div className="space-y-4">
            <div className="bg-surface border border-line rounded-2xl p-5 shadow-card">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-secondary pb-3 mb-3 border-b border-line">Price Details</h3>
              <div className="space-y-2 mb-4">
                {items.map(({ service, quantity }) => (
                  <div key={service.id} className="flex justify-between text-xs text-ink-secondary">
                    <span className="line-clamp-1 flex-1 mr-2">{service.name} × {quantity}</span>
                    <span className="font-semibold text-ink">
                      ₹{((service.discountedPrice ?? service.basePrice) * quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-line pt-3 space-y-1.5">
                {pricingBreakdown.memberDiscount > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-status-success">
                    <span>{pricingBreakdown.memberPct}% Membership Discount</span>
                    <span>−₹{pricingBreakdown.memberDiscount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {pricingBreakdown.couponDiscount > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-status-success">
                    <span>Coupon ({couponCode})</span>
                    <span>−₹{pricingBreakdown.couponDiscount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-ink pt-1">
                  <span>Total Payable (Cash)</span>
                  <span className="text-primary">₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
              {pin && step !== "address" && (
                <a href={osmLink(pin)} target="_blank" rel="noopener noreferrer" className="block mt-3 text-xs font-bold text-primary hover:underline">
                  View service pin · {pin.pincode}
                </a>
              )}
              {scheduledDate && scheduledSlot && (
                <div className="mt-3 p-3 bg-elevated rounded-xl text-xs text-ink-secondary border border-line/60">
                  <p className="font-semibold text-ink">Scheduled Slot</p>
                  <p className="mt-0.5">{new Date(scheduledDate + "T00:00:00Z").toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" })} · {scheduledSlot} IST</p>
                </div>
              )}
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
