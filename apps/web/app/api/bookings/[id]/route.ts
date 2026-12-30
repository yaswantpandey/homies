import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { mapBookingRow } from "@/lib/mappers";
import { isPlainObject, isValidDocId } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const failure = (error: string, status: number) => NextResponse.json({ error }, { status });

const BOOKING_TRANSITIONS: Record<string, string> = {
  TECHNICIAN_ASSIGNED: "ON_THE_WAY",
  ON_THE_WAY: "JOB_STARTED",
  JOB_STARTED: "JOB_COMPLETED",
};

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await authenticate(req);
  if (!auth.principal) return auth.error;
  if (!isValidDocId(params?.id)) return failure("Invalid booking ID", 400);

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return failure("Database unavailable", 503);

    const { data: row, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();

    if (error) return failure("Unable to read booking", 500);
    if (!row) return failure("Not found", 404);

    const booking = row as Record<string, unknown>;
    const ownerUid = String(booking.user_id ?? booking.userId ?? "");
    if (!auth.principal.admin && ownerUid !== auth.principal.uid) {
      return failure("Forbidden", 403);
    }

    // Only the customer receives the codes used to approve job progress.
    const responseBooking = mapBookingRow(booking, {
      stripOtps: ownerUid !== auth.principal.uid,
    });

    return NextResponse.json(
      { success: true, booking: responseBooking },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return failure("Unable to read booking", 500);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await authenticate(req, true);
  if (!auth.principal) return auth.error;
  if (!isValidDocId(params?.id)) return failure("Invalid booking ID", 400);

  const body: unknown = await req.json().catch(() => null);
  if (
    !isPlainObject(body) ||
    Object.keys(body).some((key) => !["status", "otp"].includes(key))
  ) {
    return failure("Only status and otp are accepted", 400);
  }

  // Settlement must be written by a trusted payment integration, never this API.
  if (
    typeof body.status !== "string" ||
    !Object.values(BOOKING_TRANSITIONS).includes(body.status)
  ) {
    return failure("Unsupported status transition", 400);
  }

  const nextStatus = body.status;
  const submittedOtp = typeof body.otp === "string" ? body.otp.trim() : null;

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return failure("Database unavailable", 503);

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "transition_booking_with_otp",
      {
        p_booking_id: params.id,
        p_actor_uid: auth.principal.uid,
        p_is_admin: true,
        p_next_status: nextStatus,
        p_otp: submittedOtp,
      }
    );

    if (rpcError || !rpcResult || typeof rpcResult !== "object") {
      return failure("Unable to update booking", 500);
    }

    const res = rpcResult as Record<string, unknown>;
    if (res.ok !== true) {
      return failure(
        typeof res.error === "string" ? res.error : "Unable to update booking",
        typeof res.status === "number" ? res.status : 500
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
  } catch {
    return failure("Unable to update booking", 500);
  }
}
