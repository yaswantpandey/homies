"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

import HomeIcon from "@mui/icons-material/Home";
import GridViewIcon from "@mui/icons-material/GridView";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import EventNoteIcon from "@mui/icons-material/EventNote";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";

import { useAuthStore } from "@/lib/store";

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/workers") ||
    pathname.startsWith("/finance") ||
    pathname.startsWith("/bookings") ||
    pathname.startsWith("/settings")
  ) {
    return null;
  }

  const isHomeActive = pathname === "/";
  const isCategoriesActive =
    pathname.startsWith("/services") || pathname.startsWith("/service/");
  const isHealthCardActive = pathname.startsWith("/health-card");
  const isBookingsActive =
    pathname.startsWith("/orders") || pathname.startsWith("/booking");
  const isProfileActive =
    pathname.startsWith("/auth") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/contact") ||
    pathname.startsWith("/safety") ||
    pathname.startsWith("/refund");

  const tabClass = (active: boolean) =>
    clsx(
      "group flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-xl transition-colors",
      active ? "text-primary" : "text-ink-muted hover:text-ink"
    );

  const pillClass = (active: boolean) =>
    clsx(
      "w-10 h-7 rounded-xl flex items-center justify-center transition-colors",
      active ? "bg-primary-tint text-primary" : "group-hover:bg-elevated"
    );

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line shadow-[0_-2px_12px_rgba(16,26,32,0.08)]"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto px-1.5 py-1">
        {/* 1. Home */}
        <Link href="/" className={tabClass(isHomeActive)}>
          <span className={pillClass(isHomeActive)}>
            <HomeIcon style={{ fontSize: 21 }} />
          </span>
          <span className={clsx("text-[10px] mt-0.5 leading-none", isHomeActive ? "font-bold text-primary" : "font-medium")}>
            Home
          </span>
        </Link>

        {/* 2. Categories */}
        <Link href="/services" className={tabClass(isCategoriesActive)}>
          <span className={pillClass(isCategoriesActive)}>
            <GridViewIcon style={{ fontSize: 20 }} />
          </span>
          <span className={clsx("text-[10px] mt-0.5 leading-none", isCategoriesActive ? "font-bold text-primary" : "font-medium")}>
            Categories
          </span>
        </Link>

        {/* 3. AI Health Card (highlighted center spotlight) */}
        <Link
          href="/health-card"
          aria-label="AI Home Health Card"
          className="group flex flex-col items-center justify-center min-h-[48px] py-1 px-0.5 rounded-xl transition-transform active:scale-95"
        >
          <span
            className={clsx(
              "w-11 h-7 rounded-xl flex items-center justify-center shadow-xs transition-all",
              isHealthCardActive
                ? "bg-[#F4B544] text-[#172B3A] ring-2 ring-primary ring-offset-1 ring-offset-surface"
                : "bg-[#F4B544] text-[#172B3A] group-hover:brightness-95"
            )}
          >
            <HealthAndSafetyIcon style={{ fontSize: 20 }} />
          </span>
          <span
            className={clsx(
              "text-[10px] mt-0.5 leading-none whitespace-nowrap font-extrabold",
              isHealthCardActive ? "text-primary" : "text-[#B45309] dark:text-[#F4B544]"
            )}
          >
            Health Card
          </span>
        </Link>

        {/* 4. Bookings (or Job Portal for registered technicians) */}
        <Link href={user?.isTechnician ? "/worker" : "/orders"} className={tabClass(isBookingsActive)}>
          <span className={pillClass(isBookingsActive)}>
            <EventNoteIcon style={{ fontSize: 20 }} />
          </span>
          <span className={clsx("text-[10px] mt-0.5 leading-none", isBookingsActive ? "font-bold text-primary" : "font-medium")}>
            {user?.isTechnician ? "Job Portal" : "Bookings"}
          </span>
        </Link>

        {/* 5. Profile (includes Help & Support) */}
        <Link
          href="/profile"
          aria-label={user ? `Profile (${user.name})` : "Profile and Help"}
          className={tabClass(isProfileActive)}
        >
          <span
            className={clsx(
              "w-7 h-7 rounded-full flex items-center justify-center overflow-hidden border transition-colors",
              isProfileActive
                ? "border-primary bg-primary-tint text-primary"
                : "border-line bg-elevated text-ink-muted"
            )}
          >
            {user ? (
              user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.name ?? "Profile"}
                  width={26}
                  height={26}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="text-[11px] font-bold">
                  {(user.name ?? "U")[0].toUpperCase()}
                </span>
              )
            ) : (
              <PersonOutlineIcon style={{ fontSize: 18 }} />
            )}
          </span>
          <span className={clsx("text-[10px] mt-0.5 leading-none truncate max-w-[56px]", isProfileActive ? "font-bold text-primary" : "font-medium")}>
            Profile
          </span>
        </Link>
      </div>
    </nav>
  );
}
