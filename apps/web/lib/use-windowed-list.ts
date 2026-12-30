"use client";

import { useEffect, useRef, useState } from "react";

export interface WindowSliceConfig {
  itemHeight: number;
  columns?: number;
  overscanRows?: number;
  threshold?: number;
}

export interface WindowSliceComputation {
  startIndex: number;
  endIndex: number;
  topPaddingPx: number;
  bottomPaddingPx: number;
  isVirtualized: boolean;
}

/** Computes visible row/card index bounds and spacer heights for window-level virtualization. */
export function computeWindowSlice(
  totalCount: number,
  scrollY: number,
  viewportHeight: number,
  containerTopDocY: number,
  config: WindowSliceConfig
): WindowSliceComputation {
  const columns = Math.max(1, Math.floor(config.columns ?? 1));
  const threshold = config.threshold ?? 24;
  if (totalCount <= threshold || config.itemHeight <= 0 || viewportHeight <= 0) {
    return {
      startIndex: 0,
      endIndex: totalCount,
      topPaddingPx: 0,
      bottomPaddingPx: 0,
      isVirtualized: false,
    };
  }

  const totalRows = Math.ceil(totalCount / columns);
  const overscan = Math.max(1, config.overscanRows ?? 3);
  const relTop = scrollY - containerTopDocY;
  const firstVisibleRow = Math.max(0, Math.floor(relTop / config.itemHeight));
  const visibleRowCount = Math.max(1, Math.ceil(viewportHeight / config.itemHeight));

  const startRow = Math.max(0, firstVisibleRow - overscan);
  const endRow = Math.min(totalRows, firstVisibleRow + visibleRowCount + overscan);

  return {
    startIndex: startRow * columns,
    endIndex: Math.min(totalCount, endRow * columns),
    topPaddingPx: startRow * config.itemHeight,
    bottomPaddingPx: Math.max(0, totalRows - endRow) * config.itemHeight,
    isVirtualized: true,
  };
}

/**
 * Lightweight window-scroll virtualizer: preserves native document scroll on phones
 * while bounding DOM nodes rendered for large service catalogs and admin tables.
 */
export function useWindowedList<T>(items: T[], config: WindowSliceConfig) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [slice, setSlice] = useState<WindowSliceComputation>(() => ({
    startIndex: 0,
    endIndex: items.length,
    topPaddingPx: 0,
    bottomPaddingPx: 0,
    isVirtualized: false,
  }));

  const { itemHeight, columns = 1, overscanRows = 3, threshold = 24 } = config;

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const recalc = () => {
      rafId = 0;
      const el = containerRef.current;
      const rectTop = el ? el.getBoundingClientRect().top + window.scrollY : 0;
      setSlice(
        computeWindowSlice(items.length, window.scrollY, window.innerHeight, rectTop, {
          itemHeight,
          columns,
          overscanRows,
          threshold,
        })
      );
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(recalc);
    };

    recalc();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items.length, itemHeight, columns, overscanRows, threshold]);

  return {
    containerRef,
    visibleItems: items.slice(slice.startIndex, slice.endIndex),
    ...slice,
  };
}
