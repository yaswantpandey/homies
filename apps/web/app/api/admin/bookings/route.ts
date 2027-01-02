import { authenticate } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import {
  normalizeServiceRadiusKm,
  pickBestAutoAssignTechnician,
  toDispatchCandidate,
} from "@/lib/dispatch-matching";
import { mapBookingRow } from "@/lib/mappers";
import {
  isPlainObject,
  isValidDocId,
  sanitizeString,
} from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const VALID_STATUSES = new Set([
  "ALL",
  "BOOKING_CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "JOB_STARTED",
  "JOB_COMPLETED",
  "PAYMENT_SETTLED",
  "DISPUTE",
]);

const VALID_BOOKING_STATES = new Set([
  "BOOKING_CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "JOB_STARTED",
  "JOB_COMPLETED",
  "PAYMENT_SETTLED",
  "DISPUTE",
]);

// GET /api/admin/bookings?status=&limit=50
export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    if (status && !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid booking status filter" }, { status: 400 });
    }

    const limitN = Number(searchParams.get("limit") ?? "50");
    if (!Number.isInteger(limitN) || limitN < 1 || limitN > 100) {
      return NextResponse.json(
        { error: "Limit must be an integer from 1 to 100" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const cursor = searchParams.get("cursor")?.trim();
    if (cursor && !isValidDocId(cursor)) {
      return NextResponse.json({ error: "Invalid cursor" }, { status: 400 });
    }

    let query = supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limitN);

    if (status && status !== "ALL") {
      query = query.eq("status", status);
    }

    if (cursor) {
      const { data: cursorRow } = await supabase
        .from("bookings")
        .select("created_at")
        .eq("id", cursor)
        .maybeSingle();
      const cursorCreated = (cursorRow as Record<string, unknown> | null)?.created_at;
      if (typeof cursorCreated === "string" && cursorCreated) {
        query = query.lt("created_at", cursorCreated);
      }
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Unable to read bookings" }, { status: 503 });
    }

    const rows = (data ?? []) as Array<Record<string, unknown>>;
    const bookings = rows.map((row) => mapBookingRow(row, { stripOtps: true }));
    const nextCursor =
      rows.length === limitN ? String(rows[rows.length - 1]?.id ?? "") || null : null;

    return NextResponse.json(
      { success: true, count: bookings.length, bookings, ...(nextCursor ? { nextCursor } : {}) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to read bookings" }, { status: 503 });
  }
}

// PATCH /api/admin/bookings — Admin booking management (status, technician assignment, pricing & notes)
export async function PATCH(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (auth.error) return auth.error;

  const body: unknown = await req.json().catch(() => null);
  if (!isPlainObject(body) || !isValidDocId(body.bookingId)) {
    return NextResponse.json({ error: "Valid bookingId is required" }, { status: 400 });
  }

  const dbPatch: Record<string, unknown> = {};

  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !VALID_BOOKING_STATES.has(body.status)) {
      return NextResponse.json({ error: "Invalid booking status" }, { status: 400 });
    }
    dbPatch.status = body.status;
  }

  if (body.totalAmount !== undefined) {
    if (
      typeof body.totalAmount !== "number" ||
      !Number.isFinite(body.totalAmount) ||
      body.totalAmount < 0 ||
      body.totalAmount > 1000000
    ) {
      return NextResponse.json({ error: "Total amount must be ₹0 to ₹10,00,000." }, { status: 400 });
    }
    dbPatch.total_amount = Math.round(body.totalAmount);
  }

  if (body.adminNote !== undefined) {
    if (typeof body.adminNote !== "string") {
      return NextResponse.json({ error: "Admin note must be text" }, { status: 400 });
    }
    dbPatch.admin_note = sanitizeString(body.adminNote, 500) ?? "";
  }

  let assignWorkerId: string | null = null;
  if (body.workerId !== undefined) {
    if (body.workerId === "") {
      assignWorkerId = "";
    } else if (isValidDocId(body.workerId)) {
      assignWorkerId = body.workerId;
    } else {
      return NextResponse.json({ error: "Invalid workerId" }, { status: 400 });
    }
  }

  const wantsAutoAssign = body.autoAssign === true;

  if (Object.keys(dbPatch).length === 0 && assignWorkerId === null && !wantsAutoAssign) {
    return NextResponse.json({ error: "No booking updates supplied" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    const { data: existingRow, error: readError } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", body.bookingId)
      .maybeSingle();

    if (readError) return NextResponse.json({ error: "Unable to read booking" }, { status: 503 });
    if (!existingRow) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    const existing = existingRow as Record<string, unknown>;

    if (body.expectedUpdatedAt && body.expectedUpdatedAt !== existing.updated_at) {
      return NextResponse.json({ error: "Booking changed. Refresh and reopen it." }, { status: 409 });
    }

    let autoDispatchMatch: {
      areaType: string;
      distanceKm: number | null;
      radiusKm: number;
      subskillMatch: boolean;
      reasonLabel: string;
    } | null = null;
    let preloadedWorker: Record<string, unknown> | null = null;

    if (wantsAutoAssign && assignWorkerId === null) {
      const [
        { data: settingsRow },
        { data: workersData, error: workersErr },
        { data: activeLoadRows },
        serviceSubRes,
      ] = await Promise.all([
        supabase.from("platform_settings").select("service_radius").eq("id", "platform").maybeSingle(),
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
        typeof existing.service_id === "string" && existing.service_id
          ? supabase.from("services").select("subcategory").eq("id", existing.service_id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      if (workersErr) {
        return NextResponse.json({ error: "Unable to load technicians for auto-dispatch" }, { status: 503 });
      }

      const radiusKm = normalizeServiceRadiusKm(
        (settingsRow as Record<string, unknown> | null)?.service_radius,
        10
      );
      const activeLoadMap = new Map<string, number>();
      if (Array.isArray(activeLoadRows)) {
        for (const row of activeLoadRows) {
          const wid = (row as Record<string, unknown>)?.worker_id;
          if (typeof wid === "string" && wid) {
            activeLoadMap.set(wid, (activeLoadMap.get(wid) ?? 0) + 1);
          }
        }
      }

      const candidates = (Array.isArray(workersData) ? workersData : []).map((raw) => {
        const w = raw as Record<string, unknown>;
        return toDispatchCandidate(w, activeLoadMap.get(String(w.id ?? "")) ?? 0);
      });

      const addr = isPlainObject(existing.address) ? existing.address : {};
      const targetPin = typeof addr.pincode === "string" ? addr.pincode : "";
      const targetLat = typeof addr.latitude === "number" ? addr.latitude : null;
      const targetLng = typeof addr.longitude === "number" ? addr.longitude : null;
      const targetCategory =
        typeof existing.service_category === "string" && existing.service_category
          ? existing.service_category
          : "electrical";
      const serviceSubcategory =
        typeof (serviceSubRes.data as Record<string, unknown> | null)?.subcategory === "string"
          ? String((serviceSubRes.data as Record<string, unknown>).subcategory)
          : "";

      const chosen = pickBestAutoAssignTechnician(
        {
          category: targetCategory,
          subcategory: serviceSubcategory,
          pincode: targetPin,
          latitude: targetLat,
          longitude: targetLng,
        },
        candidates,
        radiusKm
      );

      if (!chosen) {
        return NextResponse.json(
          {
            error: `No verified online technician matching this service was found within ${radiusKm} km. Assign a technician manually below.`,
          },
          { status: 409 }
        );
      }

      assignWorkerId = chosen.worker.id;
      preloadedWorker = {
        id: chosen.worker.id,
        name: chosen.worker.name,
        phone: chosen.worker.phone,
        kyc_status: "VERIFIED",
      };
      autoDispatchMatch = {
        areaType: chosen.areaType,
        distanceKm: chosen.distanceKm,
        radiusKm,
        subskillMatch: chosen.subskillMatch,
        reasonLabel: chosen.reasonLabel,
      };
    }

    if (assignWorkerId === "") {
      dbPatch.worker_id = null;
      dbPatch.worker_name = null;
      dbPatch.worker_phone = null;
      if ((body.status ?? existing.status) === "TECHNICIAN_ASSIGNED") {
        dbPatch.status = "BOOKING_CONFIRMED";
      }
    } else if (assignWorkerId) {
      let worker = preloadedWorker;
      if (!worker) {
        const { data: workerRow } = await supabase
          .from("workers")
          .select("id, name, phone, kyc_status")
          .eq("id", assignWorkerId)
          .maybeSingle();
        if (!workerRow) {
          return NextResponse.json({ error: "Selected technician not found" }, { status: 404 });
        }
        worker = workerRow as Record<string, unknown>;
      }
      if (worker.kyc_status !== "VERIFIED") {
        return NextResponse.json(
          { error: "Only VERIFIED technicians can be assigned to bookings." },
          { status: 409 }
        );
      }
      dbPatch.worker_id = assignWorkerId;
      dbPatch.worker_name = String(worker.name || "Technician");
      dbPatch.worker_phone = String(worker.phone || "");
      if ((body.status ?? existing.status) === "BOOKING_CONFIRMED") {
        dbPatch.status = "TECHNICIAN_ASSIGNED";
      }
    }

    const nextWorker = assignWorkerId ?? existing.worker_id;
    const nextStatus = dbPatch.status ?? existing.status;
    if (!nextWorker && ["TECHNICIAN_ASSIGNED", "ON_THE_WAY", "JOB_STARTED"].includes(String(nextStatus))) {
      return NextResponse.json({ error: "Assign a verified technician first." }, { status: 409 });
    }
    if (nextWorker && nextStatus === "BOOKING_CONFIRMED") {
      return NextResponse.json({ error: "Unassign the technician before resetting to confirmed." }, { status: 409 });
    }
    const finalPatch = {
      ...dbPatch,
      updated_by: auth.principal.uid,
      updated_at: new Date().toISOString(),
    };

    let update = supabase.from("bookings").update(finalPatch).eq("id", body.bookingId);
    if (existing.updated_at) update = update.eq("updated_at", existing.updated_at);
    const { data: updatedRow, error } = await update.select("*").maybeSingle();
    if (!error && !updatedRow) {
      return NextResponse.json({ error: "Booking changed. Refresh and reopen it." }, { status: 409 });
    }
    if (error || !updatedRow) {
      return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        booking: mapBookingRow(updatedRow as Record<string, unknown>, { stripOtps: true }),
        ...(autoDispatchMatch ? { dispatch: autoDispatchMatch } : {}),
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
  }
}
