// ─── Shared Types ──────────────────────────────────────────────────────────

export type BookingStatus =
  | "BOOKING_CONFIRMED"
  | "TECHNICIAN_ASSIGNED"
  | "ON_THE_WAY"
  | "JOB_STARTED"
  | "JOB_COMPLETED"
  | "PAYMENT_SETTLED";

export type ServiceCategory =
  | "electrical"
  | "plumbing"
  | "cleaning"
  | "appliances"
  | "carpentry"
  | "painting"
  | "pest-control";

export type MembershipTier = "FREE" | "SMART_CARE" | "FAMILY_CARE_PLUS";

export interface NotificationPreferences {
  whatsapp: boolean;
  sms: boolean;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  photoURL?: string;     // Google profile photo URL
  membership: MembershipTier;
  avatarUrl?: string;
  notifications?: NotificationPreferences;
  healthCard?: HealthCardData;
  isTechnician?: boolean;
  workerKycStatus?: "PENDING" | "VERIFIED" | "REJECTED";
  workerPartnerRef?: string;
}


export interface Address {
  id: string;
  label: "Home" | "Office" | "Shop" | "Other";
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  subcategory: string;
  description: string;
  basePrice: number;
  discountedPrice?: number;
  duration: number; // minutes
  rating: number;
  reviewCount: number;
  inclusions: string[];
  exclusions: string[];
  imageUrl?: string;
  isMostBooked?: boolean;
}

export interface CartItem {
  service: Service;
  quantity: number;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  service: Service;
  address: Address;
  scheduledAt: string; // ISO
  workerName?: string;
  workerPhone?: string;
  startOtp?: string;
  endOtp?: string;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  paymentMethod?: "CASH" | "ONLINE" | "UPI" | "CARD" | "WALLET";
  paymentStatus?: "PAY_ON_COMPLETION" | "PAID" | "PENDING";
  totalAmount: number;
  createdAt: string;
}

export interface HealthCardPriorityAction {
  title: string;
  reason: string;
  urgency: "low" | "medium" | "high" | "emergency";
  suggestedCategory: ServiceCategory;
  suggestedServiceId?: string;
  estimatedPriceMin?: number;
  estimatedPriceMax?: number;
}

export interface AIHealthCardReport {
  aiSummary: string;
  riskLevel: "low" | "moderate" | "high" | "critical";
  seasonalTip: string;
  priorityActions: HealthCardPriorityAction[];
  aiPowered: boolean;
  analyzedAt: string;
  photoAnalyzed?: boolean;
}

export interface HealthCardData {
  houseType: "apartment" | "villa" | "independent" | "studio";
  floors: number;
  rooms: number;
  propertyAge: number; // years
  wiringCondition: "good" | "average" | "poor";
  mcbStatus: "functional" | "tripped" | "absent";
  earthing: "present" | "absent" | "unknown";
  pipelineAge: number; // years
  waterPump: boolean;
  waterTankCondition: "good" | "average" | "poor" | "none";
  appliances: ApplianceRecord[];
  notes?: string;
  safetyScore?: number;
  alerts?: string[];
  aiReport?: AIHealthCardReport;
}

export interface ApplianceRecord {
  type: "AC" | "RO" | "Geyser" | "Refrigerator" | "Washing Machine";
  brand: string;
  purchaseYear: number;
  lastServiceDate?: string;
}

export interface WorkerProfile {
  id: string;
  name: string;
  phone: string;
  skills: ServiceCategory[];
  servicePincodes: string[];
  rating: number;
  totalJobs: number;
  walletBalance: number;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  isAvailable: boolean;
}

export interface Transaction {
  id: string;
  type: "PAYMENT" | "REFUND" | "PAYOUT" | "COMMISSION";
  amount: number;
  status: "PENDING" | "SUCCESS" | "FAILED";
  bookingId?: string;
  createdAt: string;
}

// ─── AI Response Shape ─────────────────────────────────────────────────────

export interface AIAnalysisResult {
  category: ServiceCategory;
  subcategory: string;
  issueDescription: string;
  estimatedPrice: { min: number; max: number };
  estimatedDuration: number; // minutes
  requiredParts: string[];
  urgency: "low" | "medium" | "high" | "emergency";
  confidence: number; // 0–1
}

// ─── Admin Metrics ─────────────────────────────────────────────────────────

export interface AdminMetrics {
  gmvToday: number;
  gmvMonth: number;
  activeBookings: number;
  pendingKYC: number;
  totalWorkers: number;
  totalCustomers: number;
  avgRating: number;
  openDisputes: number;
}

export interface ServiceReview {
  id: string;
  bookingId: string;
  serviceId: string;
  workerId?: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}
