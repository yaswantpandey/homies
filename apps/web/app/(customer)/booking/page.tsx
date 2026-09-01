"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/store";
import { useAuthStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SlotPicker } from "@/components/services/SlotPicker";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AddIcon from "@mui/icons-material/Add";
import PaymentIcon from "@mui/icons-material/Payment";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import QrCodeIcon from "@mui/icons-material/QrCode";
import ShieldIcon from "@mui/icons-material/Shield";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { format } from "date-fns";
import { clsx } from "clsx";

const PAYMENT_METHODS = [
  { id: "upi",  label: "UPI / QR",      icon: <QrCodeIcon /> },
  { id: "card", label: "Credit / Debit Card", icon: <PaymentIcon /> },
  { id: "wallet", label: "Wallet / Net Banking", icon: <AccountBalanceWalletIcon /> },
];

export default function BookingPage() {
  const { items, subtotal, discountedTotal, scheduledDate, scheduledSlot, setSchedule, selectedAddress, setAddress } = useCartStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState<"address" | "slot" | "payment">("address");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [addressForm, setAddressForm] = useState({
    line1: "", line2: "", city: "Mumbai", state: "Maharashtra", pincode: "400001",
  });
  const [loading, setLoading] = useState(false);

  const tier = user?.membership ?? "FREE";
  const total = discountedTotal(tier);

  const handleConfirmBooking = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2000)); // Stub: replace with API call
    window.location.href = "/orders?new=1";
  };

  const steps = [
    { id: "address", label: "Address" },
    { id: "slot",    label: "Schedule" },
    { id: "payment", label: "Payment" },
  ];

  return (
    <div className="min-h-screen bg-brand-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-extrabold text-text-primary mb-6">Confirm Your Booking</h1>

        {/* Step Progress */}
        <div className="flex items-center gap-0 mb-8 bg-white border border-brand-border rounded-2xl overflow-hidden">
          {steps.map((s, idx) => {
            const isActive = s.id === step;
            const isDone = steps.findIndex((x) => x.id === step) > idx;
            return (
              <button
                key={s.id}
                onClick={() => isDone && setStep(s.id as typeof step)}
                className={clsx(
                  "flex-1 py-3.5 text-sm font-semibold text-center transition-all relative",
                  isActive ? "bg-brand-black text-white" : isDone ? "text-accent-emerald" : "text-text-muted"
                )}
              >
                <span className="flex items-center justify-center gap-1.5">
                  {isDone ? <CheckCircleIcon style={{ fontSize: 16 }} /> : <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-[10px] font-black">{idx + 1}</span>}
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left — Form */}
          <div className="lg:col-span-2 space-y-4">

            {/* ── Step: Address ── */}
            {step === "address" && (
              <div className="bg-white border border-brand-border rounded-2xl p-6 space-y-4 animate-fade-in">
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <LocationOnIcon className="text-accent-indigo" fontSize="small" />
                  Service Address
                </h2>
                <Input label="Flat / House No., Building" placeholder="e.g. Flat 4B, Harmony Heights" required value={addressForm.line1} onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))} />
                <Input label="Street / Locality" placeholder="e.g. Andheri West" value={addressForm.line2} onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="City" value={addressForm.city} onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))} />
                  <Input label="Pincode" value={addressForm.pincode} maxLength={6} inputMode="numeric" onChange={(e) => setAddressForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "") }))} />
                </div>
                <Button fullWidth onClick={() => setStep("slot")} disabled={!addressForm.line1 || !addressForm.pincode}>
                  Save & Continue
                </Button>
              </div>
            )}

            {/* ── Step: Schedule ── */}
            {step === "slot" && (
              <div className="bg-white border border-brand-border rounded-2xl p-6 animate-fade-in">
                <h2 className="text-base font-bold text-text-primary mb-4">Select Date & Time</h2>
                <SlotPicker
                  selectedDate={scheduledDate}
                  selectedSlot={scheduledSlot}
                  onSelect={setSchedule}
                />
                <Button
                  fullWidth
                  className="mt-6"
                  onClick={() => setStep("payment")}
                  disabled={!scheduledDate || !scheduledSlot}
                >
                  Continue to Payment
                </Button>
              </div>
            )}

            {/* ── Step: Payment ── */}
            {step === "payment" && (
              <div className="bg-white border border-brand-border rounded-2xl p-6 space-y-4 animate-fade-in">
                <h2 className="text-base font-bold text-text-primary">Payment Method</h2>
                <div className="grid grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((pm) => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={clsx(
                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-xs font-semibold transition-all",
                        paymentMethod === pm.id
                          ? "border-accent-indigo bg-accent-indigo-light text-accent-indigo"
                          : "border-brand-border text-text-secondary hover:border-brand-black"
                      )}
                    >
                      {pm.icon}
                      {pm.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-start gap-3 p-3 bg-accent-emerald-light border border-accent-emerald/20 rounded-xl">
                  <ShieldIcon className="text-accent-emerald flex-shrink-0 mt-0.5" fontSize="small" />
                  <p className="text-xs text-accent-emerald font-medium">
                    Payment only after job completion. No upfront charges. 100% refund if cancelled before job starts.
                  </p>
                </div>
                <Button fullWidth size="lg" variant="success" loading={loading} onClick={handleConfirmBooking}>
                  {loading ? "Placing Booking..." : `Confirm Booking · ₹${total.toLocaleString("en-IN")}`}
                </Button>
              </div>
            )}
          </div>

          {/* Right — Order Summary */}
          <div className="space-y-4">
            <div className="bg-white border border-brand-border rounded-2xl p-5">
              <h3 className="text-sm font-bold text-text-primary mb-3">Order Summary</h3>
              <div className="space-y-2 mb-4">
                {items.map(({ service, quantity }) => (
                  <div key={service.id} className="flex justify-between text-xs text-text-secondary">
                    <span className="line-clamp-1 flex-1 mr-2">{service.name} × {quantity}</span>
                    <span className="font-semibold text-text-primary">
                      ₹{((service.discountedPrice ?? service.basePrice) * quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-brand-border pt-3">
                <div className="flex justify-between text-sm font-extrabold text-text-primary">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
              {scheduledDate && scheduledSlot && (
                <div className="mt-3 p-2.5 bg-brand-bg rounded-xl text-xs text-text-secondary">
                  <p className="font-semibold text-text-primary">Scheduled</p>
                  <p>{format(new Date(scheduledDate), "EEE, d MMM yyyy")} · {scheduledSlot}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
