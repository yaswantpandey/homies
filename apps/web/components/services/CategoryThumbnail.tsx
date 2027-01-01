"use client";

import React, { useEffect, useState } from "react";
import type { Service } from "@/lib/types";
import { getCategoryImage } from "@/lib/category-images";

interface CategoryThumbnailProps {
  categoryId: string;
  alt: string;
  fallbackLabel?: string;
  services?: readonly Pick<Service, "category" | "imageUrl" | "isMostBooked">[];
  explicitImageUrl?: string;
  className?: string;
}

export function CategoryThumbnail({
  categoryId,
  alt,
  fallbackLabel,
  services,
  explicitImageUrl,
  className = "w-full h-full object-cover object-[center_20%]",
}: CategoryThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const src = getCategoryImage(categoryId, services, explicitImageUrl);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-primary-tint text-primary font-bold text-sm">
        {fallbackLabel ?? alt[0] ?? "H"}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
