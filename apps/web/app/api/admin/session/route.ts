import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await authenticate(req, true);
  if (!auth.principal) return auth.error;
  return NextResponse.json({ success: true }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
