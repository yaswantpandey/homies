"use client";

import React, { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

export default function AdminSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin console error boundary:", error.digest || error.message);
  }, [error]);

  return (
    <RouteErrorFallback
      title="Admin panel encountered an error"
      message="This panel hit an unexpected error without affecting saved database records. Retry or return to Dashboard."
      reset={reset}
      homeHref="/dashboard"
      homeLabel="Admin Dashboard"
    />
  );
}
