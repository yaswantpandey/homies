"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const STORAGE_PREFIX = "homies_scroll:";

/**
 * Preserves and restores route scroll positions on Back/Forward browser navigation
 * so long catalog/orders views return users to the exact item they inspected.
 */
export function ScrollManager() {
  const pathname = usePathname();
  const isPopNavRef = useRef(false);
  const currentPathRef = useRef(pathname);

  useEffect(() => {
    currentPathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const savePosition = () => {
      try {
        window.sessionStorage.setItem(
          `${STORAGE_PREFIX}${currentPathRef.current}`,
          String(window.scrollY)
        );
      } catch {
        // Ignore sessionStorage restrictions
      }
    };

    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          savePosition();
        });
      }
    };

    const onPopState = () => {
      isPopNavRef.current = true;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isPopNavRef.current) return;
    isPopNavRef.current = false;

    try {
      const saved = window.sessionStorage.getItem(`${STORAGE_PREFIX}${pathname}`);
      const targetY = saved ? Number(saved) : 0;
      if (Number.isFinite(targetY) && targetY > 0) {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, behavior: "auto" });
        });
      }
    } catch {
      // Ignore storage access failures
    }
  }, [pathname]);

  return null;
}
