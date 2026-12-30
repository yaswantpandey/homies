import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase-admin";

// The build environment may not have the secrets available at runtime.
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      serverAuthReady: isSupabaseConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
