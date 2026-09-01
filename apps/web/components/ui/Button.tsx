"use client";

import React from "react";
import Link from "next/link";
import { clsx } from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success" | "outline";
type Size = "xs" | "sm" | "md" | "lg" | "xl";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  href?: string;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-brand-black text-white hover:bg-slate-800 active:scale-[0.98] shadow-sm",
  secondary:
    "bg-accent-indigo text-white hover:bg-indigo-700 active:scale-[0.98] shadow-sm",
  ghost:
    "bg-transparent text-text-primary hover:bg-gray-100 active:bg-gray-200",
  danger:
    "bg-accent-red text-white hover:bg-red-700 active:scale-[0.98]",
  success:
    "bg-accent-emerald text-white hover:bg-emerald-700 active:scale-[0.98]",
  outline:
    "border-2 border-brand-border text-text-primary hover:border-brand-black hover:bg-gray-50 active:scale-[0.98] bg-white",
};

const sizeClasses: Record<Size, string> = {
  xs: "px-2.5 py-1 text-xs rounded-md gap-1",
  sm: "px-3.5 py-1.5 text-sm rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-6 py-3 text-base rounded-xl gap-2",
  xl: "px-8 py-4 text-base rounded-2xl gap-2.5",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  href,
  className,
  children,
  disabled,
  ...props
}) => {
  const combinedClasses = clsx(
    "inline-flex items-center justify-center font-semibold transition-all duration-200 select-none",
    "focus-visible:ring-2 focus-visible:ring-accent-indigo focus-visible:ring-offset-2",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    (disabled || loading) && "opacity-50 cursor-not-allowed pointer-events-none",
    className
  );

  const innerContent = (
    <>
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </>
  );

  if (href && !disabled && !loading) {
    return (
      <Link href={href} className={combinedClasses} onClick={props.onClick as any}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      className={combinedClasses}
      disabled={disabled || loading}
      {...props}
    >
      {innerContent}
    </button>
  );
};
