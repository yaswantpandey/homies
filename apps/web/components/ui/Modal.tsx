"use client";

import React, { useId, useRef } from "react";
import { clsx } from "clsx";
import CloseIcon from "@mui/icons-material/Close";
import { useDialogAccessibility } from "@/lib/use-focus-trap";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideCloseButton?: boolean;
}

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = "md",
  children,
  footer,
  hideCloseButton = false,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogAccessibility(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />

      {/* Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : "Dialog"}
        tabIndex={-1}
        className={clsx(
          "relative w-full max-h-[92dvh] overflow-y-auto bg-surface border border-line rounded-2xl shadow-2xl animate-slide-up outline-none",
          sizeClasses[size]
        )}
      >
        {/* Header */}
        {(title || !hideCloseButton) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-line">
            {title && (
              <h2 id={titleId} className="text-lg font-bold text-ink">
                {title}
              </h2>
            )}
            {!hideCloseButton && (
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="ml-auto p-2 rounded-lg hover:bg-elevated text-ink-muted hover:text-ink transition-colors"
              >
                <CloseIcon fontSize="small" />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="px-6 py-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-line bg-elevated rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
