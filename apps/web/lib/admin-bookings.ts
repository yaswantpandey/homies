import { addressPin, osmLink } from "./location";
export type BookingRow = {
  id: string;
  userId?: string;
  customerName?: string;
  customerPhone?: string;
  workerId?: string;
  workerName?: string;
  workerPhone?: string;
  serviceName?: string;
  serviceCategory?: string;
  address?: {
    line1?: string;
    line2?: string;
    latitude?: number;
    longitude?: number;
    pincode?: string;
    city?: string;
    name?: string;
    phone?: string;
  };
  scheduledAt?: string;
  notes?: string;
  adminNote?: string;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalAmount: number;
  status: string;
};

export function bookingRow(b: BookingRow) {
  const pin = addressPin(b.address);
  const customer = String(b.customerName || b.address?.name || b.userId || "Unknown");
  const addressParts = [
    b.address?.line1,
    b.address?.line2,
    b.address?.city,
    b.address?.pincode,
  ].filter((p): p is string => typeof p === "string" && p.trim().length > 0);
  return {
    mapUrl: pin ? osmLink(pin) : null,
    id: b.id,
    customer,
    initials: customer.slice(0, 2).toUpperCase(),
    phone: String(b.customerPhone || b.address?.phone || "—"),
    workerId: String(b.workerId || ""),
    worker: String(b.workerName || "Unassigned"),
    workerPhone: String(b.workerPhone || ""),
    service: String(b.serviceName || "—"),
    category: String(b.serviceCategory || ""),
    city: String(b.address?.city || "—"),
    pincode: String(b.address?.pincode || ""),
    latitude: typeof b.address?.latitude === "number" ? b.address.latitude : null,
    longitude: typeof b.address?.longitude === "number" ? b.address.longitude : null,
    fullAddress: addressParts.join(", ") || "—",
    scheduledAt: String(b.scheduledAt || "—"),
    notes: String(b.notes || ""),
    adminNote: String(b.adminNote || ""),
    createdAt: b.createdAt ? String(b.createdAt) : null,
    updatedAt: b.updatedAt ? String(b.updatedAt) : null,
    paymentMethod: String(b.paymentMethod || "CASH"),
    paymentStatus: String(b.paymentStatus || "PAY_ON_COMPLETION"),
    status: String(b.status || "Unknown"),
    amount: Number(b.totalAmount) || 0,
  };
}

export type BookingList = { bookings: BookingRow[] };
