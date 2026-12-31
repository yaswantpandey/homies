// Re-export all types from packages/types for clean internal imports
// This file acts as a local proxy so Next.js module resolution works

export type {
  BookingStatus,
  ServiceCategory,
  MembershipTier,
  NotificationPreferences,
  User,
  Address,
  Service,
  CartItem,
  Booking,
  HealthCardData,
  HealthCardPriorityAction,
  AIHealthCardReport,
  ApplianceRecord,
  WorkerProfile,
  Transaction,
  AIAnalysisResult,
  AdminMetrics,
  ServiceReview,
} from "@homies/types";
