import React, { useId } from "react";
import { clsx } from "clsx";

export interface HomiesMarkProps {
  size?: number;
  onBlue?: boolean;
  className?: string;
}

export function HomiesMark({ size = 36, onBlue = false, className }: HomiesMarkProps) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={clsx(
        "shrink-0 transition-transform",
        onBlue ? "drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]" : "drop-shadow-xs",
        className
      )}
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#115E59" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="#FFFFFF"
        strokeOpacity={onBlue ? 0.5 : 0.22}
        strokeWidth={onBlue ? "2.25" : "1.5"}
      />

      {/* Warm Amber Pitched House Roof */}
      <path
        d="M14 27.5 L32 12 L50 27.5"
        stroke="#F4B544"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 4-Point Service Sparkle */}
      <path
        d="M32 21.5 L34.2 25.3 L38 27.5 L34.2 29.7 L32 33.5 L29.8 29.7 L26 27.5 L29.8 25.3 Z"
        fill="#F4B544"
      />

      {/* Architectural H Monogram */}
      <rect x="19" y="30" width="7" height="22" rx="2.5" fill="#FFFFFF" />
      <rect x="38" y="30" width="7" height="22" rx="2.5" fill="#FFFFFF" />
      <rect x="23" y="38.5" width="18" height="6" rx="2" fill="#FFFFFF" />
    </svg>
  );
}

interface HomiesLogoProps {
  size?: "sm" | "md" | "lg";
  onBlue?: boolean;
  darkText?: boolean;
  badgeOnly?: boolean;
  subtitle?: string;
  subtitleAccent?: string;
  pillText?: string;
  hidePillOnMobile?: boolean;
  hideSubtitleOnMobile?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 30, title: "text-sm sm:text-base", sub: "text-[10px]" },
  md: { icon: 34, title: "text-base sm:text-lg", sub: "text-[10px]" },
  lg: { icon: 42, title: "text-xl sm:text-2xl", sub: "text-[11px]" },
} as const;

export function HomiesLogo({
  size = "md",
  onBlue = false,
  darkText = false,
  badgeOnly = false,
  subtitle,
  subtitleAccent,
  pillText,
  hidePillOnMobile = false,
  hideSubtitleOnMobile = false,
  className,
}: HomiesLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <div className={clsx("inline-flex items-center gap-2", className)}>
      <HomiesMark size={dims.icon} onBlue={onBlue} />
      {!badgeOnly && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={clsx(
                "font-extrabold tracking-tight uppercase",
                dims.title,
                darkText ? "text-primary" : "text-white"
              )}
            >
              HOMIES
            </span>
            {pillText && (
              <span
                className={clsx(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                  hidePillOnMobile && "hidden sm:inline-flex",
                  darkText
                    ? "bg-primary-tint text-primary border-primary/25"
                    : "bg-white/15 text-white border-white/25"
                )}
              >
                {pillText}
              </span>
            )}
          </div>
          {subtitle && (
            <span
              className={clsx(
                "font-semibold tracking-wide mt-0.5 items-center gap-1",
                hideSubtitleOnMobile ? "hidden sm:flex" : "flex",
                dims.sub,
                darkText ? "text-ink-muted" : "text-emerald-100"
              )}
            >
              <span>{subtitle}</span>
              {subtitleAccent && (
                <span className={clsx("font-bold", darkText ? "text-primary" : "text-[#F4B544]")}>
                  {subtitleAccent}
                </span>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
