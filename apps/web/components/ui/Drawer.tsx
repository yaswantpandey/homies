"use client";

import React, { useId, useRef } from "react";
import { clsx } from "clsx";
import CloseIcon from "@mui/icons-material/Close";
import { useDialogAccessibility } from "@/lib/use-focus-trap";

type DrawerSide = "right" | "left" | "bottom";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  side?: DrawerSide;
  title?: string;
  width?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const slideClasses: Record<DrawerSide, { open: string; closed: string; base: string }> = {
  right: {
    base: "top-0 right-0 h-full",
    open: "translate-x-0 visible pointer-events-auto",
    closed: "translate-x-full invisible pointer-events-none",
  },
  left: {
    base: "top-0 left-0 h-full",
    open: "translate-x-0 visible pointer-events-auto",
    closed: "-translate-x-full invisible pointer-events-none",
  },
  bottom: {
    base: "bottom-0 left-0 right-0 rounded-t-2xl",
    open: "translate-y-0 visible pointer-events-auto",
    closed: "translate-y-full invisible pointer-events-none",
  },
};

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  side = "right",
  title,
  width = "w-96",
  children,
  footer,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogAccessibility(isOpen, onClose, panelRef);

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className={clsx(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : "Panel"}
        tabIndex={-1}
        className={clsx(
          "fixed z-50 bg-surface border-l border-line shadow-2xl flex flex-col transition-transform duration-300 ease-out outline-none",
          slideClasses[side].base,
          side !== "bottom" && width,
          isOpen ? slideClasses[side].open : slideClasses[side].closed
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-line flex-shrink-0">
          {title && (
            <h2 id={titleId} className="text-lg font-bold text-ink">
              {title}
            </h2>
          )}
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="ml-auto p-2 rounded-xl hover:bg-elevated text-ink-muted hover:text-ink transition-colors"
          >
            <CloseIcon fontSize="small" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="border-t border-line px-5 py-4 flex-shrink-0 bg-surface">
            {footer}
          </div>
        )}
      </div>
    </>
  );
};
