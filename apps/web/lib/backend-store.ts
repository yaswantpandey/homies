import { SERVICES as INITIAL_SERVICES, MEMBERSHIP_PLANS, CATEGORIES } from "./constants";
import type { Service, Booking, User } from "./types";

// In-Memory Backend Store (Single Source of Truth for Node.js API server)
// Can be backed by Prisma/PostgreSQL or persistent DB

class BackendStore {
  private services: Service[] = INITIAL_SERVICES;
  private bookings: Booking[] = [
    {
      id: "b1",
      status: "ON_THE_WAY",
      service: INITIAL_SERVICES[9], // AC Service
      address: {
        id: "a1",
        label: "Home",
        line1: "14, Thornhill Road",
        city: "Prayagraj",
        state: "Uttar Pradesh",
        pincode: "211001",
        isDefault: true,
      },
      scheduledAt: "2026-08-26 10:00 AM",
      workerName: "Ramesh Kumar",
      workerPhone: "+91 87654 32109",
      startOtp: "4821",
      endOtp: "9102",
      totalAmount: 499,
      createdAt: "2026-08-25",
    },
    {
      id: "b2",
      status: "PAYMENT_SETTLED",
      service: INITIAL_SERVICES[0], // Fan installation
      address: {
        id: "a1",
        label: "Home",
        line1: "14, Thornhill Road",
        city: "Prayagraj",
        state: "Uttar Pradesh",
        pincode: "211001",
        isDefault: true,
      },
      scheduledAt: "2026-08-20 02:00 PM",
      workerName: "Suresh Singh",
      workerPhone: "+91 76543 21098",
      totalAmount: 199,
      createdAt: "2026-08-19",
    },
  ];

  private currentUser: User = {
    id: "u1",
    name: "Arjun Sharma",
    phone: "+91 98765 43210",
    email: "arjun@example.com",
    membership: "SMART_CARE",
  };

  // ─── Categories & Services ────────────────────────────────────────────────
  getCategories() {
    return CATEGORIES;
  }

  getServices(category?: string, search?: string, isMostBooked?: boolean) {
    const currentServices = INITIAL_SERVICES;
    let result = [...currentServices];

    if (category && category !== "all") {
      result = result.filter((s) => s.category === category);
    }

    if (isMostBooked) {
      result = result.filter((s) => s.isMostBooked);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.subcategory.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }

    return result;
  }

  getServiceById(id: string) {
    return INITIAL_SERVICES.find((s) => s.id === id) || this.services.find((s) => s.id === id) || null;
  }

  updateServicePrice(id: string, newBasePrice: number, newDiscountedPrice?: number) {
    const idx = this.services.findIndex((s) => s.id === id);
    if (idx >= 0) {
      this.services[idx] = {
        ...this.services[idx],
        basePrice: newBasePrice,
        discountedPrice: newDiscountedPrice,
      };
      return this.services[idx];
    }
    return null;
  }

  addService(serviceData: Omit<Service, "id">) {
    const newId = `s${this.services.length + 1}`;
    const newService: Service = { id: newId, ...serviceData };
    this.services.push(newService);
    return newService;
  }

  // ─── Offers & Memberships ─────────────────────────────────────────────────
  getOffers() {
    return MEMBERSHIP_PLANS;
  }

  // ─── Bookings ─────────────────────────────────────────────────────────────
  getBookings() {
    return this.bookings;
  }

  getBookingById(id: string) {
    return this.bookings.find((b) => b.id === id) || null;
  }

  createBooking(bookingData: {
    serviceId: string;
    address: Booking["address"];
    scheduledAt: string;
  }) {
    const service = this.getServiceById(bookingData.serviceId);
    if (!service) throw new Error("Service not found");

    const newBooking: Booking = {
      id: `b${Date.now()}`,
      status: "BOOKING_CONFIRMED",
      service,
      address: bookingData.address,
      scheduledAt: bookingData.scheduledAt,
      workerName: "Assigned Technician",
      workerPhone: "+91 98765 00000",
      startOtp: Math.floor(1000 + Math.random() * 9000).toString(),
      endOtp: Math.floor(1000 + Math.random() * 9000).toString(),
      totalAmount: service.discountedPrice ?? service.basePrice,
      createdAt: new Date().toISOString().split("T")[0],
    };

    this.bookings.unshift(newBooking);
    return newBooking;
  }

  updateBookingStatus(id: string, status: Booking["status"]) {
    const idx = this.bookings.findIndex((b) => b.id === id);
    if (idx >= 0) {
      this.bookings[idx] = { ...this.bookings[idx], status };
      return this.bookings[idx];
    }
    return null;
  }

  // ─── User Profile ─────────────────────────────────────────────────────────
  getCurrentUser() {
    return this.currentUser;
  }

  updateProfile(update: Partial<User>) {
    this.currentUser = { ...this.currentUser, ...update };
    return this.currentUser;
  }
}

export const backendStore = new BackendStore();
