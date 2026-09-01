"use client";

import React from "react";
import { clsx } from "clsx";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import PendingIcon from "@mui/icons-material/Pending";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import BuildIcon from "@mui/icons-material/Build";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PaymentsIcon from "@mui/icons-material/Payments";
import { BOOKING_STEPS } from "@/lib/constants";
import type { BookingStatus } from "@/lib/types";

const STEP_ICONS: Record<string, React.ReactNode> = {
  BOOKING_CONFIRMED:   <AssignmentTurnedInIcon />,
  TECHNICIAN_ASSIGNED: <PersonPinCircleIcon />,
  ON_THE_WAY:          <DirectionsRunIcon />,
  JOB_STARTED:         <BuildIcon />,
  JOB_COMPLETED:       <TaskAltIcon />,
  PAYMENT_SETTLED:     <PaymentsIcon />,
};

interface StatusStepperProps {
  currentStatus: BookingStatus;
  timestamps?: Partial<Record<BookingStatus, string>>;
}

export function StatusStepper({ currentStatus, timestamps = {} }: StatusStepperProps) {
  const currentIndex = BOOKING_STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <div className="py-2">
      <div className="relative">
        {BOOKING_STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isPending = index > currentIndex;
          const isLast = index === BOOKING_STEPS.length - 1;

          return (
            <div key={step.status} className="relative flex gap-4">
              {/* Left Column — Icon + Line */}
              <div className="flex flex-col items-center">
                {/* Step Icon */}
                <div
                  className={clsx(
                    "w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all duration-300 flex-shrink-0",
                    isCompleted && "bg-accent-emerald text-white",
                    isCurrent && "bg-brand-black text-white ring-4 ring-brand-black/20",
                    isPending && "bg-white border-2 border-brand-border text-text-muted"
                  )}
                >
                  {isCompleted
                    ? <CheckCircleIcon style={{ fontSize: 22 }} />
                    : isCurrent
                    ? <span className="text-sm">{STEP_ICONS[step.status]}</span>
                    : <RadioButtonUncheckedIcon style={{ fontSize: 18 }} />}
                </div>
                {/* Connector Line */}
                {!isLast && (
                  <div
                    className={clsx(
                      "w-0.5 flex-1 min-h-[40px] mt-1 mb-1 transition-all duration-500",
                      isCompleted ? "bg-accent-emerald" : "bg-brand-border"
                    )}
                  />
                )}
              </div>

              {/* Right Column — Content */}
              <div className={clsx("pb-6 flex-1 min-w-0", isLast && "pb-0")}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className={clsx(
                        "text-sm font-bold leading-tight",
                        isCompleted && "text-accent-emerald",
                        isCurrent && "text-text-primary",
                        isPending && "text-text-muted"
                      )}
                    >
                      {step.label}
                      {isCurrent && (
                        <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-brand-black text-white text-[10px] font-bold rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald animate-pulse" />
                          Live
                        </span>
                      )}
                    </p>
                    <p
                      className={clsx(
                        "text-xs mt-0.5",
                        isCompleted || isCurrent ? "text-text-secondary" : "text-text-muted"
                      )}
                    >
                      {step.description}
                    </p>
                  </div>
                  {timestamps[step.status as BookingStatus] && (
                    <span className="text-[11px] text-text-muted flex-shrink-0">
                      {new Date(timestamps[step.status as BookingStatus]!).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
