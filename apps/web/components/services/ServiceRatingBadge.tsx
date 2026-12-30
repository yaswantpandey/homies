"use client";

import React from "react";
import StarIcon from "@mui/icons-material/Star";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { formatCompactReviewCount } from "@/lib/pricing-helpers";

interface ServiceRatingBadgeProps {
  rating: number;
  reviewCount: number;
  compact?: boolean;
  verbose?: boolean;
}

/**
 * Displays verified DB review averages when reviews exist, and an honest New badge when zero exist.
 */
export function ServiceRatingBadge({
  rating,
  reviewCount,
  compact = false,
  verbose = false,
}: ServiceRatingBadgeProps) {
  const hasReviews = Number.isFinite(reviewCount) && reviewCount > 0 && Number.isFinite(rating) && rating > 0;

  if (!hasReviews) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-secondary">
        <VerifiedOutlinedIcon className="text-primary shrink-0" style={{ fontSize: compact ? 12 : 14 }} />
        <span>{compact ? "New" : verbose ? "No reviews yet · Verified Service" : "New · Verified"}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-secondary">
      <StarIcon className="text-accent shrink-0" style={{ fontSize: compact ? 12 : 14 }} />
      <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
      {verbose ? (
        <span>({reviewCount.toLocaleString("en-IN")} {reviewCount === 1 ? "review" : "reviews"})</span>
      ) : (
        <span>({formatCompactReviewCount(reviewCount)})</span>
      )}
      {!compact && !verbose && <span>· Verified</span>}
    </span>
  );
}
