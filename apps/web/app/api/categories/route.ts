import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/constants";

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      categories: CATEGORIES,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
