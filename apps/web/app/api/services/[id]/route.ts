import { NextRequest, NextResponse } from "next/server";
import { backendStore } from "@/lib/backend-store";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const service = backendStore.getServiceById(params.id);
    if (!service) {
      return NextResponse.json(
        { success: false, error: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      service,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch service" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { basePrice, discountedPrice } = body;

    const updated = backendStore.updateServicePrice(
      params.id,
      Number(basePrice),
      discountedPrice !== undefined ? Number(discountedPrice) : undefined
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      service: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update service price" },
      { status: 500 }
    );
  }
}
