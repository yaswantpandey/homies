import type { ServiceCategory } from "@/lib/types";
import type { LiveCategoryItem } from "@/lib/use-catalog";
import { CATEGORIES } from "@/lib/constants";

export interface WorkerTradeMeta {
  id: string;
  label: string;
  ratePerJob: number;
  subcategories: string[];
  color: string;
  bgColor: string;
}

const RATE_MAP: Record<string, number> = {
  electrical: 390,
  plumbing: 430,
  cleaning: 650,
  appliances: 580,
  carpentry: 490,
  painting: 1200,
  "pest-control": 680,
};

export const WORKER_TRADES: WorkerTradeMeta[] = CATEGORIES.map((cat) => ({
  id: cat.id,
  label: cat.label,
  ratePerJob: RATE_MAP[cat.id] ?? 450,
  subcategories: cat.subcategories,
  color: cat.color,
  bgColor: cat.bgColor,
}));

/**
 * Merges static fallback trades with live Admin-managed categories so newly added
 * categories appear immediately in partner onboarding and job displays.
 */
export function mergeWorkerTrades(categories: LiveCategoryItem[]): WorkerTradeMeta[] {
  if (!Array.isArray(categories) || categories.length === 0) {
    return WORKER_TRADES;
  }
  return categories.map((cat) => ({
    id: cat.id,
    label: cat.label,
    ratePerJob: RATE_MAP[cat.id] ?? 480,
    subcategories:
      Array.isArray(cat.subcategories) && cat.subcategories.length > 0
        ? cat.subcategories
        : [cat.label],
    color: cat.color || "#0F766E",
    bgColor: cat.bgColor || "#E6F4F1",
  }));
}

export function formatTradeLabel(categoryId: string, trades: WorkerTradeMeta[] = WORKER_TRADES): string {
  const matched = trades.find((t) => t.id === categoryId);
  if (matched) return matched.label;
  return categoryId
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function formatWorkerCategories(
  worker: { primaryCategory?: string; categories?: string[] },
  trades: WorkerTradeMeta[] = WORKER_TRADES
): string {
  const list =
    Array.isArray(worker.categories) && worker.categories.length > 0
      ? worker.categories
      : worker.primaryCategory
      ? [worker.primaryCategory]
      : [];
  if (list.length === 0) return "Home Service";
  return list.map((id) => formatTradeLabel(id, trades)).join(" · ");
}

export const EXPERIENCE_OPTIONS = [
  { value: "0-1", label: "Less than 1 year" },
  { value: "1-3", label: "1 – 3 years" },
  { value: "3-5", label: "3 – 5 years" },
  { value: "5-10", label: "5 – 10 years" },
  { value: "10+", label: "10+ years (Master)" },
] as const;

export interface WorkerRecord {
  id: string;
  partnerRef: string;
  name: string;
  phone: string;
  altPhone: string;
  city: string;
  pincode: string;
  areas: string[];
  servicePincodes: string[];
  primaryCategory: string;
  categories?: string[];
  skills: string[];
  subskills: string[];
  experience: string;
  hasOwnTools: boolean;
  idType: string;
  aadhaarLast4: string;
  panMasked: string;
  bankLast4: string;
  ifscCode: string;
  upiId: string;
  aadhaarDocName: string;
  aadhaarDocPath?: string;
  panDocName: string;
  panDocPath?: string;
  jobs: number;
  rating: number;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  isAvailable: boolean;
  submittedAt: string;
  updatedAt: string;
}

export interface WorkerBookingRecord {
  id: string;
  status: string;
  serviceName?: string;
  serviceCategory?: string;
  service?: {
    name?: string;
    category?: string;
    subcategory?: string;
    duration?: number;
  };
  address?: {
    label?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
  };
  scheduledAt?: string;
  totalAmount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  customerName?: string;
  customerPhone?: string;
  adminNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const PARTNER_BOOKING_STATUS_META: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  BOOKING_CONFIRMED: {
    label: "Confirmed",
    bg: "bg-primary-tint border border-primary/25",
    text: "text-primary",
  },
  TECHNICIAN_ASSIGNED: {
    label: "Assigned to You",
    bg: "bg-primary-tint border border-primary/30",
    text: "text-primary",
  },
  ON_THE_WAY: {
    label: "On the Way",
    bg: "bg-accent-amber-light border border-[#F4B544]/40",
    text: "text-status-warning",
  },
  JOB_STARTED: {
    label: "In Progress",
    bg: "bg-primary-tint border border-status-success/35",
    text: "text-status-success",
  },
  JOB_COMPLETED: {
    label: "Job Completed",
    bg: "bg-primary-tint border border-status-success/30",
    text: "text-status-success",
  },
  PAYMENT_SETTLED: {
    label: "Payment Settled",
    bg: "bg-elevated border border-line",
    text: "text-ink",
  },
  DISPUTE: {
    label: "Under Review",
    bg: "bg-accent-red-light border border-accent-red/25",
    text: "text-accent-red",
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "bg-elevated border border-line",
    text: "text-ink-secondary",
  },
};

export type DefaultTradeId = ServiceCategory;
