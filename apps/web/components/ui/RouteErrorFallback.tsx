"use client";

import React from "react";
import Link from "next/link";
import RefreshIcon from "@mui/icons-material/Refresh";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HomeIcon from "@mui/icons-material/Home";

export function RouteErrorFallback({
  title = "Something went wrong",
  message = "An unexpected issue interrupted this screen. Your data is safe—try reloading.",
  reset,
  homeHref = "/",
  homeLabel = "Back to Home",
}: {
  title?: string;
  message?: string;
  reset: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  return (
    <div className="min-h-[60vh] bg-canvas text-ink flex items-center justify-center px-4 py-12">
      <div
        role="alert"
        className="w-full max-w-md bg-surface border border-line rounded-2xl p-6 shadow-card text-center space-y-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-accent-red-light text-accent-red flex items-center justify-center mx-auto">
          <ErrorOutlineIcon style={{ fontSize: 24 }} />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-lg font-extrabold text-ink">{title}</h1>
          <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">{message}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            <RefreshIcon style={{ fontSize: 16 }} />
            Try Again
          </button>
          <Link
            href={homeHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-line bg-elevated hover:border-primary/40 text-xs sm:text-sm font-semibold text-ink"
          >
            <HomeIcon style={{ fontSize: 16 }} />
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
