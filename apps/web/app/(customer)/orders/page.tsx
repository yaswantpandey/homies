"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StatusStepper } from "@/components/booking/StatusStepper";
import { OTPGate } from "@/components/booking/OTPGate";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import StarIcon from "@mui/icons-material/Star";
import SosIcon from "@mui/icons-material/Sos";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import type { BookingStatus } from "@/lib/types";
import { format } from "date-fns";

// Mock booking data — replace with API fetch
const MOCK_BOOKING = {
  id: "BKG-2024-001",
  status: "ON_THE_WAY" as BookingStatus,
  serviceName: "AC Service (1.5 Ton Split)",
  category: "appliances",
  totalAmount: 499,
  scheduledAt: new Date().toISOString(),
  address: { line1: "Flat 4B, Green Valley Heights", city: "Civil Lines, Prayagraj", pincode: "211001" },
  worker: { name: "Ramesh Kumar", phone: "9876543210", rating: 4.9, jobs: 2341 },
  startOtp: "7842",
  endOtp: "3619",
  timestamps: {
    BOOKING_CONFIRMED:   new Date(Date.now() - 3600000).toISOString(),
    TECHNICIAN_ASSIGNED: new Date(Date.now() - 1800000).toISOString(),
    ON_THE_WAY:          new Date(Date.now() - 600000).toISOString(),
  },
};

export default function OrdersPage() {
  const [otpModal, setOtpModal] = useState<null | "start" | "end">(null);
  const [currentStatus, setCurrentStatus] = useState<BookingStatus>(MOCK_BOOKING.status);
  const booking = { ...MOCK_BOOKING, status: currentStatus };

  const handleOtpSuccess = () => {
    if (otpModal === "start") setCurrentStatus("JOB_STARTED");
    if (otpModal === "end")   setCurrentStatus("JOB_COMPLETED");
    setOtpModal(null);
  };

  const statusVariantMap: Record<BookingStatus, "info" | "purple" | "warning" | "success" | "default" | "muted"> = {
    BOOKING_CONFIRMED:   "info",
    TECHNICIAN_ASSIGNED: "purple",
    ON_THE_WAY:          "warning",
    JOB_STARTED:         "success",
    JOB_COMPLETED:       "success",
    PAYMENT_SETTLED:     "muted",
  };

  const customerAddress = `${booking.address.line1}, ${booking.address.city} - ${booking.address.pincode}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(customerAddress)}`;

  return (
    <div className="min-h-screen bg-brand-bg">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-text-primary">My Booking</h1>
            <p className="text-sm text-text-muted">{booking.id}</p>
          </div>
          <Badge variant={statusVariantMap[currentStatus]} size="md" dot>
            {currentStatus.replace(/_/g, " ")}
          </Badge>
        </div>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Left — Status + Actions */}
          <div className="md:col-span-3 space-y-4">
            {/* Status Stepper */}
            <div className="bg-white border border-brand-border rounded-2xl p-6">
              <h2 className="text-sm font-bold text-text-primary mb-5">Order Status</h2>
              <StatusStepper
                currentStatus={currentStatus}
                timestamps={booking.timestamps as Partial<Record<BookingStatus, string>>}
              />
            </div>

            {/* Action Cards */}
            {currentStatus === "TECHNICIAN_ASSIGNED" && (
              <div className="bg-white border border-brand-border rounded-2xl p-5 animate-fade-in">
                <p className="text-sm text-text-secondary mb-3">
                  When your technician arrives, share the <strong className="text-text-primary">Start OTP</strong> to begin the job.
                </p>
                <Button variant="secondary" onClick={() => setOtpModal("start")}>
                  Enter Job Start OTP
                </Button>
              </div>
            )}
            {currentStatus === "JOB_STARTED" && (
              <div className="bg-white border border-brand-border rounded-2xl p-5 animate-fade-in">
                <p className="text-sm text-text-secondary mb-3">
                  Job is in progress. Once complete, verify with the <strong className="text-text-primary">Completion OTP</strong>.
                </p>
                <Button variant="success" onClick={() => setOtpModal("end")}>
                  Enter Job Completion OTP
                </Button>
              </div>
            )}
            {currentStatus === "JOB_COMPLETED" && (
              <div className="bg-accent-emerald-light border border-accent-emerald/20 rounded-2xl p-5 animate-fade-in">
                <p className="text-sm text-accent-emerald font-bold mb-1">Job Completed!</p>
                <p className="text-sm text-text-secondary">Rate your experience to help other customers.</p>
                <Button variant="success" className="mt-3">Rate & Review</Button>
              </div>
            )}

            {/* SOS Button */}
            <button className="w-full flex items-center justify-center gap-2 py-3 bg-accent-red-light border border-accent-red/20 text-accent-red rounded-2xl text-sm font-bold hover:bg-accent-red hover:text-white transition-all">
              <SosIcon />
              Emergency SOS
            </button>
          </div>

          {/* Right — Booking Details */}
          <div className="md:col-span-2 space-y-4">
            {/* Service Info */}
            <div className="bg-white border border-brand-border rounded-2xl p-5">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Service</h3>
              <p className="font-bold text-text-primary">{booking.serviceName}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <CalendarTodayIcon className="text-text-muted" style={{ fontSize: 13 }} />
                <span className="text-xs text-text-secondary">
                  {format(new Date(booking.scheduledAt), "EEE, d MMM · h:mm a")}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <LocationOnIcon className="text-text-muted" style={{ fontSize: 13 }} />
                <span className="text-xs text-text-secondary line-clamp-1">{customerAddress}</span>
              </div>
            </div>

            {/* Technician Card */}
            {booking.worker && (
              <div className="bg-white border border-brand-border rounded-2xl p-5">
                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Technician</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <PersonIcon className="text-text-muted" />
                  </div>
                  <div>
                    <p className="font-bold text-text-primary text-sm">{booking.worker.name}</p>
                    <div className="flex items-center gap-1">
                      <StarIcon className="text-accent-amber" style={{ fontSize: 12 }} />
                      <span className="text-xs font-bold text-text-primary">{booking.worker.rating}</span>
                      <span className="text-xs text-text-muted">· {booking.worker.jobs.toLocaleString()} jobs</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:+91${booking.worker.phone}`} className="flex-1">
                    <Button variant="outline" size="sm" fullWidth leftIcon={<PhoneIcon style={{ fontSize: 16 }} />}>
                      Call
                    </Button>
                  </a>
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button variant="ghost" size="sm" fullWidth leftIcon={<OpenInNewIcon style={{ fontSize: 16 }} />}>
                      Navigate
                    </Button>
                  </a>
                </div>
              </div>
            )}

            {/* Amount */}
            <div className="bg-white border border-brand-border rounded-2xl p-5">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Amount</span>
                <span className="font-extrabold text-text-primary">₹{booking.totalAmount}</span>
              </div>
              <p className="text-[11px] text-text-muted mt-1">Payable after job completion</p>
            </div>
          </div>
        </div>
      </div>

      {/* OTP Modals */}
      <OTPGate
        isOpen={otpModal === "start"}
        onClose={() => setOtpModal(null)}
        type="start"
        correctOtp={booking.startOtp}
        onSuccess={handleOtpSuccess}
      />
      <OTPGate
        isOpen={otpModal === "end"}
        onClose={() => setOtpModal(null)}
        type="end"
        correctOtp={booking.endOtp}
        onSuccess={handleOtpSuccess}
      />
    </div>
  );
}
