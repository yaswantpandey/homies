"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

// MUI Icons
import HomeIcon from "@mui/icons-material/Home";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import PersonIcon from "@mui/icons-material/Person";

import { useAuthStore } from "@/lib/store";

const TABS = [
  { href: "/", label: "Home", icon: <HomeIcon style={{ fontSize: 22 }} /> },
  { href: "/services/electrical", label: "Services", icon: <ElectricalServicesIcon style={{ fontSize: 22 }} /> },
  { href: "/health-card", label: "Health Card", icon: <HealthAndSafetyIcon style={{ fontSize: 22 }} /> },
  { href: "/orders", label: "My Orders", icon: <BookOnlineIcon style={{ fontSize: 22 }} /> },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  // Don't show bottom nav on admin dashboard or worker register page to keep admin clean
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/workers") || pathname.startsWith("/finance") || pathname.startsWith("/bookings")) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-brand-border shadow-lg px-2 py-1.5 backdrop-blur-md bg-white/95">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {TABS.map((tab) => {
          const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={clsx(
                "flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 relative min-w-[56px]",
                isActive ? "text-accent-emerald font-extrabold" : "text-text-muted hover:text-text-primary"
              )}
            >
              <div className={clsx("transition-transform duration-150", isActive && "scale-110")}>
                {tab.icon}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 font-medium">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute -top-1.5 w-6 h-0.5 bg-accent-emerald rounded-full" />
              )}
            </Link>
          );
        })}

        {/* Account Tab */}
        <Link
          href={user ? "/orders" : "/auth"}
          className={clsx(
            "flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 relative min-w-[56px]",
            pathname.startsWith("/auth") ? "text-accent-emerald font-extrabold" : "text-text-muted hover:text-text-primary"
          )}
        >
          {user ? (
            user.photoURL ? (
              <Image
                src={user.photoURL}
                alt={user.name ?? "User"}
                width={22}
                height={22}
                className="rounded-full border border-accent-emerald"
              />
            ) : (
              <div className="w-5 h-5 bg-brand-black text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                {(user.name ?? "U")[0].toUpperCase()}
              </div>
            )
          ) : (
            <PersonIcon style={{ fontSize: 22 }} />
          )}
          <span className="text-[10px] tracking-tight mt-0.5 font-medium">
            {user ? user.name.split(" ")[0] : "Account"}
          </span>
          {pathname.startsWith("/auth") && (
            <span className="absolute -top-1.5 w-6 h-0.5 bg-accent-emerald rounded-full" />
          )}
        </Link>
      </div>
    </nav>
  );
}
