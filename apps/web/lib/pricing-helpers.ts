import type { MembershipTier } from "@/lib/types";
import { MEMBERSHIP_DISCOUNT } from "@/lib/constants";

export interface PricingPlanLike {
  id: string;
  name?: string;
  price?: number;
  discountPercent?: number;
  isActive?: boolean;
}

export interface CouponLike {
  code: string;
  description?: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  isActive?: boolean;
}

export interface BookingLinePricing {
  baseUnit: number;
  memberDiscountPct: number;
  memberDiscountAmount: number;
  afterMember: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  finalUnit: number;
}

export function formatCompactReviewCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "0";
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toLocaleString("en-IN");
}

export function getMembershipDiscountPercent(
  tier: MembershipTier,
  plans?: ReadonlyArray<PricingPlanLike> | null
): number {
  if (Array.isArray(plans) && plans.length > 0) {
    const found = plans.find((p) => p.id === tier && p.isActive !== false);
    if (found && typeof found.discountPercent === "number" && Number.isFinite(found.discountPercent)) {
      return Math.max(0, Math.min(80, Math.round(found.discountPercent)));
    }
    if (tier === "FREE") return 0;
  }
  return Math.round((MEMBERSHIP_DISCOUNT[tier] ?? 0) * 100);
}

/**
 * Computes authoritative unit booking total identically across checkout UI and POST /api/bookings.
 */
export function calculateBookingLinePricing(params: {
  unitPrice: number;
  membershipTier?: MembershipTier;
  plans?: ReadonlyArray<PricingPlanLike> | null;
  coupon?: CouponLike | null;
}): BookingLinePricing {
  const baseUnit = Math.max(0, Math.round(Number(params.unitPrice) || 0));
  const tier: MembershipTier = params.membershipTier ?? "FREE";
  const memberDiscountPct = getMembershipDiscountPercent(tier, params.plans);
  const afterMember = Math.max(0, Math.round(baseUnit * (1 - memberDiscountPct / 100)));
  const memberDiscountAmount = Math.max(0, baseUnit - afterMember);

  let couponCode: string | null = null;
  let couponDiscountAmount = 0;

  const coupon = params.coupon;
  if (
    coupon &&
    coupon.isActive !== false &&
    afterMember > 0 &&
    afterMember >= Math.max(0, Math.round(coupon.minOrder || 0))
  ) {
    const pct = Math.max(0, Math.min(80, Number(coupon.discountPercent) || 0));
    const rawOff = Math.round(afterMember * (pct / 100));
    const cap = coupon.maxDiscount > 0 ? Math.round(coupon.maxDiscount) : rawOff;
    couponDiscountAmount = Math.max(0, Math.min(afterMember, rawOff, cap));
    couponCode = coupon.code;
  }

  return {
    baseUnit,
    memberDiscountPct,
    memberDiscountAmount,
    afterMember,
    couponCode,
    couponDiscountAmount,
    finalUnit: Math.max(0, afterMember - couponDiscountAmount),
  };
}
