import { NextRequest, NextResponse } from "next/server";
import { randomBytes, randomInt } from "node:crypto";
import { authenticate } from "@/lib/api-auth";
import { recordDeadLetter } from "@/lib/dead-letter";
import {
  normalizeServiceRadiusKm,
  pickBestAutoAssignTechnician,
  toDispatchCandidate,
} from "@/lib/dispatch-matching";
import { mapBookingRow } from "@/lib/mappers";
import { validSchedule } from "@/lib/service-schedule";
import { calculateBookingLinePricing } from "@/lib/pricing-helpers";
import { parsePricingConfig } from "@/lib/admin-catalog";
import type { MembershipTier } from "@/lib/types";
import {
  getClientIp,
  isPlainObject,
  isValidDocId,
  mutationRateLimiter,
  sanitizeString,
} from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { postalCode } from "@/public/osm/coverage";

const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9_-]{16,128}$/;

// GET /api/bookings — User's bookings (auth required)
export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", auth.principal.uid)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      return NextResponse.json({ error: "Unable to read bookings" }, { status: 503 });
    }

    const bookings = (data ?? []).map((row) =>
      mapBookingRow(row as Record<string, unknown>, { stripOtps: false })
    );

    return NextResponse.json(
      { success: true, count: bookings.length, bookings },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read bookings" }, { status: 503 });
  }
}

// POST /api/bookings — Create a new booking with atomic idempotency & Prayagraj dispatch
export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req.headers);
    const rate = mutationRateLimiter.check(`booking:${clientIp}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many booking requests. Please wait a moment and retry." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const auth = await authenticate(req);
    if (auth.error) return auth.error;
    const uid = auth.principal.uid;

    const body: unknown = await req.json().catch(() => null);
    if (!isPlainObject(body)) {
      return NextResponse.json({ error: "Invalid booking payload" }, { status: 400 });
    }

    const { serviceId, address: input, scheduledAt, notes, paymentMethod, couponCode } = body;

    if (!serviceId || !input || !scheduledAt) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: serviceId, address, scheduledAt" },
        { status: 400 }
      );
    }

    if (!isValidDocId(serviceId)) {
      return NextResponse.json({ success: false, error: "Invalid serviceId" }, { status: 400 });
    }

    const cleanSchedule = sanitizeString(scheduledAt, 64);
    if (!cleanSchedule || !validSchedule(cleanSchedule)) {
      return NextResponse.json({ success: false, error: "Choose an available time in the next seven days.", code: "INVALID_SLOT" }, { status: 400 });
    }

    if (notes !== undefined && typeof notes !== "string") {
      return NextResponse.json({ success: false, error: "Notes must be text" }, { status: 400 });
    }
    const cleanNotes = sanitizeString(notes, 500) ?? "";

    let requestedCoupon: string | null = null;
    if (couponCode !== undefined && couponCode !== null && couponCode !== "") {
      if (typeof couponCode !== "string") {
        return NextResponse.json({ success: false, error: "Invalid coupon code" }, { status: 400 });
      }
      const cleanCoupon = couponCode.trim().toUpperCase();
      if (!/^[A-Z0-9_-]{3,24}$/.test(cleanCoupon)) {
        return NextResponse.json({ success: false, error: "Invalid coupon code format" }, { status: 400 });
      }
      requestedCoupon = cleanCoupon;
    }

    // Cash After Service is currently active; disallow forged/unknown payment methods until gateway integration.
    const normalizedPaymentMethod = "CASH" as const;
    if (paymentMethod !== undefined) {
      if (typeof paymentMethod !== "string" || paymentMethod.trim().toUpperCase() !== "CASH") {
        return NextResponse.json(
          {
            success: false,
            error: "Cash After Service is active until online payment gateway is enabled.",
          },
          { status: 400 }
        );
      }
    }

    const rawIdempotencyKey = req.headers.get("idempotency-key")?.trim();
    if (rawIdempotencyKey && !IDEMPOTENCY_KEY_RE.test(rawIdempotencyKey)) {
      return NextResponse.json(
        { success: false, error: "Invalid Idempotency-Key header" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data: settingsRow, error: settingsError } = await supabase
      .from("platform_settings")
      .select("maintenance_mode, auto_assign, service_radius")
      .eq("id", "platform")
      .maybeSingle();

    if (settingsError) return NextResponse.json({ error: "Booking settings unavailable" }, { status: 503 });
    const settings = settingsRow as Record<string, unknown> | null;
    if (settings?.maintenance_mode === true) {
      return NextResponse.json({ error: "Bookings are paused for maintenance." }, { status: 503 });
    }

    if (!isPlainObject(input)) {
      return NextResponse.json(
        { error: "Check your address and choose a pin inside a supported PIN code." },
        { status: 422 }
      );
    }

    const lat = input.latitude;
    const lng = input.longitude;
    const line1 = sanitizeString(input.line1, 200);
    const line2 = sanitizeString(input.line2, 200) ?? "";
    const pincode =
      typeof lat === "number" && typeof lng === "number" ? postalCode(lat, lng) : null;

    if (
      !pincode ||
      pincode !== input.pincode ||
      input.city !== "Prayagraj" ||
      input.state !== "Uttar Pradesh" ||
      !line1
    ) {
      return NextResponse.json(
        { error: "Check your address and choose a pin inside a supported PIN code." },
        { status: 422 }
      );
    }

    const address = {
      id: "service",
      label: "Home",
      line1,
      line2,
      city: "Prayagraj",
      state: "Uttar Pradesh",
      pincode,
      latitude: lat,
      longitude: lng,
    };

    const { data: serviceRow, error: serviceError } = await supabase
      .from("services")
      .select("*")
      .eq("id", serviceId)
      .maybeSingle();

    if (serviceError) return NextResponse.json({ error: "Could not confirm service price" }, { status: 503 });
    const service = serviceRow as Record<string, unknown> | null;
    if (!service || service.is_active === false) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }

    const serviceName = typeof service.name === "string" ? service.name : "Home Service";
    const serviceCategory =
      typeof service.category === "string" ? service.category : "electrical";
    const serviceSubcategory =
      typeof service.subcategory === "string" ? service.subcategory : "";
    const serviceImage =
      typeof (service.image_url ?? service.imageUrl) === "string"
        ? String(service.image_url ?? service.imageUrl)
        : null;
    const rawDiscounted = service.discounted_price ?? service.discountedPrice;
    const discountedPrice =
      typeof rawDiscounted === "number" && Number.isFinite(rawDiscounted)
        ? rawDiscounted
        : undefined;
    const rawBase = service.base_price ?? service.basePrice;
    const basePrice =
      typeof rawBase === "number" && Number.isFinite(rawBase) ? rawBase : 0;
    const rawUnitPrice = Math.max(0, Math.round(discountedPrice ?? basePrice));

    const [
      { data: profileRow, error: profileError },
      { data: workerRow, error: workerError },
      { data: pricingRow, error: pricingError },
    ] = await Promise.all([
      supabase.from("profiles").select("membership, name, phone, account_status").eq("id", uid).maybeSingle(),
      supabase.from("workers").select("id, kyc_status").eq("id", uid).maybeSingle(),
      supabase
        .from("platform_settings")
        .select("membership_plans, coupons")
        .eq("id", "pricing")
        .maybeSingle(),
    ]);

    if (profileError || workerError || pricingError) {
      return NextResponse.json({ error: "Could not confirm booking details. Please retry." }, { status: 503 });
    }
    if (workerRow) {
      return NextResponse.json(
        {
          success: false,
          code: "TECHNICIAN_BOOKING_RESTRICTED",
          error:
            "Technician partner accounts can only accept and complete jobs, not book services. Use a separate customer account to place a booking.",
        },
        { status: 403 }
      );
    }
    const profile = profileRow as Record<string, unknown> | null;
    if (profile?.account_status === "SUSPENDED") {
      return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    }
    const profileMembershipRaw = profile?.membership;
    const membershipTier: MembershipTier =
      profileMembershipRaw === "SMART_CARE" || profileMembershipRaw === "FAMILY_CARE_PLUS"
        ? profileMembershipRaw
        : "FREE";

    const pricingObj = pricingRow as Record<string, unknown> | null;
    const parsedPricing = pricingObj
      ? parsePricingConfig({
          membershipPlans: pricingObj.membership_plans,
          coupons: pricingObj.coupons,
        })?.data ?? null
      : null;

    let matchedCoupon = null;
    if (requestedCoupon) {
      const candidate = parsedPricing?.coupons.find(
        (c) => c.isActive && c.code === requestedCoupon
      );
      if (!candidate) {
        return NextResponse.json(
          { success: false, error: `Coupon ${requestedCoupon} is invalid or inactive.` },
          { status: 400 }
        );
      }
      matchedCoupon = candidate;
    }

    const linePricing = calculateBookingLinePricing({
      unitPrice: rawUnitPrice,
      membershipTier,
      plans: parsedPricing?.membershipPlans ?? null,
      coupon: matchedCoupon,
    });

    if (requestedCoupon && matchedCoupon && linePricing.couponDiscountAmount === 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Coupon ${requestedCoupon} requires minimum unit amount ₹${matchedCoupon.minOrder}.`,
        },
        { status: 400 }
      );
    }

    const bookingId = `bk_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;

    const radiusKm = normalizeServiceRadiusKm(settings?.service_radius, 10);
    let workerName = "Being Assigned";
    let workerPhone = "";
    let workerId: string | null = null;
    let dispatchMeta: {
      mode: "AUTO_ASSIGNED" | "ADMIN_QUEUE" | "MANUAL";
      areaType: "EXACT_PINCODE" | "NEARBY_RADIUS" | "PAN_AREA" | "OUT_OF_RANGE" | null;
      distanceKm: number | null;
      radiusKm: number;
      subskillMatch: boolean;
    } = {
      mode: settings?.auto_assign === false ? "MANUAL" : "ADMIN_QUEUE",
      areaType: null,
      distanceKm: null,
      radiusKm,
      subskillMatch: false,
    };

    if (settings?.auto_assign !== false) {
      const [{ data: workersData, error: workersErr }, { data: activeLoadRows }] = await Promise.all([
        supabase
          .from("workers")
          .select("*")
          .eq("kyc_status", "VERIFIED")
          .eq("is_available", true)
          .limit(100),
        supabase
          .from("bookings")
          .select("worker_id")
          .in("status", ["TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED"]),
      ]);

      if (workersErr) {
        await recordDeadLetter(supabase, {
          topic: "booking.auto_assign",
          correlationId: bookingId,
          payloadSummary: { serviceId, serviceCategory },
          error: workersErr,
        });
      } else if (Array.isArray(workersData) && workersData.length > 0) {
        const activeLoadMap = new Map<string, number>();
        if (Array.isArray(activeLoadRows)) {
          for (const row of activeLoadRows) {
            const wid = (row as Record<string, unknown>)?.worker_id;
            if (typeof wid === "string" && wid) {
              activeLoadMap.set(wid, (activeLoadMap.get(wid) ?? 0) + 1);
            }
          }
        }

        const candidates = workersData.map((raw) => {
          const w = raw as Record<string, unknown>;
          const wid = String(w.id ?? "");
          return toDispatchCandidate(w, activeLoadMap.get(wid) ?? 0);
        });

        const match = pickBestAutoAssignTechnician(
          {
            category: serviceCategory,
            subcategory: serviceSubcategory,
            pincode,
            latitude: typeof lat === "number" ? lat : null,
            longitude: typeof lng === "number" ? lng : null,
          },
          candidates,
          radiusKm
        );

        if (match) {
          workerId = match.worker.id;
          workerName = match.worker.name;
          workerPhone = match.worker.phone;
          dispatchMeta = {
            mode: "AUTO_ASSIGNED",
            areaType: match.areaType,
            distanceKm: match.distanceKm,
            radiusKm,
            subskillMatch: match.subskillMatch,
          };
        }
      }
    }

    const nowIso = new Date().toISOString();
    const scopedIdempotency = rawIdempotencyKey ? `${uid}_${rawIdempotencyKey}` : "";

    const { data: rpcResult, error: rpcError } = await supabase.rpc("create_booking_atomic", {
      p_booking_id: bookingId,
      p_idempotency_key: scopedIdempotency,
      p_user_id: uid,
      p_service_id: serviceId,
      p_service_name: serviceName,
      p_service_category: serviceCategory,
      p_service_image: serviceImage,
      p_worker_id: workerId,
      p_worker_name: workerName,
      p_worker_phone: workerPhone,
      p_customer_name: sanitizeString(profile?.name, 100) || null,
      p_customer_phone: sanitizeString(profile?.phone, 24) || null,
      p_address: address,
      p_coverage_checked_at: nowIso,
      p_scheduled_at: cleanSchedule,
      p_notes: cleanNotes,
      p_payment_method: normalizedPaymentMethod,
      p_payment_status: "PAY_ON_COMPLETION",
      p_total_amount: linePricing.finalUnit,
      p_start_otp: randomInt(1000, 10000).toString(),
      p_end_otp: randomInt(1000, 10000).toString(),
    });

    if (rpcError || !rpcResult || typeof rpcResult !== "object") {
      return NextResponse.json(
        { success: false, error: "Failed to create booking" },
        { status: 500 }
      );
    }

    const resultObj = rpcResult as Record<string, unknown>;
    if (resultObj.ok !== true || !resultObj.booking || typeof resultObj.booking !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: typeof resultObj.error === "string" ? resultObj.error : "Failed to create booking",
        },
        { status: typeof resultObj.status === "number" ? resultObj.status : 500 }
      );
    }

    const booking = mapBookingRow(resultObj.booking as Record<string, unknown>, {
      stripOtps: false,
    });
    const isReplay = resultObj.idempotent === true;

    const effectiveDispatch = isReplay
      ? {
          mode: booking.workerId ? ("AUTO_ASSIGNED" as const) : ("ADMIN_QUEUE" as const),
          areaType: booking.workerId ? ("EXACT_PINCODE" as const) : null,
          distanceKm: null,
          radiusKm,
          subskillMatch: false,
        }
      : dispatchMeta;

    return NextResponse.json(
      {
        success: true,
        booking,
        dispatch: effectiveDispatch,
        ...(isReplay ? { idempotentReplay: true } : {}),
      },
      {
        status: isReplay ? 200 : 201,
        headers: { "Cache-Control": "private, no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
