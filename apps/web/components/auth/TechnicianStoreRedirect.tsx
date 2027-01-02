"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";

const TECHNICIAN_BLOCKED_PREFIXES = [
  "/services",
  "/service",
  "/booking",
  "/orders",
  "/profile",
  "/health-card",
  "/membership",
];

/**
 * Keeps signed-in technician partner accounts inside the dedicated /worker portal
 * so workers cannot browse customer checkout or switch into customer pages.
 */
export function TechnicianStoreRedirect() {
  const pathname = usePathname();
  const router = useRouter();
  const isTechnician = useAuthStore((s) => s.user?.isTechnician === true);

  useEffect(() => {
    if (!isTechnician || !pathname) return;
    const isCustomerPage =
      pathname === "/" ||
      TECHNICIAN_BLOCKED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
      );
    if (isCustomerPage) {
      router.replace("/worker");
    }
  }, [isTechnician, pathname, router]);

  return null;
}
