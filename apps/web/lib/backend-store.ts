import { SERVICES as INITIAL_SERVICES, MEMBERSHIP_PLANS, CATEGORIES } from "./constants";
import type { Service } from "./types";

// In-Memory Catalog Store (used when Firestore is not configured)

class BackendStore {
  private services: Service[] = [...INITIAL_SERVICES];

  getCategories() {
    return CATEGORIES;
  }

  getServices(category?: string, search?: string, isMostBooked?: boolean) {
    let result = [...this.services];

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
    return this.services.find((s) => s.id === id) || null;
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

  getOffers() {
    return MEMBERSHIP_PLANS;
  }
}

export const backendStore = new BackendStore();
