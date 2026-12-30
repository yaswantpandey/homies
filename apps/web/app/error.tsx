"use client";

import React, { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

export default function RootSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Homies route error boundary caught:", error.digest || error.message);
  }, [error]);

  return <RouteErrorFallback reset={reset} />;
}
