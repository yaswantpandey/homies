"use client";

import React, { useState } from "react";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ShieldIcon from "@mui/icons-material/Shield";
import type { BookingStatus } from "@/lib/types";
import { clsx } from "clsx";

interface BookingOtpPanelProps {
  status: BookingStatus | string;
  startOtp?: string;
  endOtp?: string;
  compact?: boolean;
}

export function resolveOtpStates(status: BookingStatus | string) {
  const startVerified =
    status === "JOB_STARTED" || status === "JOB_COMPLETED" || status === "PAYMENT_SETTLED";
  const endVerified = status === "JOB_COMPLETED" || status === "PAYMENT_SETTLED";
  const startActive = status === "ON_THE_WAY";
  const endActive = status === "JOB_STARTED";
  return { startVerified, endVerified, startActive, endActive };
}

function OtpDigits({ code, masked }: { code: string; masked: boolean }) {
  const chars = masked ? ["•", "•", "•", "•"] : code.slice(0, 4).split("");
  return (
    <div className="flex items-center gap-1.5" aria-label={masked ? "Hidden OTP" : `OTP ${code}`}>
      {chars.map((ch, idx) => (
        <span
          key={idx}
          className={clsx(
            "w-8 h-9 rounded-lg border flex items-center justify-center font-mono text-base font-extrabold select-all",
            masked
              ? "bg-elevated border-line text-ink-secondary"
              : "bg-surface border-primary/35 text-primary shadow-xs"
          )}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

export function BookingOtpPanel({
  status,
  startOtp,
  endOtp,
  compact = false,
}: BookingOtpPanelProps) {
  const [revealEndEarly, setRevealEndEarly] = useState(false);
  const [hideStart, setHideStart] = useState(false);
  const [copiedField, setCopiedField] = useState<"start" | "end" | null>(null);

  if (!startOtp && !endOtp) return null;

  const { startVerified, endVerified, startActive, endActive } = resolveOtpStates(status);

  const handleCopy = async (field: "start" | "end", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {startOtp && (
          <div
            className={clsx(
              "px-2.5 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5",
              startVerified
                ? "bg-elevated border-line text-status-success"
                : "bg-primary-tint border-primary/35 text-primary"
            )}
          >
            {startVerified ? (
              <>
                <CheckCircleIcon style={{ fontSize: 13 }} />
                <span>Start OTP Verified</span>
              </>
            ) : (
              <>
                <span>Start OTP:</span>
                <span className="font-mono">{startOtp}</span>
              </>
            )}
          </div>
        )}
        {endOtp && (
          <div
            className={clsx(
              "px-2.5 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5",
              endVerified
                ? "bg-elevated border-line text-status-success"
                : endActive
                ? "bg-accent-amber-light border-accent/45 text-ink"
                : "bg-elevated border-line text-ink-secondary"
            )}
          >
            {endVerified ? (
              <>
                <CheckCircleIcon style={{ fontSize: 13 }} />
                <span>End OTP Verified</span>
              </>
            ) : endActive || revealEndEarly ? (
              <>
                <span>End OTP:</span>
                <span className="font-mono">{endOtp}</span>
              </>
            ) : (
              <>
                <span>End OTP: ••••</span>
                <button
                  type="button"
                  onClick={() => setRevealEndEarly(true)}
                  aria-label="Show completion OTP"
                  className="text-primary underline font-semibold ml-0.5"
                >
                  Show
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-elevated/60 border border-line rounded-xl p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldIcon className="text-primary" style={{ fontSize: 16 }} />
          <h3 className="text-xs font-black uppercase tracking-wider text-ink">
            In-App Job OTP Verification
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-ink-secondary">
          Required to start &amp; complete service
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* 1. Start Work OTP */}
        {startOtp && (
          <div
            className={clsx(
              "rounded-xl border p-3 space-y-2 transition-colors min-w-0",
              startVerified
                ? "bg-surface border-line"
                : startActive
                ? "bg-primary-tint/90 border-primary ring-1 ring-primary/25"
                : "bg-surface border-line"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-ink">1. Booking Start OTP</span>
              {startVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-elevated text-status-success text-[10px] font-bold">
                  <CheckCircleIcon style={{ fontSize: 12 }} />
                  Verified
                </span>
              ) : (
                <span
                  className={clsx(
                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                    startActive
                      ? "bg-primary-cta text-white"
                      : "bg-primary-tint text-primary"
                  )}
                >
                  {startActive ? "Share on Arrival" : "Ready"}
                </span>
              )}
            </div>

            {startVerified ? (
              <p className="text-xs text-ink-secondary leading-relaxed">
                Technician start code verified at arrival.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <OtpDigits code={startOtp} masked={hideStart} />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setHideStart((v) => !v)}
                      aria-label={hideStart ? "Show Start OTP" : "Hide Start OTP"}
                      className="w-8 h-8 rounded-lg bg-elevated border border-line hover:border-primary/40 flex items-center justify-center text-ink-secondary hover:text-primary"
                    >
                      {hideStart ? (
                        <VisibilityIcon style={{ fontSize: 15 }} />
                      ) : (
                        <VisibilityOffIcon style={{ fontSize: 15 }} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy("start", startOtp)}
                      aria-label="Copy Start OTP"
                      className="h-8 px-2.5 rounded-lg bg-elevated border border-line hover:border-primary/40 inline-flex items-center gap-1 text-[11px] font-bold text-ink"
                    >
                      <ContentCopyIcon style={{ fontSize: 13 }} />
                      <span>{copiedField === "start" ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-ink-secondary leading-snug">
                  Share ONLY when the technician reaches your doorstep to begin work.
                </p>
              </>
            )}
          </div>
        )}

        {/* 2. Job End OTP */}
        {endOtp && (
          <div
            className={clsx(
              "rounded-xl border p-3 space-y-2 transition-colors min-w-0",
              endVerified
                ? "bg-surface border-line"
                : endActive
                ? "bg-accent-amber-light border-accent ring-1 ring-accent/40"
                : "bg-surface border-line"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-ink">2. Job End OTP</span>
              {endVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-elevated text-status-success text-[10px] font-bold">
                  <CheckCircleIcon style={{ fontSize: 12 }} />
                  Verified
                </span>
              ) : endActive ? (
                <span className="px-2 py-0.5 rounded-full bg-[#F4B544] text-[#172B3A] text-[10px] font-extrabold uppercase">
                  Share After Work
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-elevated text-ink-secondary text-[10px] font-bold uppercase">
                  <LockOutlinedIcon style={{ fontSize: 11 }} />
                  After Start
                </span>
              )}
            </div>

            {endVerified ? (
              <p className="text-xs text-ink-secondary leading-relaxed">
                Service completion verified by customer OTP.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <OtpDigits code={endOtp} masked={!endActive && !revealEndEarly} />
                  <div className="flex items-center gap-1 shrink-0">
                    {!endActive && (
                      <button
                        type="button"
                        onClick={() => setRevealEndEarly((v) => !v)}
                        aria-label={revealEndEarly ? "Hide End OTP" : "Reveal End OTP"}
                        className="h-8 px-2.5 rounded-lg bg-elevated border border-line hover:border-primary/40 inline-flex items-center gap-1 text-[11px] font-bold text-ink"
                      >
                        {revealEndEarly ? (
                          <VisibilityOffIcon style={{ fontSize: 14 }} />
                        ) : (
                          <VisibilityIcon style={{ fontSize: 14 }} />
                        )}
                        <span>{revealEndEarly ? "Hide" : "View"}</span>
                      </button>
                    )}
                    {(endActive || revealEndEarly) && (
                      <button
                        type="button"
                        onClick={() => handleCopy("end", endOtp)}
                        aria-label="Copy End OTP"
                        className="h-8 px-2.5 rounded-lg bg-elevated border border-line hover:border-primary/40 inline-flex items-center gap-1 text-[11px] font-bold text-ink"
                      >
                        <ContentCopyIcon style={{ fontSize: 13 }} />
                        <span>{copiedField === "end" ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-ink-secondary leading-snug">
                  {endActive
                    ? "Inspect finished work first, then share to close booking & pay cash."
                    : "Unlocks automatically when job starts. Keep private until work is done."}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
