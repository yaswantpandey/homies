"use client";

import React, { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

export default function CustomerSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Customer route error boundary:", error.digest || error.message);
  }, [error]);

  return (
    <RouteErrorFallback
      title="Unable to render this view"
      message="We hit a temporary rendering error while loading Homies services. Tap Try Again below."
      reset={reset}
      homeHref="/"
      homeLabel="Homies Home"
    />
  );
}
