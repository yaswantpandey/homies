package com.example.homiesapp.data

// ─── Enums & Types ────────────────────────────────────────────────────────

enum class BookingStatus(val label: String, val description: String) {
    BOOKING_CONFIRMED("Booking Confirmed",   "Your booking has been placed successfully."),
    TECHNICIAN_ASSIGNED("Technician Assigned","A verified technician has been assigned."),
    ON_THE_WAY("On the Way",                 "Your technician is heading to your location."),
    JOB_STARTED("Job Started",               "Work has begun after OTP verification."),
    JOB_COMPLETED("Job Completed",           "Work completed with photo verification."),
    PAYMENT_SETTLED("Payment Settled",       "Payment processed. Rate your experience.");
}

enum class MembershipTier(val label: String, val discount: Double) {
    FREE("Free", 0.0),
    SMART_CARE("Smart Care", 0.10),
    FAMILY_CARE_PLUS("Family Care Plus", 0.20);
}

// ─── Domain Models ────────────────────────────────────────────────────────

data class ServiceCategory(
    val id: String,
    val label: String,
    val color: Long,
    val bgColor: Long,
    val subcategories: List<String>,
)

data class Service(
    val id: String,
    val name: String,
    val categoryId: String,
    val subcategory: String,
    val description: String,
    val basePrice: Int,
    val discountedPrice: Int? = null,
    val durationMinutes: Int,
    val rating: Float,
    val reviewCount: Int,
    val inclusions: List<String>,
    val exclusions: List<String>,
    val isMostBooked: Boolean = false,
) {
    val displayPrice: Int get() = discountedPrice ?: basePrice
    val hasDiscount: Boolean get() = discountedPrice != null && discountedPrice < basePrice
}

data class CartItem(
    val service: Service,
    val quantity: Int,
)

data class Address(
    val id: String,
    val label: String,          // "Home", "Office", "Shop", "Other"
    val line1: String,
    val line2: String? = null,
    val city: String,
    val state: String,
    val pincode: String,
    val isDefault: Boolean = false,
    val latitude: Double? = null,
    val longitude: Double? = null,
)

data class User(
    val id: String,
    val name: String,
    val phone: String,
    val email: String? = null,
    val membership: MembershipTier = MembershipTier.FREE,
)

data class Booking(
    val id: String,
    val service: Service,
    val address: Address,
    val scheduledAt: String,
    val status: BookingStatus,
    val workerName: String? = null,
    val workerPhone: String? = null,
    val totalAmount: Int,
    val createdAt: String,
)

data class MembershipPlan(
    val tier: MembershipTier,
    val price: Int,
    val period: String?,
    val features: List<String>,
    val cta: String,
    val badge: String? = null,
    val accentColor: Long,
)

data class HealthCardAction(
    val title: String,
    val reason: String,
    val urgency: String,
    val suggestedCategory: String,
    val suggestedServiceId: String? = null,
    val estimatedPriceMin: Int? = null,
)

data class HealthCardReport(
    val score: Int,
    val grade: String,
    val riskLevel: String,
    val aiSummary: String,
    val seasonalTip: String,
    val aiPowered: Boolean,
    val alerts: List<String>,
    val priorityActions: List<HealthCardAction>,
)
