"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Service, User, Address, MembershipTier } from "@/lib/types";
import { CITY_CONFIG } from "@/lib/constants";
import { getMembershipDiscountPercent, type PricingPlanLike } from "@/lib/pricing-helpers";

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
  couponCode: string | null;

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
  setCouponCode: (code: string | null) => void;
  syncCartPrices: (services: Service[]) => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
  mrpTotal: () => number;
  discountedTotal: (tier: MembershipTier, plans?: ReadonlyArray<PricingPlanLike> | null) => number;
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
      couponCode: null,

      addItem: (service) => {
        if (useAuthStore.getState().user?.isTechnician) return;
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
        if (useAuthStore.getState().user?.isTechnician) return;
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

      clearCart: () => set({ items: [], scheduledDate: null, scheduledSlot: null, couponCode: null }),

      setPincode: (pincode, locality) => set({ pincode, locality, selectedAddress: null }),

      setAddress: (address) => set({ selectedAddress: address, pincode: address.pincode, locality: "Prayagraj" }),

      setSchedule: (date, slot) => set({ scheduledDate: date, scheduledSlot: slot }),

      setCouponCode: (couponCode) =>
        set({ couponCode: couponCode ? couponCode.trim().toUpperCase() : null }),

      syncCartPrices: (services) => {
        if (!Array.isArray(services) || services.length === 0) return;
        const liveById = new Map(services.map((svc) => [svc.id, svc]));
        const curItems = get().items;
        const curSaved = get().savedForLater;

        let changed = false;
        const nextItems: CartItem[] = [];
        for (const item of curItems) {
          const fresh = liveById.get(item.service.id);
          if (!fresh) {
            changed = true;
            continue;
          }
          if (
            fresh.basePrice !== item.service.basePrice ||
            fresh.discountedPrice !== item.service.discountedPrice ||
            fresh.name !== item.service.name ||
            fresh.duration !== item.service.duration ||
            fresh.rating !== item.service.rating ||
            fresh.reviewCount !== item.service.reviewCount ||
            fresh.imageUrl !== item.service.imageUrl
          ) {
            changed = true;
            nextItems.push({ service: fresh, quantity: item.quantity });
          } else {
            nextItems.push(item);
          }
        }

        const nextSaved: Service[] = [];
        for (const svc of curSaved) {
          const fresh = liveById.get(svc.id);
          if (!fresh) {
            changed = true;
            continue;
          }
          if (
            fresh.basePrice !== svc.basePrice ||
            fresh.discountedPrice !== svc.discountedPrice ||
            fresh.name !== svc.name ||
            fresh.rating !== svc.rating ||
            fresh.reviewCount !== svc.reviewCount
          ) {
            changed = true;
            nextSaved.push(fresh);
          } else {
            nextSaved.push(svc);
          }
        }

        if (changed) {
          set({ items: nextItems, savedForLater: nextSaved });
        }
      },

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => {
          const price = i.service.discountedPrice ?? i.service.basePrice;
          return sum + price * i.quantity;
        }, 0),

      mrpTotal: () =>
        get().items.reduce((sum, i) => sum + i.service.basePrice * i.quantity, 0),

      discountedTotal: (tier: MembershipTier, plans?: ReadonlyArray<PricingPlanLike> | null) => {
        const sub = get().subtotal();
        const discPct = getMembershipDiscountPercent(tier, plans);
        return Math.round(sub * (1 - discPct / 100));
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
  signOut: () => Promise<void>; // Sign out of this browser session
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      loginMethod: null,

      setUser: (user, token, method = "email") => {
        if (user.isTechnician) {
          useCartStore.setState({ items: [] });
        }
        set({ user, token, loginMethod: method });
      },

      logout: () => {
        useCartStore.setState({ selectedAddress: null, sessionAddresses: [] });
        set({ user: null, token: null, loginMethod: null });
      },

      signOut: async () => {
        useCartStore.setState({ selectedAddress: null, sessionAddresses: [] });
        try {
          const { getSupabaseBrowserClient } = await import("@/lib/supabase");
          await getSupabaseBrowserClient().auth.signOut({ scope: "local" });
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
