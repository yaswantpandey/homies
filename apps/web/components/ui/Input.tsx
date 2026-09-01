"use client";

import React from "react";
import { clsx } from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leftAdornment,
  rightAdornment,
  fullWidth = true,
  className,
  id,
  ...props
}) => {
  const inputId = id ?? label?.toLowerCase().replace(/\s/g, "-");

  return (
    <div className={clsx("flex flex-col gap-1.5", fullWidth && "w-full")}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-semibold text-text-primary"
        >
          {label}
          {props.required && <span className="text-accent-red ml-1">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {leftAdornment && (
          <span className="absolute left-3 text-text-muted flex items-center">
            {leftAdornment}
          </span>
        )}

        <input
          id={inputId}
          className={clsx(
            "w-full border rounded-xl py-2.5 text-sm text-text-primary placeholder:text-text-muted",
            "bg-white transition-all duration-200 outline-none",
            "focus:border-accent-indigo focus:ring-3 focus:ring-accent-indigo-light",
            error ? "border-accent-red ring-2 ring-accent-red-light" : "border-brand-border",
            leftAdornment ? "pl-10" : "pl-4",
            rightAdornment ? "pr-10" : "pr-4",
            className
          )}
          {...props}
        />

        {rightAdornment && (
          <span className="absolute right-3 text-text-muted flex items-center">
            {rightAdornment}
          </span>
        )}
      </div>

      {error && <p className="text-xs text-accent-red font-medium">{error}</p>}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
};
