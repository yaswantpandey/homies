"use client";

import React from "react";
import { clsx } from "clsx";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "purple" | "muted";
type BadgeSize = "sm" | "md";

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:  "bg-gray-100 text-gray-700",
  success:  "bg-accent-emerald-light text-accent-emerald",
  warning:  "bg-accent-amber-light text-accent-amber",
  danger:   "bg-accent-red-light text-accent-red",
  info:     "bg-blue-100 text-blue-700",
  purple:   "bg-purple-100 text-purple-700",
  muted:    "bg-gray-100 text-text-muted",
};

const dotColors: Record<BadgeVariant, string> = {
  default:  "bg-gray-500",
  success:  "bg-accent-emerald",
  warning:  "bg-accent-amber",
  danger:   "bg-accent-red",
  info:     "bg-blue-500",
  purple:   "bg-purple-500",
  muted:    "bg-gray-400",
};

export const Badge: React.FC<BadgeProps> = ({
  variant = "default",
  size = "sm",
  dot = false,
  className,
  children,
}) => {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 font-medium rounded-full",
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm",
        variantClasses[variant],
        className
      )}
    >
      {dot && (
        <span className={clsx("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColors[variant])} />
      )}
      {children}
    </span>
  );
};
