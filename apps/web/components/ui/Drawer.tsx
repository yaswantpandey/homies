"use client";

import React, { useEffect } from "react";
import { clsx } from "clsx";
import CloseIcon from "@mui/icons-material/Close";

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
    open: "translate-x-0",
    closed: "translate-x-full",
  },
  left: {
    base: "top-0 left-0 h-full",
    open: "translate-x-0",
    closed: "-translate-x-full",
  },
  bottom: {
    base: "bottom-0 left-0 right-0 rounded-t-2xl",
    open: "translate-y-0",
    closed: "translate-y-full",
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
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={clsx(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className={clsx(
          "fixed z-50 bg-white shadow-2xl flex flex-col transition-transform duration-350 ease-out",
          slideClasses[side].base,
          side !== "bottom" && width,
          isOpen ? slideClasses[side].open : slideClasses[side].closed
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border flex-shrink-0">
          {title && <h2 className="text-lg font-bold text-text-primary">{title}</h2>}
          <button
            onClick={onClose}
            className="ml-auto p-2 rounded-xl hover:bg-gray-100 text-text-muted hover:text-text-primary transition-colors"
          >
            <CloseIcon fontSize="small" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="border-t border-brand-border px-5 py-4 flex-shrink-0 bg-white">
            {footer}
          </div>
        )}
      </div>
    </>
  );
};
