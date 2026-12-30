import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { CATEGORIES, METRO_CITIES } from "@/lib/constants";
import { mapBookingRow, mapWorkerRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const VALID_CATEGORIES = new Set<string>(CATEGORIES.map((c) => c.id));
const AREA_LOOKUP = new Map(METRO_CITIES.map((loc) => [loc.city.toLowerCase(), loc]));
const VALID_EXPERIENCE = new Set(["0-1", "1-3", "3-5", "5-10", "10+"]);
const ALLOWED_JOB_TRANSITIONS: Record<string, string> = {
  TECHNICIAN_ASSIGNED: "ON_THE_WAY",
  ON_THE_WAY: "JOB_STARTED",
  JOB_STARTED: "JOB_COMPLETED",
};

function cleanPhoneDigits(value: unknown): string {
  if (typeof value !== "string") return "";
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function sanitizeDocName(value: unknown): string {
  if (typeof value !== "string") return "";
  const base = value.trim().split(/[/\\]/).pop() ?? "";
  return base.replace(/[^\w.\-() ]+/g, "").slice(0, 120);
}

function sanitizeStorageDocPath(uid: string, value: unknown): string {
  if (typeof value !== "string") return "";
  const cleaned = value.trim().replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..") || !cleaned.startsWith(`${uid}/`)) {
    return "";
  }
  return cleaned.slice(0, 220);
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  try {
    const uid = auth.principal.uid;
    const { data: workerRow, error: workerErr } = await supabase
      .from("workers")
      .select("*")
      .eq("id", uid)
      .maybeSingle();

    if (workerErr) {
      return NextResponse.json({ error: "Failed to load worker profile" }, { status: 500 });
    }

    const worker = workerRow ? mapWorkerRow(workerRow as Record<string, unknown>) : null;
    let bookings: Array<Record<string, unknown>> = [];
    let availableBookings: Array<Record<string, unknown>> = [];

    if (worker) {
      const { data: bookingsData, error: jobsError } = await supabase
        .from("bookings")
        .select("*")
        .eq("worker_id", uid)
        .order("created_at", { ascending: false })
        .limit(50);

      if (jobsError) return NextResponse.json({ error: "Could not load assigned jobs" }, { status: 503 });
      bookings = (bookingsData ?? []).map((row) =>
        mapBookingRow(row as Record<string, unknown>, { stripOtps: true })
      );

      // Surface open confirmed requests matching any of this verified online partner's trades
      if (worker.kycStatus === "VERIFIED" && worker.isAvailable) {
        const tradeSet = new Set(
          [...worker.categories, worker.primaryCategory, ...worker.skills]
            .map((t) => t.toLowerCase())
            .filter(Boolean)
        );
        const { data: openData, error: openError } = await supabase
          .from("bookings")
          .select("*")
          .eq("status", "BOOKING_CONFIRMED")
          .is("worker_id", null)
          .order("created_at", { ascending: false })
          .limit(30);

        if (openError) return NextResponse.json({ error: "Could not load open jobs" }, { status: 503 });
        availableBookings = (openData ?? [])
          .filter((row) => {
            const r = row as Record<string, unknown>;
            const cat = String(r.service_category ?? r.serviceCategory ?? "").toLowerCase();
            const pin = isPlainObject(r.address) ? String(r.address.pincode ?? "") : "";
            return tradeSet.has(cat) && (!worker.servicePincodes.length || worker.servicePincodes.includes(pin));
          })
          .map((row) => {
            // Only the assigned partner needs the exact address and customer contact.
            const job = mapBookingRow(row as Record<string, unknown>, { stripOtps: true });
            const area = isPlainObject(job.address) ? job.address : {};
            return {
              id: job.id, status: job.status, serviceName: job.serviceName,
              serviceCategory: job.serviceCategory, scheduledAt: job.scheduledAt,
              paymentMethod: job.paymentMethod, totalAmount: job.totalAmount,
              address: { city: area.city, pincode: area.pincode },
            };
          });
      }
    }

    const activeStatuses = new Set(["TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED"]);
    const completedStatuses = new Set(["JOB_COMPLETED", "PAYMENT_SETTLED"]);

    const activeJobs = bookings.filter((b) => activeStatuses.has(String(b.status))).length;
    const completedBookings = bookings.filter((b) =>
      completedStatuses.has(String(b.status))
    );
    const completedValue = completedBookings.reduce(
      (sum, b) => sum + (Number(b.totalAmount) || 0),
      0
    );

    return NextResponse.json(
      {
        worker,
        bookings,
        availableBookings,
        stats: {
          activeJobs,
          completedJobs: completedBookings.length,
          completedValue,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to load worker profile" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const uid = auth.principal.uid;
    const { data: existingRow, error: existingError } = await supabase
      .from("workers")
      .select("*")
      .eq("id", uid)
      .maybeSingle();

    if (existingError) return NextResponse.json({ error: "Could not load your application" }, { status: 503 });
    const existing = existingRow ? mapWorkerRow(existingRow as Record<string, unknown>) : null;

    const name = typeof body.name === "string" ? body.name.replace(/[<>]/g, "").trim() : "";
    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Full name must be between 2 and 80 characters" },
        { status: 400 }
      );
    }

    const phoneDigits = cleanPhoneDigits(body.phone);
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number" },
        { status: 400 }
      );
    }

    let altPhoneFormatted = "";
    if (typeof body.altPhone === "string" && body.altPhone.trim().length > 0) {
      const altDigits = cleanPhoneDigits(body.altPhone);
      if (!/^[6-9]\d{9}$/.test(altDigits)) {
        return NextResponse.json(
          { error: "Alternate mobile number must be a valid 10-digit number" },
          { status: 400 }
        );
      }
      altPhoneFormatted = `+91${altDigits}`;
    }

    const rawAreas = Array.isArray(body.areas) ? body.areas : [];
    const matchedAreas: { city: string; pincode: string }[] = [];
    const seenArea = new Set<string>();
    for (const item of rawAreas) {
      if (typeof item !== "string") continue;
      const loc = AREA_LOOKUP.get(item.trim().toLowerCase());
      if (loc && !seenArea.has(loc.city)) {
        seenArea.add(loc.city);
        matchedAreas.push(loc);
      }
    }
    if (matchedAreas.length === 0 || matchedAreas.length > 20) {
      return NextResponse.json(
        { error: "Select at least 1 valid Prayagraj service area" },
        { status: 400 }
      );
    }

    const rawCategories =
      Array.isArray(body.categories) && body.categories.length > 0
        ? body.categories
            .filter((c): c is string => typeof c === "string")
            .map((c) => c.trim())
            .filter(Boolean)
        : typeof body.primaryCategory === "string" && body.primaryCategory.trim()
        ? [body.primaryCategory.trim()]
        : [];
    const selectedCategories = Array.from(new Set(rawCategories)).slice(0, 10);

    if (selectedCategories.length === 0) {
      return NextResponse.json({ error: "Select at least 1 valid job role" }, { status: 400 });
    }

    const allowedSubcategoryList: string[] = [];
    for (const catId of selectedCategories) {
      if (VALID_CATEGORIES.has(catId)) {
        const subs = CATEGORIES.find((c) => c.id === catId)?.subcategories ?? [];
        allowedSubcategoryList.push(...subs);
        continue;
      }
      if (isValidDocId(catId)) {
        const { data: liveCat } = await supabase
          .from("categories")
          .select("*")
          .eq("id", catId)
          .maybeSingle();
        if (liveCat && (liveCat as Record<string, unknown>).is_active !== false) {
          const catObj = liveCat as Record<string, unknown>;
          const subs = Array.isArray(catObj.subcategories)
            ? stringList(catObj.subcategories)
            : [String(catObj.label || catId)];
          allowedSubcategoryList.push(...subs);
          continue;
        }
      }
      return NextResponse.json(
        { error: "Select a valid primary service category" },
        { status: 400 }
      );
    }

    const primaryCategory = selectedCategories[0];
    const allowedSubcategories = new Set(allowedSubcategoryList);
    const rawSubskills = Array.isArray(body.subskills) ? body.subskills : [];
    const subskills = Array.from(
      new Set(
        rawSubskills
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length <= 60 && allowedSubcategories.has(s))
      )
    ).slice(0, 30);

    if (subskills.length === 0) {
      return NextResponse.json(
        { error: "Select at least 1 specialized skill under your selected job roles" },
        { status: 400 }
      );
    }

    const experience = typeof body.experience === "string" ? body.experience.trim() : "";
    if (!VALID_EXPERIENCE.has(experience)) {
      return NextResponse.json({ error: "Select valid years of experience" }, { status: 400 });
    }

    const hasOwnTools = Boolean(body.hasOwnTools);

    const rawAadhaar =
      typeof body.aadhaarNumber === "string" ? body.aadhaarNumber.replace(/\D/g, "") : "";
    let aadhaarLast4 = existing?.aadhaarLast4 || "";
    if (rawAadhaar.length > 0) {
      if (!/^\d{12}$/.test(rawAadhaar)) {
        return NextResponse.json(
          { error: "Aadhaar number must be exactly 12 digits" },
          { status: 400 }
        );
      }
      aadhaarLast4 = rawAadhaar.slice(-4);
    } else if (!aadhaarLast4) {
      return NextResponse.json(
        { error: "12-digit Aadhaar number is required for KYC" },
        { status: 400 }
      );
    }

    let panMasked = existing?.panMasked || "";
    if (typeof body.panNumber === "string" && body.panNumber.trim().length > 0) {
      const pan = body.panNumber.trim().toUpperCase();
      if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) {
        return NextResponse.json(
          { error: "PAN must match valid format (e.g. ABCDE1234F)" },
          { status: 400 }
        );
      }
      panMasked = `${pan.slice(0, 2)}XXXXX${pan.slice(-2)}`;
    }

    const aadhaarDocName =
      sanitizeDocName(body.aadhaarDocName) || existing?.aadhaarDocName || "";
    if (!aadhaarDocName) {
      return NextResponse.json(
        { error: "Attach Aadhaar card photo or PDF for verification" },
        { status: 400 }
      );
    }
    const aadhaarDocPath =
      sanitizeStorageDocPath(uid, body.aadhaarDocPath) || existing?.aadhaarDocPath || "";
    const panDocName = sanitizeDocName(body.panDocName) || existing?.panDocName || "";
    const panDocPath =
      sanitizeStorageDocPath(uid, body.panDocPath) || existing?.panDocPath || "";

    if (!aadhaarDocPath || (body.aadhaarDocPath !== undefined && !sanitizeStorageDocPath(uid, body.aadhaarDocPath)) ||
        (body.panDocPath !== undefined && !sanitizeStorageDocPath(uid, body.panDocPath))) {
      return NextResponse.json({ error: "Reattach your verification document before submitting." }, { status: 400 });
    }
    const uploads = [
      aadhaarDocPath !== existing?.aadhaarDocPath ? aadhaarDocPath : "",
      panDocPath !== existing?.panDocPath ? panDocPath : "",
    ].filter(Boolean);
    for (const path of uploads) {
      const { data: stored } = await supabase.storage.from("kyc-documents").exists(path);
      if (!stored) {
        return NextResponse.json({ error: "Upload incomplete. Reattach your document." }, { status: 400 });
      }
    }

    const rawBank =
      typeof body.bankAccount === "string" ? body.bankAccount.replace(/\D/g, "") : "";
    let bankLast4 = existing?.bankLast4 || "";
    if (rawBank.length > 0) {
      if (rawBank.length < 9 || rawBank.length > 18) {
        return NextResponse.json(
          { error: "Bank account number must be between 9 and 18 digits" },
          { status: 400 }
        );
      }
      bankLast4 = rawBank.slice(-4);
    }

    const rawIfsc =
      typeof body.ifscCode === "string" ? body.ifscCode.trim().toUpperCase() : "";
    let ifscCode = existing?.ifscCode || "";
    if (rawIfsc.length > 0) {
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(rawIfsc)) {
        return NextResponse.json({ error: "Enter a valid 11-character IFSC code" }, { status: 400 });
      }
      ifscCode = rawIfsc;
    }

    const rawUpi = typeof body.upiId === "string" ? body.upiId.trim() : "";
    let upiId = existing?.upiId || "";
    if (rawUpi.length > 0) {
      if (!/^[a-zA-Z0-9._\-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(rawUpi)) {
        return NextResponse.json(
          { error: "Enter a valid UPI ID (e.g. name@oksbi)" },
          { status: 400 }
        );
      }
      upiId = rawUpi;
    }

    const hasBankPayout = Boolean(bankLast4 && ifscCode);
    if (!upiId && !hasBankPayout) {
      return NextResponse.json(
        { error: "Provide either a valid UPI ID or Bank Account with IFSC for payouts" },
        { status: 400 }
      );
    }

    const areas = matchedAreas.map((a) => a.city);
    const servicePincodes = Array.from(new Set(matchedAreas.map((a) => a.pincode)));
    const citySummary =
      areas.length === 1
        ? `${areas[0]}, Prayagraj`
        : `${areas[0]} (+${areas.length - 1}), Prayagraj`;
    const primaryPincode = servicePincodes[0] || "211001";

    const prevCategories = existing ? existing.categories : [];
    const categoriesChanged =
      [...prevCategories].sort().join(",") !== [...selectedCategories].sort().join(",");

    const identityOrTradeChanged =
      !existing ||
      existing.kycStatus === "REJECTED" ||
      existing.aadhaarLast4 !== aadhaarLast4 ||
      existing.aadhaarDocPath !== aadhaarDocPath ||
      existing.panDocPath !== panDocPath ||
      categoriesChanged ||
      Boolean(panMasked && existing.panMasked && existing.panMasked !== panMasked);

    const kycStatus: "PENDING" | "VERIFIED" =
      existing?.kycStatus === "VERIFIED" && !identityOrTradeChanged ? "VERIFIED" : "PENDING";
    const isAvailable = kycStatus === "VERIFIED" ? Boolean(existing?.isAvailable) : false;

    const now = new Date().toISOString();
    const partnerRef = existing?.partnerRef || `HMY-PRG-${uid.slice(0, 6).toUpperCase()}`;

    const dbPayload = {
      id: uid,
      partner_ref: partnerRef,
      email: auth.principal.email || existing?.email || null,
      name,
      phone: `+91${phoneDigits}`,
      alt_phone: altPhoneFormatted,
      city: citySummary,
      pincode: primaryPincode,
      areas,
      service_pincodes: servicePincodes,
      primary_category: primaryCategory,
      categories: selectedCategories,
      skills: [...selectedCategories, ...subskills],
      subskills,
      experience,
      has_own_tools: hasOwnTools,
      id_type: panMasked ? "Aadhaar + PAN" : "Aadhaar",
      aadhaar_last4: aadhaarLast4,
      pan_masked: panMasked || null,
      bank_last4: bankLast4 || "0000",
      ifsc_code: ifscCode,
      upi_id: upiId || null,
      aadhaar_doc_name: aadhaarDocName,
      aadhaar_doc_path: aadhaarDocPath || null,
      pan_doc_name: panDocName || null,
      pan_doc_path: panDocPath || null,
      jobs: Number(existing?.jobs || 0),
      rating: Number(existing?.rating || 0),
      kyc_status: kycStatus,
      is_available: isAvailable,
      submitted_at: existing?.submittedAt || now,
      updated_at: now,
    };

    const { data: savedRow, error: upsertErr } = await supabase
      .from("workers")
      .upsert(dbPayload, { onConflict: "id" })
      .select("*")
      .single();

    if (upsertErr || !savedRow) {
      return NextResponse.json({ error: "Failed to save worker application" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, worker: mapWorkerRow(savedRow as Record<string, unknown>) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save worker application" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const uid = auth.principal.uid;

    // Branch A: Partner availability toggle (Online / Offline)
    if (typeof body.isAvailable === "boolean" && !body.bookingId) {
      const { data: workerRow, error: lookupError } = await supabase
        .from("workers")
        .select("kyc_status")
        .eq("id", uid)
        .maybeSingle();

      if (lookupError) return NextResponse.json({ error: "Could not check verification" }, { status: 503 });
      if (!workerRow) {
        return NextResponse.json({ error: "Complete partner onboarding first" }, { status: 404 });
      }
      if ((workerRow as Record<string, unknown>).kyc_status !== "VERIFIED") {
        return NextResponse.json(
          { error: "KYC verification is pending before going online" },
          { status: 403 }
        );
      }

      const updatedAt = new Date().toISOString();
      const { data: changed, error } = await supabase
        .from("workers")
        .update({ is_available: body.isAvailable, updated_at: updatedAt })
        .eq("id", uid)
        .eq("kyc_status", "VERIFIED")
        .select("id")
        .maybeSingle();

      if (!changed || error) {
        return NextResponse.json({ error: "Failed to update availability" }, { status: 500 });
      }

      return NextResponse.json(
        { success: true, isAvailable: body.isAvailable, updatedAt },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Branch B: Assigned job status transition or open-job atomic claim
    if (typeof body.bookingId === "string" && typeof body.status === "string") {
      const bookingId = body.bookingId.trim();
      const targetStatus = body.status.trim();
      const isClaimingOpenJob = targetStatus === "TECHNICIAN_ASSIGNED";
      if (!isValidDocId(bookingId)) {
        return NextResponse.json({ error: "Invalid bookingId" }, { status: 400 });
      }
      if (!isClaimingOpenJob && !Object.values(ALLOWED_JOB_TRANSITIONS).includes(targetStatus)) {
        return NextResponse.json({ error: "Invalid job status transition" }, { status: 400 });
      }

      const rpcName = isClaimingOpenJob ? "claim_open_booking" : "transition_booking_with_otp";
      const rpcParams = isClaimingOpenJob
        ? { p_booking_id: bookingId, p_worker_id: uid }
        : {
            p_booking_id: bookingId,
            p_actor_uid: uid,
            p_is_admin: false,
            p_next_status: targetStatus,
            p_otp: typeof body.otp === "string" ? body.otp.trim() : null,
          };

      const { data: rpcResult, error: rpcError } = await supabase.rpc(rpcName, rpcParams);
      if (rpcError || !rpcResult || typeof rpcResult !== "object") {
        return NextResponse.json({ error: "Failed to update worker state" }, { status: 500 });
      }

      const res = rpcResult as Record<string, unknown>;
      if (res.ok !== true) {
        return NextResponse.json(
          { error: typeof res.error === "string" ? res.error : "Update rejected" },
          { status: typeof res.status === "number" ? res.status : 400 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          booking: mapBookingRow((res.booking ?? {}) as Record<string, unknown>, {
            stripOtps: true,
          }),
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return NextResponse.json({ error: "Unsupported update action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to update worker state" }, { status: 500 });
  }
}
