"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Service, User, Address, MembershipTier } from "@/lib/types";
import { MEMBERSHIP_DISCOUNT, CITY_CONFIG } from "@/lib/constants";

// ─── Cart Store ────────────────────────────────────────────────────────────

interface CartStore {
  items: CartItem[];
  pincode: string;
  locality: string;
  selectedAddress: Address | null;
  scheduledDate: string | null;
  scheduledSlot: string | null;

  addItem: (service: Service) => void;
  removeItem: (serviceId: string) => void;
  updateQty: (serviceId: string, delta: number) => void;
  clearCart: () => void;
  setPincode: (pincode: string, locality: string) => void;
  setAddress: (address: Address) => void;
  setSchedule: (date: string, slot: string) => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
  discountedTotal: (tier: MembershipTier) => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      pincode: CITY_CONFIG.defaultPincode,
      locality: CITY_CONFIG.defaultLocality,
      selectedAddress: null,
      scheduledDate: null,
      scheduledSlot: null,

      addItem: (service) => {
        const existing = get().items.find((i) => i.service.id === service.id);
        if (existing) {
          set({ items: get().items.map((i) => i.service.id === service.id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
          set({ items: [...get().items, { service, quantity: 1 }] });
        }
      },

      removeItem: (serviceId) => {
        set({ items: get().items.filter((i) => i.service.id !== serviceId) });
      },

      updateQty: (serviceId, delta) => {
        set({
          items: get()
            .items.map((i) => i.service.id === serviceId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i)
            .filter((i) => i.quantity > 0),
        });
      },

      clearCart: () => set({ items: [], scheduledDate: null, scheduledSlot: null }),

      setPincode: (pincode, locality) => set({ pincode, locality }),

      setAddress: (address) => set({ selectedAddress: address }),

      setSchedule: (date, slot) => set({ scheduledDate: date, scheduledSlot: slot }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => {
          const price = i.service.discountedPrice ?? i.service.basePrice;
          return sum + price * i.quantity;
        }, 0),

      discountedTotal: (tier: MembershipTier) => {
        const sub = get().subtotal();
        const disc = MEMBERSHIP_DISCOUNT[tier] ?? 0;
        return Math.round(sub * (1 - disc));
      },
    }),
    { name: "homies-cart" }
  )
);

// ─── Auth Store ────────────────────────────────────────────────────────────

export type LoginMethod = "phone" | "google";

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  loginMethod: LoginMethod | null;

  setUser: (user: User, token: string, method?: LoginMethod) => void;
  logout: () => void;
  signOut: () => Promise<void>; // Firebase-aware sign out
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      loginMethod: null,

      setUser: (user, token, method = "phone") =>
        set({ user, token, loginMethod: method }),

      logout: () => set({ user: null, token: null, loginMethod: null }),

      signOut: async () => {
        try {
          // Dynamically import to avoid SSR issues with Firebase
          const { auth } = await import("@/lib/firebase");
          const { signOut: firebaseSignOut } = await import("firebase/auth");
          await firebaseSignOut(auth);
        } catch {
          // Ignore errors if Firebase is not configured yet
        }
        set({ user: null, token: null, loginMethod: null });
      },

      setLoading: (v) => set({ isLoading: v }),
    }),
    { name: "homies-auth" }
  )
);

// ─── UI Store (non-persisted) ──────────────────────────────────────────────

interface UIStore {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isPincodeModalOpen: boolean;
  searchQuery: string;

  openCart: () => void;
  closeCart: () => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  openPincodeModal: () => void;
  closePincodeModal: () => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  isCartOpen: false,
  isMobileMenuOpen: false,
  isPincodeModalOpen: false,
  searchQuery: "",

  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  toggleMobileMenu: () => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  openPincodeModal: () => set({ isPincodeModalOpen: true }),
  closePincodeModal: () => set({ isPincodeModalOpen: false }),
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
