import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase-admin";

// Public health endpoint reporting whether server Supabase service credentials are active.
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
