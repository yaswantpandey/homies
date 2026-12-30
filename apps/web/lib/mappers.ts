import type { AdminCategoryRecord, AdminServiceRecord } from "@/lib/admin-catalog";

function str(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function strArr(val: unknown): string[] {
  return Array.isArray(val)
    ? val.filter((v): v is string => typeof v === "string")
    : [];
}

function num(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function mapProfileRow(row: Record<string, unknown>) {
  const id = str(row.id);
  const addresses = Array.isArray(row.addresses) ? row.addresses : [];
  const notifications =
    row.notifications && typeof row.notifications === "object"
      ? row.notifications
      : { whatsapp: true, sms: true };
  return {
    id,
    uid: id,
    email: str(row.email),
    name: str(row.name, "Homies Customer"),
    phone: str(row.phone),
    photoURL: str(row.photo_url ?? row.photoURL),
    membership: str(row.membership, "FREE"),
    accountStatus: str(row.account_status ?? row.accountStatus, "ACTIVE"),
    addresses,
    notifications,
    ...(row.health_card !== undefined && row.health_card !== null
      ? { healthCard: row.health_card }
      : {}),
    adminNotes: str(row.admin_notes ?? row.adminNotes),
    createdAt: str(row.created_at ?? row.createdAt),
    updatedAt: str(row.updated_at ?? row.updatedAt),
  };
}

export function mapCategoryRow(
  row: Record<string, unknown>,
  serviceCount?: number
): AdminCategoryRecord {
  const id = str(row.id);
  return {
    id,
    label: str(row.label, id),
    color: str(row.color, "#0F766E"),
    bgColor: str(row.bg_color ?? row.bgColor, "#E7F5F2"),
    subcategories: strArr(row.subcategories),
    sortOrder: num(row.sort_order ?? row.sortOrder, 99),
    isActive: (row.is_active ?? row.isActive) !== false,
    ...(serviceCount !== undefined ? { serviceCount } : {}),
    ...(row.updated_at || row.updatedAt
      ? { updatedAt: str(row.updated_at ?? row.updatedAt) }
      : {}),
    ...(row.updated_by || row.updatedBy
      ? { updatedBy: str(row.updated_by ?? row.updatedBy) }
      : {}),
  };
}

export function mapServiceRow(row: Record<string, unknown>): AdminServiceRecord {
  const id = str(row.id);
  const rawDisc = row.discounted_price ?? row.discountedPrice;
  const discountedPrice =
    rawDisc !== null && rawDisc !== undefined && Number.isFinite(Number(rawDisc))
      ? Number(rawDisc)
      : undefined;
  return {
    id,
    name: str(row.name, id),
    category: str(row.category, "electrical"),
    subcategory: str(row.subcategory, "General"),
    description: str(row.description),
    basePrice: num(row.base_price ?? row.basePrice, 0),
    ...(discountedPrice !== undefined ? { discountedPrice } : {}),
    duration: num(row.duration, 60),
    rating: num(row.rating, 0),
    reviewCount: num(row.review_count ?? row.reviewCount, 0),
    inclusions: strArr(row.inclusions),
    exclusions: strArr(row.exclusions),
    ...(str(row.image_url ?? row.imageUrl)
      ? { imageUrl: str(row.image_url ?? row.imageUrl) }
      : {}),
    isMostBooked: Boolean(row.is_most_booked ?? row.isMostBooked),
    isActive: (row.is_active ?? row.isActive) !== false,
    ...(row.created_at || row.createdAt
      ? { createdAt: str(row.created_at ?? row.createdAt) }
      : {}),
    ...(row.updated_at || row.updatedAt
      ? { updatedAt: str(row.updated_at ?? row.updatedAt) }
      : {}),
    ...(row.updated_by || row.updatedBy
      ? { updatedBy: str(row.updated_by ?? row.updatedBy) }
      : {}),
  };
}

export function mapWorkerRow(row: Record<string, unknown>) {
  const id = str(row.id);
  const primaryCategory = str(row.primary_category ?? row.primaryCategory);
  const rawCategories = strArr(row.categories);
  const categories =
    rawCategories.length > 0
      ? rawCategories
      : primaryCategory
      ? [primaryCategory]
      : [];
  const kycRaw = str(row.kyc_status ?? row.kycStatus, "PENDING");
  const kycStatus = (
    kycRaw === "VERIFIED" || kycRaw === "REJECTED" ? kycRaw : "PENDING"
  ) as "PENDING" | "VERIFIED" | "REJECTED";

  return {
    id,
    partnerRef: str(
      row.partner_ref ?? row.partnerRef,
      `HMY-PRG-${id.slice(0, 6).toUpperCase()}`
    ),
    email: str(row.email),
    name: str(row.name, "Unnamed worker"),
    phone: str(row.phone),
    altPhone: str(row.alt_phone ?? row.altPhone),
    city: str(row.city, "Prayagraj"),
    pincode: str(row.pincode, "211001"),
    areas: strArr(row.areas),
    servicePincodes: strArr(row.service_pincodes ?? row.servicePincodes),
    primaryCategory,
    categories,
    skills: strArr(row.skills),
    subskills: strArr(row.subskills),
    experience: String(row.experience ?? "1-3"),
    hasOwnTools: Boolean(row.has_own_tools ?? row.hasOwnTools),
    idType: str(row.id_type ?? row.idType, "Aadhaar"),
    aadhaarLast4: str(row.aadhaar_last4 ?? row.aadhaarLast4),
    panMasked: str(row.pan_masked ?? row.panMasked),
    bankLast4: str(row.bank_last4 ?? row.bankLast4),
    ifscCode: str(row.ifsc_code ?? row.ifscCode),
    upiId: str(row.upi_id ?? row.upiId),
    aadhaarDocName: str(row.aadhaar_doc_name ?? row.aadhaarDocName),
    aadhaarDocPath: str(row.aadhaar_doc_path ?? row.aadhaarDocPath),
    panDocName: str(row.pan_doc_name ?? row.panDocName),
    panDocPath: str(row.pan_doc_path ?? row.panDocPath),
    jobs: num(row.jobs, 0),
    rating: num(row.rating, 0),
    walletBalance: num(row.wallet_balance ?? row.walletBalance, 0),
    kycStatus,
    kycRejectionReason: str(row.kyc_rejection_reason ?? row.kycRejectionReason),
    isAvailable: Boolean(row.is_available ?? row.isAvailable),
    kycReviewedBy: str(row.kyc_reviewed_by ?? row.kycReviewedBy),
    kycReviewedAt: str(row.kyc_reviewed_at ?? row.kycReviewedAt),
    submittedAt: str(row.submitted_at ?? row.submittedAt ?? row.created_at),
    updatedAt: str(row.updated_at ?? row.updatedAt),
  };
}

export function mapBookingRow(
  row: Record<string, unknown>,
  options?: { stripOtps?: boolean }
) {
  const mapped: Record<string, unknown> = {
    id: str(row.id),
    userId: str(row.user_id ?? row.userId),
    serviceId: str(row.service_id ?? row.serviceId),
    serviceName: str(row.service_name ?? row.serviceName, "Home Service"),
    serviceCategory: str(row.service_category ?? row.serviceCategory, "electrical"),
    serviceImage: row.service_image ?? row.serviceImage ?? null,
    status: str(row.status, "BOOKING_CONFIRMED"),
    workerId: row.worker_id ?? row.workerId ?? null,
    workerName: str(row.worker_name ?? row.workerName, "Being Assigned"),
    workerPhone: str(row.worker_phone ?? row.workerPhone),
    customerName: str(row.customer_name ?? row.customerName),
    customerPhone: str(row.customer_phone ?? row.customerPhone),
    address: row.address ?? {},
    coverageCheckedAt: str(row.coverage_checked_at ?? row.coverageCheckedAt),
    scheduledAt: str(row.scheduled_at ?? row.scheduledAt),
    notes: str(row.notes),
    ...(row.admin_note !== undefined || row.adminNote !== undefined
      ? { adminNote: str(row.admin_note ?? row.adminNote) }
      : {}),
    paymentMethod: str(row.payment_method ?? row.paymentMethod, "CASH"),
    paymentStatus: str(row.payment_status ?? row.paymentStatus, "PAY_ON_COMPLETION"),
    totalAmount: num(row.total_amount ?? row.totalAmount, 0),
    ...(!options?.stripOtps
      ? {
          startOtp: str(row.start_otp ?? row.startOtp),
          endOtp: str(row.end_otp ?? row.endOtp),
          startOtpAttempts: num(row.start_otp_attempts ?? row.startOtpAttempts, 0),
          endOtpAttempts: num(row.end_otp_attempts ?? row.endOtpAttempts, 0),
        }
      : {}),
    ...(row.completed_at || row.completedAt
      ? { completedAt: str(row.completed_at ?? row.completedAt) }
      : {}),
    ...(row.updated_by || row.updatedBy
      ? { updatedBy: str(row.updated_by ?? row.updatedBy) }
      : {}),
    createdAt: str(row.created_at ?? row.createdAt),
    ...(row.updated_at || row.updatedAt
      ? { updatedAt: str(row.updated_at ?? row.updatedAt) }
      : {}),
  };

  return mapped;
}

export function mapSettingsRow(row: Record<string, unknown>) {
  return {
    platformName: str(row.platform_name ?? row.platformName, "Homies"),
    city: str(row.city, "Prayagraj"),
    commission: str(row.commission, "25"),
    serviceRadius: str(row.service_radius ?? row.serviceRadius, "10"),
    minPayout: str(row.min_payout ?? row.minPayout, "500"),
    maxDiscount: str(row.max_discount ?? row.maxDiscount, "30"),
    autoAssign: (row.auto_assign ?? row.autoAssign) !== false,
    maintenanceMode: Boolean(row.maintenance_mode ?? row.maintenanceMode),
    notifs:
      row.notifs && typeof row.notifs === "object"
        ? row.notifs
        : {
            newBooking: true,
            kycSubmission: true,
            disputeRaised: true,
            payoutProcessed: false,
            systemAlert: true,
            dailyReport: false,
          },
  };
}

export function mapDeadLetterRow(row: Record<string, unknown>) {
  return {
    id: str(row.id),
    topic: str(row.topic),
    ...(row.correlation_id || row.correlationId
      ? { correlationId: str(row.correlation_id ?? row.correlationId) }
      : {}),
    payloadSummary:
      (row.payload_summary ?? row.payloadSummary) &&
      typeof (row.payload_summary ?? row.payloadSummary) === "object"
        ? (row.payload_summary ?? row.payloadSummary)
        : {},
    errorMessage: str(row.error_message ?? row.errorMessage),
    attempts: num(row.attempts, 1),
    status: str(row.status, "FAILED"),
    createdAt: str(row.created_at ?? row.createdAt),
    nextRetryAt: str(row.next_retry_at ?? row.nextRetryAt),
    ...(row.updated_at || row.updatedAt
      ? { updatedAt: str(row.updated_at ?? row.updatedAt) }
      : {}),
  };
}

export function mapReviewRow(row: Record<string, unknown>) {
  return {
    id: str(row.id),
    bookingId: str(row.booking_id ?? row.bookingId),
    serviceId: str(row.service_id ?? row.serviceId),
    ...(row.worker_id || row.workerId
      ? { workerId: str(row.worker_id ?? row.workerId) }
      : {}),
    userId: str(row.user_id ?? row.userId),
    authorName: str(row.author_name ?? row.authorName, "Verified Customer"),
    rating: num(row.rating, 0),
    comment: str(row.comment),
    isVerified: (row.is_verified ?? row.isVerified) !== false,
    createdAt: str(row.created_at ?? row.createdAt),
  };
}
