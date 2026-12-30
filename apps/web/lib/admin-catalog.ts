import { CATEGORIES, MEMBERSHIP_PLANS } from "@/lib/constants";
import { isPlainObject, sanitizePhotoUrl, sanitizeString } from "@/lib/security";

export interface AdminCategoryRecord {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  subcategories: string[];
  sortOrder: number;
  isActive: boolean;
  serviceCount?: number;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminServiceRecord {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  basePrice: number;
  discountedPrice?: number;
  duration: number;
  rating: number;
  reviewCount: number;
  inclusions: string[];
  exclusions: string[];
  imageUrl?: string;
  isMostBooked: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminMembershipPlan {
  id: "FREE" | "SMART_CARE" | "FAMILY_CARE_PLUS";
  name: string;
  price: number;
  period: string | null;
  discountPercent: number;
  color: string;
  features: string[];
  cta: string;
  badge?: string;
  isActive: boolean;
}

export interface AdminCouponRule {
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  isActive: boolean;
}

export interface AdminPricingConfig {
  membershipPlans: AdminMembershipPlan[];
  coupons: AdminCouponRule[];
  updatedAt?: string;
  updatedBy?: string;
}

const SLUG_RE = /^[a-z0-9-]{2,40}$/;
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const COUPON_RE = /^[A-Z0-9_-]{3,24}$/;

export function defaultPricingConfig(): AdminPricingConfig {
  return {
    membershipPlans: MEMBERSHIP_PLANS.map((plan) => ({
      id: plan.id,
      name: plan.name,
      price: plan.price,
      period: plan.period,
      discountPercent:
        plan.id === "FAMILY_CARE_PLUS" ? 20 : plan.id === "SMART_CARE" ? 10 : 0,
      color: plan.color,
      features: [...plan.features],
      cta: plan.cta,
      badge: "badge" in plan && typeof plan.badge === "string" ? plan.badge : undefined,
      isActive: true,
    })),
    coupons: [
      {
        code: "HOMIES10",
        description: "10% instant discount on bookings above ₹499",
        discountPercent: 10,
        maxDiscount: 200,
        minOrder: 499,
        isActive: true,
      },
      {
        code: "PRAYAG15",
        description: "15% festival & home maintenance savings above ₹1,299",
        discountPercent: 15,
        maxDiscount: 400,
        minOrder: 1299,
        isActive: true,
      },
    ],
  };
}

export function slugifyCategoryId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function slugifyServiceId(raw: string): string {
  const base = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : `svc-${Date.now().toString(36)}`;
}

function sanitizeTextList(value: unknown, maxItems = 25, maxLen = 120): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") return null;
    const clean = sanitizeString(item, maxLen);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function validPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1000000;
}

function validIntRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

export function parseCategoryCreate(
  body: unknown,
  fallbackOrder = CATEGORIES.length
): { data?: AdminCategoryRecord; error?: string } {
  if (!isPlainObject(body)) return { error: "Invalid category payload." };
  const label = sanitizeString(body.label, 60);
  if (!label || label.length < 2) {
    return { error: "Category label must be 2 to 60 characters." };
  }
  const rawId =
    typeof body.id === "string" && body.id.trim()
      ? body.id.trim().toLowerCase()
      : slugifyCategoryId(label);
  if (!SLUG_RE.test(rawId)) {
    return { error: "Category ID must use 2-40 lowercase letters, numbers, or hyphens." };
  }
  const color = typeof body.color === "string" && HEX_RE.test(body.color) ? body.color : "#0F766E";
  const bgColor =
    typeof body.bgColor === "string" && HEX_RE.test(body.bgColor) ? body.bgColor : "#E7F5F2";
  const subcategories =
    body.subcategories === undefined
      ? []
      : sanitizeTextList(body.subcategories, 30, 80);
  if (subcategories === null) {
    return { error: "Subcategories must be a list of up to 30 short strings." };
  }
  const sortOrder =
    body.sortOrder === undefined
      ? fallbackOrder
      : validIntRange(body.sortOrder, 0, 999)
      ? body.sortOrder
      : -1;
  if (sortOrder < 0) return { error: "Sort order must be an integer from 0 to 999." };
  const isActive = body.isActive === undefined ? true : body.isActive;
  if (typeof isActive !== "boolean") return { error: "isActive must be boolean." };

  return {
    data: { id: rawId, label, color, bgColor, subcategories, sortOrder, isActive },
  };
}

export function parseCategoryPatch(
  body: unknown
): { id?: string; patch?: Partial<AdminCategoryRecord>; error?: string } {
  if (!isPlainObject(body)) return { error: "Invalid category payload." };
  const id = typeof body.id === "string" ? body.id.trim().toLowerCase() : "";
  if (!SLUG_RE.test(id)) return { error: "Valid category ID is required." };

  const patch: Partial<AdminCategoryRecord> = {};
  if (body.label !== undefined) {
    const label = sanitizeString(body.label, 60);
    if (!label || label.length < 2) return { error: "Category label must be 2 to 60 characters." };
    patch.label = label;
  }
  if (body.color !== undefined) {
    if (typeof body.color !== "string" || !HEX_RE.test(body.color)) {
      return { error: "Accent color must be a #RRGGBB hex value." };
    }
    patch.color = body.color;
  }
  if (body.bgColor !== undefined) {
    if (typeof body.bgColor !== "string" || !HEX_RE.test(body.bgColor)) {
      return { error: "Background color must be a #RRGGBB hex value." };
    }
    patch.bgColor = body.bgColor;
  }
  if (body.subcategories !== undefined) {
    const subs = sanitizeTextList(body.subcategories, 30, 80);
    if (subs === null) return { error: "Invalid subcategories array." };
    patch.subcategories = subs;
  }
  if (body.sortOrder !== undefined) {
    if (!validIntRange(body.sortOrder, 0, 999)) {
      return { error: "Sort order must be an integer from 0 to 999." };
    }
    patch.sortOrder = body.sortOrder;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") return { error: "isActive must be boolean." };
    patch.isActive = body.isActive;
  }
  if (Object.keys(patch).length === 0) return { error: "No valid category fields provided." };
  return { id, patch };
}

export function parseServiceCreate(body: unknown): { data?: AdminServiceRecord; error?: string } {
  if (!isPlainObject(body)) return { error: "Invalid service payload." };
  const name = sanitizeString(body.name, 120);
  if (!name || name.length < 2) return { error: "Service name must be 2 to 120 characters." };

  const id =
    typeof body.id === "string" && body.id.trim()
      ? body.id.trim()
      : slugifyServiceId(name);
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(id)) {
    return { error: "Service ID must use 2-64 letters, numbers, hyphens, or underscores." };
  }

  const category = typeof body.category === "string" ? body.category.trim().toLowerCase() : "";
  if (!SLUG_RE.test(category)) return { error: "Valid category slug is required." };

  const subcategory = sanitizeString(body.subcategory, 80) || "General";
  const description = sanitizeString(body.description, 800);
  if (!description || description.length < 4) {
    return { error: "Service description must be at least 4 characters." };
  }

  if (!validPrice(body.basePrice)) {
    return { error: "Base price must be between ₹0 and ₹10,00,000." };
  }
  let discountedPrice: number | undefined;
  if (body.discountedPrice !== undefined && body.discountedPrice !== null && body.discountedPrice !== "") {
    if (!validPrice(body.discountedPrice) || body.discountedPrice > body.basePrice) {
      return { error: "Discounted price must be between ₹0 and Base Price." };
    }
    discountedPrice = Math.round(body.discountedPrice);
  }

  const duration = body.duration === undefined ? 60 : body.duration;
  if (!validIntRange(duration, 5, 1440)) {
    return { error: "Duration must be an integer between 5 and 1440 minutes." };
  }

  const inclusions =
    body.inclusions === undefined ? [] : sanitizeTextList(body.inclusions, 20, 120);
  const exclusions =
    body.exclusions === undefined ? [] : sanitizeTextList(body.exclusions, 20, 120);
  if (inclusions === null || exclusions === null) {
    return { error: "Inclusions and exclusions allow up to 20 short items each." };
  }

  const rawImage = body.imageUrl === undefined ? "" : body.imageUrl;
  const imageUrl = sanitizePhotoUrl(rawImage);
  if (imageUrl === null) return { error: "Image URL must be valid HTTPS." };

  const isMostBooked = body.isMostBooked === undefined ? false : body.isMostBooked;
  const isActive = body.isActive === undefined ? true : body.isActive;
  if (typeof isMostBooked !== "boolean" || typeof isActive !== "boolean") {
    return { error: "isMostBooked and isActive must be boolean." };
  }

  const rating =
    typeof body.rating === "number" && Number.isFinite(body.rating) && body.rating >= 1 && body.rating <= 5
      ? Math.round(body.rating * 100) / 100
      : 4.8;
  const reviewCount = validIntRange(body.reviewCount, 0, 5000000) ? body.reviewCount : 0;

  return {
    data: {
      id,
      name,
      category,
      subcategory,
      description,
      basePrice: Math.round(body.basePrice),
      ...(discountedPrice !== undefined ? { discountedPrice } : {}),
      duration,
      rating,
      reviewCount,
      inclusions,
      exclusions,
      ...(imageUrl ? { imageUrl } : {}),
      isMostBooked,
      isActive,
    },
  };
}

export function parseServicePatch(
  body: unknown
): { id?: string; patch?: Record<string, unknown>; clearDiscount?: boolean; error?: string } {
  if (!isPlainObject(body)) return { error: "Invalid service payload." };
  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(id)) return { error: "Valid service ID is required." };

  const patch: Record<string, unknown> = {};
  let clearDiscount = false;

  if (body.name !== undefined) {
    const name = sanitizeString(body.name, 120);
    if (!name || name.length < 2) return { error: "Service name must be 2 to 120 characters." };
    patch.name = name;
  }
  if (body.category !== undefined) {
    const category = typeof body.category === "string" ? body.category.trim().toLowerCase() : "";
    if (!SLUG_RE.test(category)) return { error: "Valid category slug is required." };
    patch.category = category;
  }
  if (body.subcategory !== undefined) {
    const sub = sanitizeString(body.subcategory, 80);
    if (!sub) return { error: "Subcategory cannot be empty." };
    patch.subcategory = sub;
  }
  if (body.description !== undefined) {
    const description = sanitizeString(body.description, 800);
    if (!description || description.length < 4) {
      return { error: "Description must be at least 4 characters." };
    }
    patch.description = description;
  }
  if (body.basePrice !== undefined) {
    if (!validPrice(body.basePrice)) return { error: "Base price must be ₹0 to ₹10,00,000." };
    patch.basePrice = Math.round(body.basePrice);
  }
  if (body.discountedPrice !== undefined) {
    if (body.discountedPrice === null || body.discountedPrice === "") {
      clearDiscount = true;
    } else if (!validPrice(body.discountedPrice)) {
      return { error: "Discounted price must be ₹0 to ₹10,00,000." };
    } else {
      patch.discountedPrice = Math.round(body.discountedPrice);
    }
  }
  if (
    typeof patch.basePrice === "number" &&
    typeof patch.discountedPrice === "number" &&
    patch.discountedPrice > patch.basePrice
  ) {
    return { error: "Discounted price cannot exceed base price." };
  }
  if (body.duration !== undefined) {
    if (!validIntRange(body.duration, 5, 1440)) {
      return { error: "Duration must be an integer between 5 and 1440 minutes." };
    }
    patch.duration = body.duration;
  }
  if (body.inclusions !== undefined) {
    const list = sanitizeTextList(body.inclusions, 20, 120);
    if (list === null) return { error: "Invalid inclusions array." };
    patch.inclusions = list;
  }
  if (body.exclusions !== undefined) {
    const list = sanitizeTextList(body.exclusions, 20, 120);
    if (list === null) return { error: "Invalid exclusions array." };
    patch.exclusions = list;
  }
  if (body.imageUrl !== undefined) {
    const url = sanitizePhotoUrl(body.imageUrl);
    if (url === null) return { error: "Image URL must be valid HTTPS." };
    patch.imageUrl = url;
  }
  if (body.isMostBooked !== undefined) {
    if (typeof body.isMostBooked !== "boolean") return { error: "isMostBooked must be boolean." };
    patch.isMostBooked = body.isMostBooked;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") return { error: "isActive must be boolean." };
    patch.isActive = body.isActive;
  }

  if (Object.keys(patch).length === 0 && !clearDiscount) {
    return { error: "No editable service fields provided." };
  }
  return { id, patch, clearDiscount };
}

export function parsePricingConfig(body: unknown): { data?: AdminPricingConfig; error?: string } {
  if (!isPlainObject(body)) return { error: "Invalid pricing configuration payload." };
  if (!Array.isArray(body.membershipPlans) || body.membershipPlans.length === 0 || body.membershipPlans.length > 6) {
    return { error: "Provide 1 to 6 membership plans." };
  }

  const VALID_IDS = new Set(["FREE", "SMART_CARE", "FAMILY_CARE_PLUS"]);
  const seenPlans = new Set<string>();
  const membershipPlans: AdminMembershipPlan[] = [];

  for (const rawPlan of body.membershipPlans) {
    if (!isPlainObject(rawPlan) || typeof rawPlan.id !== "string" || !VALID_IDS.has(rawPlan.id)) {
      return { error: "Invalid membership plan ID." };
    }
    if (seenPlans.has(rawPlan.id)) return { error: "Duplicate membership plan ID." };
    seenPlans.add(rawPlan.id);

    const name = sanitizeString(rawPlan.name, 60);
    if (!name || name.length < 2) return { error: "Plan name must be 2 to 60 characters." };
    if (!validPrice(rawPlan.price) || rawPlan.price > 100000) {
      return { error: "Plan price must be ₹0 to ₹1,00,000." };
    }
    if (
      typeof rawPlan.discountPercent !== "number" ||
      !Number.isFinite(rawPlan.discountPercent) ||
      rawPlan.discountPercent < 0 ||
      rawPlan.discountPercent > 80
    ) {
      return { error: "Plan discount percentage must be 0 to 80%." };
    }
    const features = sanitizeTextList(rawPlan.features, 15, 140);
    if (!features || features.length === 0) {
      return { error: "Each membership plan needs at least 1 feature." };
    }
    const cta = sanitizeString(rawPlan.cta, 40) || "Select Plan";
    const badge = sanitizeString(rawPlan.badge, 30);
    const color = typeof rawPlan.color === "string" && HEX_RE.test(rawPlan.color) ? rawPlan.color : "#0F766E";
    const period =
      rawPlan.period === null
        ? null
        : typeof rawPlan.period === "string"
        ? sanitizeString(rawPlan.period, 20) || "year"
        : "year";
    const isActive = rawPlan.isActive === undefined ? true : rawPlan.isActive;
    if (typeof isActive !== "boolean") return { error: "Plan isActive must be boolean." };

    membershipPlans.push({
      id: rawPlan.id as AdminMembershipPlan["id"],
      name,
      price: Math.round(rawPlan.price),
      period,
      discountPercent: Math.round(rawPlan.discountPercent),
      color,
      features,
      cta,
      ...(badge ? { badge } : {}),
      isActive,
    });
  }

  const coupons: AdminCouponRule[] = [];
  if (body.coupons !== undefined) {
    if (!Array.isArray(body.coupons) || body.coupons.length > 30) {
      return { error: "Up to 30 promo coupons are supported." };
    }
    const seenCodes = new Set<string>();
    for (const rawCoupon of body.coupons) {
      if (!isPlainObject(rawCoupon)) return { error: "Invalid coupon item." };
      const code = typeof rawCoupon.code === "string" ? rawCoupon.code.trim().toUpperCase() : "";
      if (!COUPON_RE.test(code)) {
        return { error: "Coupon codes must be 3-24 uppercase letters, numbers, - or _." };
      }
      if (seenCodes.has(code)) return { error: `Duplicate coupon code: ${code}` };
      seenCodes.add(code);

      if (!validIntRange(rawCoupon.discountPercent, 1, 80)) {
        return { error: `Coupon ${code}: discount must be 1 to 80%.` };
      }
      if (!validIntRange(rawCoupon.maxDiscount, 0, 50000)) {
        return { error: `Coupon ${code}: max discount must be ₹0 to ₹50,000.` };
      }
      if (!validIntRange(rawCoupon.minOrder, 0, 100000)) {
        return { error: `Coupon ${code}: minimum order must be ₹0 to ₹1,00,000.` };
      }
      const description = sanitizeString(rawCoupon.description, 140) || "";
      const isActive = rawCoupon.isActive === undefined ? true : rawCoupon.isActive;
      if (typeof isActive !== "boolean") return { error: "Coupon isActive must be boolean." };

      coupons.push({
        code,
        description,
        discountPercent: rawCoupon.discountPercent,
        maxDiscount: rawCoupon.maxDiscount,
        minOrder: rawCoupon.minOrder,
        isActive,
      });
    }
  }

  return { data: { membershipPlans, coupons } };
}

export function normalizeCategoryDoc(
  id: string,
  data: Record<string, unknown>,
  serviceCount = 0
): AdminCategoryRecord {
  const subs = Array.isArray(data.subcategories)
    ? data.subcategories.filter((v): v is string => typeof v === "string")
    : [];
  return {
    id,
    label: typeof data.label === "string" && data.label ? data.label : id,
    color: typeof data.color === "string" && HEX_RE.test(data.color) ? data.color : "#0F766E",
    bgColor: typeof data.bgColor === "string" && HEX_RE.test(data.bgColor) ? data.bgColor : "#E7F5F2",
    subcategories: subs,
    sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 99,
    isActive: data.isActive !== false,
    serviceCount,
    ...(typeof data.updatedAt === "string" ? { updatedAt: data.updatedAt } : {}),
    ...(typeof data.updatedBy === "string" ? { updatedBy: data.updatedBy } : {}),
  };
}

export function normalizeServiceDoc(
  id: string,
  data: Record<string, unknown>
): AdminServiceRecord {
  const basePrice = typeof data.basePrice === "number" && Number.isFinite(data.basePrice) ? data.basePrice : 0;
  const discountedPrice =
    typeof data.discountedPrice === "number" && Number.isFinite(data.discountedPrice)
      ? data.discountedPrice
      : undefined;
  const stringArr = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

  return {
    id,
    name: typeof data.name === "string" ? data.name : id,
    category: typeof data.category === "string" ? data.category : "electrical",
    subcategory: typeof data.subcategory === "string" ? data.subcategory : "General",
    description: typeof data.description === "string" ? data.description : "",
    basePrice,
    ...(discountedPrice !== undefined ? { discountedPrice } : {}),
    duration: typeof data.duration === "number" ? data.duration : 60,
    rating: typeof data.rating === "number" ? data.rating : 4.8,
    reviewCount: typeof data.reviewCount === "number" ? data.reviewCount : 0,
    inclusions: stringArr(data.inclusions),
    exclusions: stringArr(data.exclusions),
    ...(typeof data.imageUrl === "string" && data.imageUrl ? { imageUrl: data.imageUrl } : {}),
    isMostBooked: data.isMostBooked === true,
    isActive: data.isActive !== false,
    ...(typeof data.createdAt === "string" ? { createdAt: data.createdAt } : {}),
    ...(typeof data.updatedAt === "string" ? { updatedAt: data.updatedAt } : {}),
    ...(typeof data.updatedBy === "string" ? { updatedBy: data.updatedBy } : {}),
  };
}
