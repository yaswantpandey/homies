"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7F8F6] text-[#172B3A] flex items-center justify-center p-6 font-sans">
        <div
          role="alert"
          className="max-w-md w-full bg-white border border-[#E2E8E7] rounded-2xl p-6 text-center shadow-sm space-y-4"
        >
          <h1 className="text-xl font-extrabold">Homies temporarily paused</h1>
          <p className="text-sm text-[#475569]">
            A critical recovery error occurred. Reload to restore your session safely.
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-bold cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
