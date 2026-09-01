import { NextResponse } from "next/server";
import { backendStore } from "@/lib/backend-store";

export async function GET() {
  try {
    const offers = backendStore.getOffers();
    return NextResponse.json({
      success: true,
      offers,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch offers" },
      { status: 500 }
    );
  }
}
