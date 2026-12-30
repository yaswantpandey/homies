"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Service, User, Address, MembershipTier } from "@/lib/types";
import { MEMBERSHIP_DISCOUNT, CITY_CONFIG } from "@/lib/constants";

// ─── Cart Store ────────────────────────────────────────────────────────────

interface CartStore {
  items: CartItem[];
  savedForLater: Service[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  recentSearches: string[];
  pincode: string;
  locality: string;
  selectedAddress: Address | null;
  sessionAddresses: Address[];
  scheduledDate: string | null;
  scheduledSlot: string | null;

  addItem: (service: Service) => void;
  removeItem: (serviceId: string) => void;
  updateQty: (serviceId: string, delta: number) => void;
  saveForLater: (serviceId: string) => void;
  moveToCart: (serviceId: string) => void;
  removeSaved: (serviceId: string) => void;
  toggleWishlist: (serviceId: string) => void;
  recordView: (serviceId: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  clearCart: () => void;
  setPincode: (pincode: string, locality: string) => void;
  setAddress: (address: Address) => void;
  setSchedule: (date: string, slot: string) => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
  mrpTotal: () => number;
  discountedTotal: (tier: MembershipTier) => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      savedForLater: [],
      wishlistIds: [],
      recentlyViewedIds: [],
      recentSearches: [],
      pincode: CITY_CONFIG.defaultPincode,
      locality: CITY_CONFIG.defaultLocality,
      selectedAddress: null,
      sessionAddresses: [],
      scheduledDate: null,
      scheduledSlot: null,

      addItem: (service) => {
        const existing = get().items.find((i) => i.service.id === service.id);
        const nextSaved = get().savedForLater.filter((s) => s.id !== service.id);
        if (existing) {
          set({
            items: get().items.map((i) => i.service.id === service.id ? { ...i, quantity: i.quantity + 1 } : i),
            savedForLater: nextSaved,
          });
        } else {
          set({
            items: [...get().items, { service, quantity: 1 }],
            savedForLater: nextSaved,
          });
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

      saveForLater: (serviceId) => {
        const target = get().items.find((i) => i.service.id === serviceId);
        if (!target) return;
        const alreadySaved = get().savedForLater.some((s) => s.id === serviceId);
        set({
          items: get().items.filter((i) => i.service.id !== serviceId),
          savedForLater: alreadySaved ? get().savedForLater : [target.service, ...get().savedForLater],
        });
      },

      moveToCart: (serviceId) => {
        const svc = get().savedForLater.find((s) => s.id === serviceId);
        if (!svc) return;
        get().addItem(svc);
      },

      removeSaved: (serviceId) => {
        set({ savedForLater: get().savedForLater.filter((s) => s.id !== serviceId) });
      },

      toggleWishlist: (serviceId) => {
        const current = get().wishlistIds;
        const exists = current.includes(serviceId);
        set({
          wishlistIds: exists ? current.filter((id) => id !== serviceId) : [serviceId, ...current],
        });
      },

      recordView: (serviceId) => {
        const next = [serviceId, ...get().recentlyViewedIds.filter((id) => id !== serviceId)].slice(0, 8);
        set({ recentlyViewedIds: next });
      },

      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        const next = [clean, ...get().recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
        set({ recentSearches: next });
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      clearCart: () => set({ items: [], scheduledDate: null, scheduledSlot: null }),

      setPincode: (pincode, locality) => set({ pincode, locality, selectedAddress: null }),

      setAddress: (address) => set({ selectedAddress: address, pincode: address.pincode, locality: "Prayagraj" }),

      setSchedule: (date, slot) => set({ scheduledDate: date, scheduledSlot: slot }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => {
          const price = i.service.discountedPrice ?? i.service.basePrice;
          return sum + price * i.quantity;
        }, 0),

      mrpTotal: () =>
        get().items.reduce((sum, i) => sum + i.service.basePrice * i.quantity, 0),

      discountedTotal: (tier: MembershipTier) => {
        const sub = get().subtotal();
        const disc = MEMBERSHIP_DISCOUNT[tier] ?? 0;
        return Math.round(sub * (1 - disc));
      },
    }),
    {
      name: "homies-cart",
      // Keep the exact service location in memory only.
      partialize: ({ selectedAddress, sessionAddresses, ...cart }) => cart,
    }
  )
);

// ─── Auth Store ────────────────────────────────────────────────────────────

export type LoginMethod = "email" | "google";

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

      setUser: (user, token, method = "email") =>
        set({ user, token, loginMethod: method }),

      logout: () => {
        useCartStore.setState({ selectedAddress: null, sessionAddresses: [] });
        set({ user: null, token: null, loginMethod: null });
      },

      signOut: async () => {
        useCartStore.setState({ selectedAddress: null, sessionAddresses: [] });
        try {
          const { getSupabaseBrowserClient } = await import("@/lib/supabase");
          await getSupabaseBrowserClient().auth.signOut();
        } catch {
          // Ignore errors if Supabase is not configured yet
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
  isAIDiagnosisOpen: boolean;
  aiInitialMode: "image" | "text";
  searchQuery: string;

  openCart: () => void;
  closeCart: () => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  openPincodeModal: () => void;
  closePincodeModal: () => void;
  openAIDiagnosis: (mode?: "image" | "text") => void;
  closeAIDiagnosis: () => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  isCartOpen: false,
  isMobileMenuOpen: false,
  isPincodeModalOpen: false,
  isAIDiagnosisOpen: false,
  aiInitialMode: "image",
  searchQuery: "",

  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  toggleMobileMenu: () => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  openPincodeModal: () => set({ isPincodeModalOpen: true }),
  closePincodeModal: () => set({ isPincodeModalOpen: false }),
  openAIDiagnosis: (mode = "image") => set({ isAIDiagnosisOpen: true, aiInitialMode: mode }),
  closeAIDiagnosis: () => set({ isAIDiagnosisOpen: false }),
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
