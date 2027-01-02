"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import ContrastOutlinedIcon from "@mui/icons-material/ContrastOutlined";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { useFirebaseAuth } from "@/components/auth/AuthProvider";
import { useAuthStore, useCartStore, useUIStore } from "@/lib/store";
import { isServerAuthReady } from "@/lib/server-health";
import { calculateHealthScore } from "@/lib/health-score";
import {
  HEALTH_CARD_UPDATED_EVENT,
  resolveActiveHealthCard,
} from "@/lib/health-card-storage";
import {
  CATEGORIES,
  CITY_CONFIG,
  METRO_CITIES,
} from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { getMembershipDiscountPercent } from "@/lib/pricing-helpers";
import { addressPin, type Pin } from "@/lib/location";
import type {
  Address,
  HealthCardData,
  MembershipTier,
  NotificationPreferences,
} from "@/lib/types";
import { AccountServiceGrid } from "@/components/profile/AccountServiceGrid";
import { BookingOtpPanel } from "@/components/booking/BookingOtpPanel";
import { ServiceMap } from "@/components/booking/ServiceMap";
import { Modal } from "@/components/ui/Modal";
import { useTheme, type ThemePreference } from "@/components/theme/ThemeProvider";

type DashboardTab = "overview" | "orders" | "wishlist" | "addresses" | "preferences";
type SavedShelfTab = "wishlist" | "later" | "recent";
type AddressLabel = Address["label"];

interface BookingSummary {
  id: string;
  status: string;
  serviceName?: string;
  service?: { name?: string };
  scheduledAt?: string;
  createdAt?: string;
  totalAmount?: number;
  startOtp?: string;
  endOtp?: string;
  address?: {
    line1?: string;
    city?: string;
    pincode?: string;
  };
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

const AVATAR_PRESETS = [
  {
    id: "teal",
    label: "Homies Teal",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%230F766E"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="white">H</text></svg>',
  },
  {
    id: "deep",
    label: "Deep Pine",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%23115E59"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="%2399F6E4">★</text></svg>',
  },
  {
    id: "amber",
    label: "Warm Amber",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%23F4B544"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="%23172B3A">🏠</text></svg>',
  },
  {
    id: "emerald",
    label: "Fresh Mint",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%23059669"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="white">✓</text></svg>',
  },
  {
    id: "slate",
    label: "Slate Ink",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%23172B3A"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="%232DD4BF">⚡</text></svg>',
  },
  {
    id: "indigo",
    label: "Night Care",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%230D9488"/><text x="32" y="41" font-size="26" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="white">☺</text></svg>',
  },
];

const ADDRESS_LABELS: AddressLabel[] = ["Home", "Office", "Shop", "Other"];

const BOOKING_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  BOOKING_CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-primary-tint text-primary border-primary/25",
  },
  TECHNICIAN_ASSIGNED: {
    label: "Pro Assigned",
    badgeClass: "bg-primary-tint text-primary border-primary/25",
  },
  ON_THE_WAY: {
    label: "On the Way",
    badgeClass: "bg-accent-amber-light text-ink border-accent/40",
  },
  JOB_STARTED: {
    label: "In Progress",
    badgeClass: "bg-primary/15 text-primary border-primary/35",
  },
  JOB_COMPLETED: {
    label: "Completed",
    badgeClass: "bg-emerald-500/15 text-status-success border-emerald-500/30",
  },
  PAYMENT_SETTLED: {
    label: "Settled",
    badgeClass: "bg-emerald-500/15 text-status-success border-emerald-500/30",
  },
};

function formatPhoneDisplay(phone?: string): string {
  if (!phone) return "Not added";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

function isValidPhoneInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length === 10 || (digits.length === 12 && digits.startsWith("91"));
}

function formatShortDate(iso?: string): string {
  if (!iso) return "Scheduled";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Scheduled";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getMembershipLabel(tier?: MembershipTier): string {
  if (tier === "FAMILY_CARE_PLUS") return "Family Care Plus";
  if (tier === "SMART_CARE") return "Smart Care";
  return "Free Plan";
}

function getInitials(name?: string): string {
  const clean = (name || "H").trim();
  if (!clean) return "H";
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export default function UserProfilePage() {
  const { loading: authLoading } = useFirebaseAuth();
  const { user, token, loginMethod, setUser, signOut } = useAuthStore();
  const { openCart } = useUIStore();
  const {
    items,
    wishlistIds,
    recentlyViewedIds,
    savedForLater,
    toggleWishlist,
    removeSaved,
    sessionAddresses,
    locality,
    pincode,
    setAddress,
  } = useCartStore();
  const { theme, setTheme } = useTheme();
  const { services, membershipPlans } = useLiveCatalog();

  // Dashboard tabs
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [savedTab, setSavedTab] = useState<SavedShelfTab>("wishlist");

  // Profile edit state
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Notification preferences
  const [notifState, setNotifState] = useState<NotificationPreferences>({
    whatsapp: true,
    sms: true,
  });
  const [savingNotifKey, setSavingNotifKey] = useState<keyof NotificationPreferences | null>(null);

  // Live bookings
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Saved AI Home Health Card
  const [healthCard, setHealthCard] = useState<HealthCardData | null>(null);
  useEffect(() => {
    const syncCard = () => setHealthCard(resolveActiveHealthCard(user?.healthCard));
    syncCard();
    window.addEventListener(HEALTH_CARD_UPDATED_EVENT, syncCard);
    window.addEventListener("storage", syncCard);
    return () => {
      window.removeEventListener(HEALTH_CARD_UPDATED_EVENT, syncCard);
      window.removeEventListener("storage", syncCard);
    };
  }, [user?.healthCard]);

  const healthBreakdown = useMemo(
    () => (healthCard ? calculateHealthScore(healthCard) : null),
    [healthCard]
  );
  const healthScore = healthCard?.safetyScore ?? healthBreakdown?.total ?? null;
  const healthGrade = healthBreakdown?.grade ?? null;

  // Address modal state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState<AddressLabel>("Home");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrPincode, setAddrPincode] = useState(CITY_CONFIG.defaultPincode);
  const [addrPin, setAddrPin] = useState<Pin | null>(null);
  const [addrDefault, setAddrDefault] = useState(true);
  const [addrError, setAddrError] = useState("");

  // Membership modal & feedback toast
  const [isMembershipModalOpen, setIsMembershipModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (type: ToastState["type"], message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Sync local form fields whenever store user updates
  useEffect(() => {
    if (!user) return;
    setNameInput(user.name || "");
    setPhoneInput(user.phone || "");
    setEmailInput(user.email || "");
    setSelectedAvatar(user.photoURL || user.avatarUrl || "");
    setNotifState(user.notifications ?? { whatsapp: true, sms: true });
    setAvatarError(false);
  }, [user]);

  // Hydrate server profile and bookings when authenticated
  useEffect(() => {
    const authToken = token;
    if (!user?.id || !authToken) return;
    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${authToken}` };

    async function hydrate(activeToken: string) {
      setBookingsLoading(true);
      try {
        const ready = await isServerAuthReady(controller.signal);
        if (!ready || controller.signal.aborted) return;

        const [profileRes, bookingsRes] = await Promise.all([
          fetch("/api/profile", {
            headers,
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
          fetch("/api/bookings", {
            headers,
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
        ]);

        if (controller.signal.aborted) return;

        if (profileRes?.ok) {
          const data = await profileRes.json();
          const serverProfile = data?.profile;
          if (serverProfile) {
            const currentStore = useAuthStore.getState();
            const currentUser = currentStore.user;
            if (currentUser) {
              currentStore.setUser(
                {
                  ...currentUser,
                  name: serverProfile.name || currentUser.name,
                  phone: serverProfile.phone ?? currentUser.phone,
                  email: serverProfile.email || currentUser.email,
                  photoURL: serverProfile.photoURL || currentUser.photoURL,
                  membership: serverProfile.membership || currentUser.membership,
                  notifications: serverProfile.notifications ?? currentUser.notifications,
                },
                activeToken,
                currentStore.loginMethod ?? "email"
              );
            }
          }
        }

        if (bookingsRes?.ok) {
          const bData = await bookingsRes.json();
          if (Array.isArray(bData?.bookings)) {
            setBookings(bData.bookings);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setBookingsLoading(false);
        }
      }
    }

    hydrate(authToken);
    return () => controller.abort();
  }, [user?.id, token]);

  // Derived service collections
  const wishlistServices = useMemo(
    () =>
      wishlistIds
        .map((id) => services.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [wishlistIds, services]
  );

  const recentServices = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => services.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [recentlyViewedIds, services]
  );

  const cartItemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const areaLabel =
    locality && locality !== CITY_CONFIG.city ? locality : CITY_CONFIG.defaultLocality;

  // Handlers
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) return;

    const cleanName = nameInput.trim();
    if (cleanName.length < 2) {
      showToast("error", "Please enter your full name (at least 2 characters).");
      return;
    }
    if (!isValidPhoneInput(phoneInput)) {
      showToast("error", "Enter a valid 10-digit Indian mobile number (or leave blank).");
      return;
    }

    setSavingProfile(true);
    try {
      const payload = {
        name: cleanName,
        phone: phoneInput.trim(),
        email: emailInput.trim() || user.email || "",
        photoURL: selectedAvatar.trim(),
        notifications: notifState,
      };
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast("error", data?.error || "Unable to save profile right now.");
        return;
      }

      setUser(
        {
          ...user,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          photoURL: payload.photoURL,
          notifications: payload.notifications,
        },
        token,
        loginMethod ?? "email"
      );
      setIsEditing(false);
      showToast("success", "Profile details saved.");
    } catch {
      showToast("error", "Network error while updating your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleNotification = async (channel: keyof NotificationPreferences) => {
    if (!user || !token || savingNotifKey) return;
    const prev = { ...notifState };
    const next: NotificationPreferences = {
      ...prev,
      [channel]: !prev[channel],
    };

    setNotifState(next);
    setSavingNotifKey(channel);

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ notifications: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotifState(prev);
        showToast("error", data?.error || "Could not update notification preferences.");
        return;
      }
      setUser({ ...user, notifications: next }, token, loginMethod ?? "email");
      showToast(
        "success",
        `${channel === "whatsapp" ? "WhatsApp" : "SMS"} alerts ${next[channel] ? "enabled" : "muted"}.`
      );
    } catch {
      setNotifState(prev);
      showToast("error", "Network error saving notification preference.");
    } finally {
      setSavingNotifKey(null);
    }
  };

  const openAddAddressModal = () => {
    setEditingAddressId(null);
    setAddrLabel("Home");
    setAddrLine1("");
    setAddrLine2("");
    setAddrPincode(pincode || CITY_CONFIG.defaultPincode);
    setAddrPin(null);
    setAddrDefault(sessionAddresses.length === 0);
    setAddrError("");
    setIsAddressModalOpen(true);
  };

  const openEditAddressModal = (addr: Address) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrLine1(addr.line1);
    setAddrLine2(addr.line2 || "");
    setAddrPincode(addr.pincode || CITY_CONFIG.defaultPincode);
    setAddrPin(addressPin(addr));
    setAddrDefault(addr.isDefault);
    setAddrError("");
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLine1 = addrLine1.trim();
    if (!cleanLine1) {
      setAddrError("Please enter house / flat number and street or landmark.");
      return;
    }
    const cleanPinCode = addrPincode.trim();
    if (!/^\d{6}$/.test(cleanPinCode)) {
      setAddrError("Select or enter a valid 6-digit Prayagraj PIN code.");
      return;
    }
    if (!addrPin) {
      setAddrError("Drop your exact house pin on the Prayagraj map so technicians can navigate.");
      return;
    }

    const effectivePincode = addrPin.pincode || cleanPinCode;
    const savedAddress: Address = {
      id: editingAddressId ?? `addr_${Date.now()}`,
      label: addrLabel,
      line1: cleanLine1,
      line2: addrLine2.trim() || undefined,
      city: CITY_CONFIG.city,
      state: CITY_CONFIG.state,
      pincode: effectivePincode,
      latitude: addrPin.latitude,
      longitude: addrPin.longitude,
      isDefault: addrDefault,
    };

    const existingList = sessionAddresses.filter((a) => a.id !== savedAddress.id);
    const updatedList = savedAddress.isDefault
      ? [savedAddress, ...existingList.map((a) => ({ ...a, isDefault: false }))]
      : [...existingList, savedAddress];

    useCartStore.setState({ sessionAddresses: updatedList });
    if (savedAddress.isDefault || updatedList.length === 1) {
      setAddress(savedAddress);
    }

    setIsAddressModalOpen(false);
    showToast(
      "success",
      editingAddressId ? "Service address updated." : "New service address added."
    );
  };

  const handleDeleteAddress = (addressId: string) => {
    const remaining = sessionAddresses.filter((a) => a.id !== addressId);
    const wasSelected = useCartStore.getState().selectedAddress?.id === addressId;
    useCartStore.setState({
      sessionAddresses: remaining,
      ...(wasSelected ? { selectedAddress: remaining[0] ?? null } : {}),
    });
    showToast("success", "Service address removed.");
  };

  const handleSelectDefaultAddress = (addr: Address) => {
    const updated = sessionAddresses.map((a) => ({
      ...a,
      isDefault: a.id === addr.id,
    }));
    useCartStore.setState({ sessionAddresses: updated });
    setAddress({ ...addr, isDefault: true });
    showToast("success", `${addr.label} set as active service location.`);
  };

  // Loading Skeleton
  if (authLoading && !user) {
    return (
      <div className="min-h-screen bg-canvas text-ink pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
          <div className="h-36 rounded-3xl bg-surface border border-line animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-surface border border-line animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-surface border border-line animate-pulse" />
        </div>
      </div>
    );
  }

  // ─── Guest Account Experience ────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="min-h-screen bg-canvas text-ink pb-28 md:pb-16 overflow-x-hidden">
        {/* Top Context Strip */}
        <div className="bg-surface border-b border-line">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-ink truncate">
                Your Account
              </h1>
              <p className="text-xs text-ink-secondary truncate">
                {areaLabel}, {CITY_CONFIG.city} ·{" "}
                {pincode || CITY_CONFIG.defaultPincode}
              </p>
            </div>
            <ThemeQuickToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Guest Hero Card */}
          <div className="rounded-3xl border border-line bg-gradient-to-br from-[#F0F5F3] via-[#E5F1ED] to-[#D4EAE3] dark:from-[#16232B] dark:via-[#19262E] dark:to-[#134E4A] p-6 sm:p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-xl min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/90 border border-line text-xs font-semibold text-primary">
                <VerifiedUserOutlinedIcon style={{ fontSize: 14 }} />
                Homies Home Care Hub
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight leading-tight">
                Manage bookings, OTPs &amp; home care in one place
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Sign in with Google or Gmail to track assigned technicians, view arrival &amp;
                completion OTPs, save GPS addresses, and manage Home Health Card alerts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <Link
                href="/auth?next=/profile"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs transition-colors"
              >
                <span>Sign In / Create Account</span>
                <ArrowForwardIcon style={{ fontSize: 16 }} />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-surface/90 border border-line hover:border-primary/40 text-ink font-semibold text-sm transition-colors"
              >
                Browse Services
              </Link>
            </div>
          </div>

          {/* 4 Quick Action Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/health-card"
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <HealthAndSafetyOutlinedIcon style={{ fontSize: 20 }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">AI Home Health Card</p>
                <p className="text-xs text-ink-secondary mt-0.5 leading-snug">
                  {healthScore !== null && healthGrade
                    ? `Active Score: ${healthScore}/100 (Grade ${healthGrade})`
                    : "Run 2-min AI wiring, plumbing & appliance check"}
                </p>
              </div>
            </Link>

            <Link
              href="/contact"
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <SupportAgentOutlinedIcon style={{ fontSize: 20 }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">Help &amp; Support</p>
                <p className="text-xs text-ink-secondary mt-0.5 leading-snug">
                  +91 91980 65478 · rayaraservices@gmail.com
                </p>
              </div>
            </Link>

            <Link
              href="/about"
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <VerifiedUserOutlinedIcon style={{ fontSize: 20 }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">About Homies</p>
                <p className="text-xs text-ink-secondary mt-0.5 leading-snug">
                  Platform policies, terms &amp; Prayagraj zones
                </p>
              </div>
            </Link>

            <Link
              href="/worker/register"
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <EngineeringOutlinedIcon style={{ fontSize: 20 }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">Join as Technician</p>
                <p className="text-xs text-ink-secondary mt-0.5 leading-snug">
                  Partner with Homies across Prayagraj zones
                </p>
              </div>
            </Link>
          </div>

          {/* Saved Wishlist & Recently Viewed */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <BookmarkBorderOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  <h3 className="font-display text-base font-bold text-ink truncate">
                    Saved Wishlist ({wishlistServices.length})
                  </h3>
                </div>
                <Link
                  href="/services"
                  className="text-xs font-semibold text-primary hover:underline shrink-0"
                >
                  Explore →
                </Link>
              </div>
              <AccountServiceGrid
                services={wishlistServices}
                columns={1}
                emptyMessage="Tap the heart icon on any service card to save it here for quick booking."
                onRemove={toggleWishlist}
                removeLabel="Remove from wishlist"
              />
            </section>

            <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShoppingBagOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  <h3 className="font-display text-base font-bold text-ink truncate">
                    Recently Viewed ({recentServices.length})
                  </h3>
                </div>
                <Link
                  href="/membership"
                  className="text-xs font-semibold text-primary hover:underline shrink-0"
                >
                  Homies Plus →
                </Link>
              </div>
              <AccountServiceGrid
                services={recentServices}
                columns={1}
                emptyMessage="Services you open and inspect will appear here for easy comparison."
              />
            </section>
          </div>

          {/* Quality Assurance Card */}
          <AssuranceBanner />
        </div>
      </div>
    );
  }

  // ─── Signed-In Customer Dashboard ──────────────────────────────────────────
  const avatarSrc = !avatarError ? (user.photoURL || user.avatarUrl || "") : "";
  const membershipLabel = getMembershipLabel(user.membership);
  const membershipDiscountPct = getMembershipDiscountPercent(
    user.membership,
    membershipPlans
  );

  const tabs: { id: DashboardTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "orders", label: `Orders (${bookings.length})` },
    { id: "wishlist", label: `Saved (${wishlistServices.length})` },
    { id: "addresses", label: `Addresses (${sessionAddresses.length})` },
    { id: "preferences", label: "Preferences" },
  ];

  const showOrders = activeTab === "overview" || activeTab === "orders";
  const showSaved = activeTab === "overview" || activeTab === "wishlist";
  const showAddresses = activeTab === "overview" || activeTab === "addresses";
  const showPreferences = activeTab === "overview" || activeTab === "preferences";

  const savedShelfServices =
    savedTab === "wishlist"
      ? wishlistServices
      : savedTab === "later"
        ? savedForLater
        : recentServices;

  return (
    <div className="min-h-screen bg-canvas text-ink pb-28 md:pb-16 overflow-x-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={clsx(
            "fixed top-16 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-2xl border px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs font-semibold animate-fade-in",
            toast.type === "success"
              ? "bg-surface border-primary/40 text-ink"
              : "bg-accent-red-light border-accent-red/40 text-accent-red"
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.type === "success" ? (
              <CheckCircleOutlineIcon className="text-primary shrink-0" style={{ fontSize: 18 }} />
            ) : (
              <WarningAmberOutlinedIcon className="text-accent-red shrink-0" style={{ fontSize: 18 }} />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-ink-secondary hover:text-ink shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Section Navigation Bar (non-sticky so header never collides) */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={clsx(
                    "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0",
                    active
                      ? "bg-primary-cta text-white shadow-xs"
                      : "bg-elevated text-ink-secondary hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="hidden sm:block shrink-0">
            <ThemeQuickToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Account Hero Card */}
        <section className="rounded-3xl border border-line bg-gradient-to-br from-[#F0F5F3] via-[#E5F1ED] to-[#D4EAE3] dark:from-[#16232B] dark:via-[#19262E] dark:to-[#134E4A] p-5 sm:p-7 shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-primary/30 bg-surface overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                {avatarSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={avatarSrc}
                    alt={user.name || "Homies customer avatar"}
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-xl sm:text-2xl font-extrabold text-primary">
                    {getInitials(user.name)}
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink truncate">
                    {user.name || "Homies Customer"}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface/90 border border-line text-[11px] font-semibold text-primary">
                    <WorkspacePremiumOutlinedIcon style={{ fontSize: 13 }} />
                    {membershipLabel}
                    {membershipDiscountPct > 0 ? ` · ${membershipDiscountPct}% Off` : ""}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                  {user.email && <span className="truncate">{user.email}</span>}
                  {user.phone && <span>{formatPhoneDisplay(user.phone)}</span>}
                  <span className="inline-flex items-center gap-1">
                    <LocationOnOutlinedIcon className="text-primary" style={{ fontSize: 14 }} />
                    {areaLabel}, {CITY_CONFIG.city} ·{" "}
                    {pincode || CITY_CONFIG.defaultPincode}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsEditing((prev) => !prev);
                  setActiveTab("overview");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors shadow-xs"
              >
                <EditOutlinedIcon style={{ fontSize: 15 }} />
                <span>{isEditing ? "Close Editor" : "Edit Profile"}</span>
              </button>
              <Link
                href="/orders"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface/90 border border-line hover:border-primary/40 text-ink text-xs font-semibold transition-colors"
              >
                <ReceiptLongOutlinedIcon style={{ fontSize: 15 }} />
                <span>Orders</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface/90 border border-line hover:border-primary/40 text-ink text-xs font-semibold transition-colors"
              >
                <SupportAgentOutlinedIcon style={{ fontSize: 15 }} />
                <span>Help</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface/90 border border-line hover:border-accent-red/50 text-ink-secondary hover:text-accent-red text-xs font-semibold transition-colors"
              >
                <LogoutOutlinedIcon style={{ fontSize: 15 }} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </section>

        {/* Technician Partner Mode Banner */}
        {user.isTechnician && (
          <section className="rounded-2xl border border-primary/35 bg-primary-tint/55 p-4 sm:p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary-cta text-white flex items-center justify-center shrink-0">
                <EngineeringOutlinedIcon style={{ fontSize: 20 }} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-ink">
                    Technician Partner Account
                  </h2>
                  {user.workerPartnerRef && (
                    <span className="font-mono text-[11px] font-bold bg-surface border border-line px-2 py-0.5 rounded text-ink">
                      {user.workerPartnerRef}
                    </span>
                  )}
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface border border-line text-primary">
                    KYC {user.workerKycStatus || "PENDING"}
                  </span>
                </div>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                  Technicians accept and complete jobs in the Partner Portal. Service booking is
                  disabled on technician accounts — only customer accounts can place bookings.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/worker"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold shadow-xs transition-colors"
              >
                <span>Open Job Portal</span>
                <ArrowForwardIcon style={{ fontSize: 15 }} />
              </Link>
              <Link
                href="/worker/register"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-surface border border-line hover:border-primary/40 text-ink text-xs font-semibold transition-colors"
              >
                <span>Edit KYC &amp; Areas</span>
              </Link>
            </div>
          </section>
        )}

        {/* 4 Overview Stat Tiles */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-left flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-secondary">Bookings</p>
              <p className="font-display text-2xl font-extrabold text-ink mt-0.5">
                {bookings.length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <ReceiptLongOutlinedIcon style={{ fontSize: 20 }} />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("wishlist")}
            className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-left flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-secondary">Wishlist</p>
              <p className="font-display text-2xl font-extrabold text-ink mt-0.5">
                {wishlistServices.length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <BookmarkBorderOutlinedIcon style={{ fontSize: 20 }} />
            </div>
          </button>

          {user.isTechnician ? (
            <Link
              href="/worker"
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-left flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-secondary">Job Portal</p>
                <p className="font-display text-lg font-extrabold text-primary mt-1 truncate">
                  {user.workerKycStatus || "Active"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <EngineeringOutlinedIcon style={{ fontSize: 20 }} />
              </div>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openCart()}
              className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-left flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-secondary">Service Cart</p>
                <p className="font-display text-2xl font-extrabold text-ink mt-0.5">
                  {cartItemCount}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <ShoppingBagOutlinedIcon style={{ fontSize: 20 }} />
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("addresses")}
            className="bg-surface border border-line rounded-2xl p-4 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-left flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-secondary">Addresses</p>
              <p className="font-display text-2xl font-extrabold text-ink mt-0.5">
                {sessionAddresses.length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <LocationOnOutlinedIcon style={{ fontSize: 20 }} />
            </div>
          </button>
        </section>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Rail */}
          <div className="lg:col-span-4 space-y-5">
            {/* Account Details Card (with inline editor) */}
            <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-ink">Account Details</h2>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Edit
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-ink-secondary mb-2">
                      Choose Avatar Badge
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {AVATAR_PRESETS.map((preset) => {
                        const selected = selectedAvatar === preset.url;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setSelectedAvatar(preset.url);
                              setAvatarError(false);
                            }}
                            title={preset.label}
                            className={clsx(
                              "w-10 h-10 rounded-full overflow-hidden border-2 transition-transform",
                              selected
                                ? "border-primary scale-105 ring-2 ring-primary/25"
                                : "border-line hover:border-primary/50"
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      maxLength={100}
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Mobile Number (for Technician Calls &amp; OTP)
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      maxLength={16}
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-email"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Email Address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      maxLength={160}
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-primary-cta hover:bg-primary-deep disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                    >
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setNameInput(user.name || "");
                        setPhoneInput(user.phone || "");
                        setEmailInput(user.email || "");
                        setSelectedAvatar(user.photoURL || user.avatarUrl || "");
                      }}
                      className="py-2.5 px-4 rounded-xl bg-elevated border border-line text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-3 py-1.5 border-b border-line/70">
                    <dt className="text-ink-secondary">Full Name</dt>
                    <dd className="font-semibold text-ink text-right truncate">
                      {user.name || "Not added"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-1.5 border-b border-line/70">
                    <dt className="text-ink-secondary">Mobile</dt>
                    <dd className="font-semibold text-ink text-right">
                      {formatPhoneDisplay(user.phone)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-1.5 border-b border-line/70">
                    <dt className="text-ink-secondary">Email</dt>
                    <dd className="font-semibold text-ink text-right truncate max-w-[200px]">
                      {user.email || "Not linked"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <dt className="text-ink-secondary">Sign-In Method</dt>
                    <dd className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-elevated border border-line font-semibold text-ink capitalize">
                      {loginMethod === "google" ? "Google Account" : "Email & Password"}
                    </dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Homies Membership Card */}
            <section className="rounded-2xl border border-primary/30 bg-primary-tint/55 p-5 shadow-card space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                    <WorkspacePremiumOutlinedIcon style={{ fontSize: 14 }} />
                    Homies Plus
                  </span>
                  <h2 className="font-display text-base font-bold text-ink mt-1">
                    {membershipLabel}
                  </h2>
                </div>
                {membershipDiscountPct > 0 ? (
                  <span className="px-2.5 py-1 rounded-full bg-primary-cta text-white text-[11px] font-bold">
                    {membershipDiscountPct}% Off Active
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-semibold text-ink-secondary">
                    Upgrade
                  </span>
                )}
              </div>

              <p className="text-xs text-ink-secondary leading-relaxed">
                Save 10%–20% on every electrical, plumbing, AC &amp; cleaning visit plus priority
                rework warranty across Prayagraj.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsMembershipModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors"
                >
                  Compare Plans
                </button>
                <Link
                  href="/membership"
                  className="px-3.5 py-2 rounded-xl bg-surface border border-line hover:border-primary/40 text-xs font-semibold text-ink transition-colors"
                >
                  Plan Details →
                </Link>
              </div>
            </section>

            {/* Quick Access & Support */}
            <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-2.5">
              <h2 className="font-display text-base font-bold text-ink mb-2">
                Quick Access &amp; Help
              </h2>

              <Link
                href="/orders"
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-elevated transition-colors text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <ReceiptLongOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  My Bookings &amp; Invoices
                </span>
                <ArrowForwardIcon className="text-ink-secondary" style={{ fontSize: 15 }} />
              </Link>

              <Link
                href="/health-card"
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-elevated transition-colors text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <HealthAndSafetyOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  <span>
                    AI Home Health Card
                    {healthScore !== null && healthGrade
                      ? ` · ${healthScore}/100 (${healthGrade})`
                      : ""}
                  </span>
                </span>
                <ArrowForwardIcon className="text-ink-secondary" style={{ fontSize: 15 }} />
              </Link>

              <Link
                href="/contact"
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-primary-tint/50 border border-primary/25 hover:bg-primary-tint transition-colors text-xs font-bold text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <SupportAgentOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  <span>Help &amp; Support Center</span>
                </span>
                <ArrowForwardIcon className="text-primary" style={{ fontSize: 15 }} />
              </Link>

              <Link
                href="/about"
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-elevated transition-colors text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <VerifiedUserOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  About Homies &amp; Policies
                </span>
                <ArrowForwardIcon className="text-ink-secondary" style={{ fontSize: 15 }} />
              </Link>

              <Link
                href={user.isTechnician ? "/worker" : "/worker/register"}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-elevated transition-colors text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <EngineeringOutlinedIcon className="text-primary" style={{ fontSize: 18 }} />
                  {user.isTechnician ? "Open Technician Job Portal" : "Join as Technician Partner"}
                </span>
                <ArrowForwardIcon className="text-ink-secondary" style={{ fontSize: 15 }} />
              </Link>

              <div className="pt-2 mt-2 border-t border-line space-y-2 text-xs text-ink-secondary">
                <a
                  href="tel:+919198065478"
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <PhoneOutlinedIcon className="text-primary" style={{ fontSize: 16 }} />
                  <span>+91 91980 65478</span>
                </a>
                <a
                  href="mailto:rayaraservices@gmail.com"
                  className="flex items-center gap-2 hover:text-primary transition-colors truncate"
                >
                  <EmailOutlinedIcon className="text-primary" style={{ fontSize: 16 }} />
                  <span className="truncate">rayaraservices@gmail.com</span>
                </a>
              </div>
            </section>
          </div>

          {/* Right Rail */}
          <div className="lg:col-span-8 space-y-5">
            {/* Recent Bookings */}
            {showOrders && (
              <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      Recent Bookings
                    </h2>
                    <p className="text-xs text-ink-secondary">
                      Live status updates and technician OTP verification
                    </p>
                  </div>
                  <Link
                    href="/orders"
                    className="text-xs font-semibold text-primary hover:underline shrink-0"
                  >
                    View All →
                  </Link>
                </div>

                {bookingsLoading ? (
                  <div className="space-y-2.5">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-20 rounded-xl bg-elevated animate-pulse"
                      />
                    ))}
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-line bg-elevated/55 p-5 space-y-3">
                    <p className="text-xs text-ink-secondary">
                      No service bookings placed yet. Pick a category below to schedule a verified
                      Prayagraj technician.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.slice(0, 5).map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/services/${cat.id}`}
                          className="px-3 py-1.5 rounded-full bg-surface border border-line hover:border-primary/40 text-xs font-semibold text-ink transition-colors"
                        >
                          {cat.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookings.slice(0, 4).map((b) => {
                      const title = b.serviceName || b.service?.name || "Home Service Booking";
                      const meta = BOOKING_STATUS_META[b.status] ?? {
                        label: b.status.replace(/_/g, " "),
                        badgeClass: "bg-elevated text-ink-secondary border-line",
                      };

                      return (
                        <div
                          key={b.id}
                          className="rounded-2xl border border-line bg-elevated/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-bold text-ink truncate">{title}</h3>
                              <span
                                className={clsx(
                                  "px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide",
                                  meta.badgeClass
                                )}
                              >
                                {meta.label}
                              </span>
                            </div>
                            <p className="text-xs text-ink-secondary">
                              {formatShortDate(b.scheduledAt || b.createdAt)}
                              {b.address?.pincode ? ` · ${b.address.pincode}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <BookingOtpPanel
                              compact
                              status={b.status}
                              startOtp={b.startOtp}
                              endOtp={b.endOtp}
                            />
                            {typeof b.totalAmount === "number" && (
                              <span className="text-sm font-extrabold text-ink">
                                ₹{b.totalAmount.toLocaleString("en-IN")}
                              </span>
                            )}
                            <Link
                              href="/orders"
                              className="px-3 py-1.5 rounded-xl bg-surface border border-line hover:border-primary/40 text-xs font-semibold text-ink transition-colors"
                            >
                              Track
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Saved Services Shelf (Wishlist / Saved for Later / Recently Viewed) */}
            {showSaved && (
              <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-base font-bold text-ink">
                    Saved Services
                  </h2>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: "wishlist", label: `Wishlist (${wishlistServices.length})` },
                        { id: "later", label: `Saved Later (${savedForLater.length})` },
                        { id: "recent", label: `Recent (${recentServices.length})` },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSavedTab(st.id)}
                        className={clsx(
                          "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors",
                          savedTab === st.id
                            ? "bg-primary-tint text-primary border border-primary/30"
                            : "bg-elevated text-ink-secondary hover:text-ink border border-transparent"
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <AccountServiceGrid
                  services={savedShelfServices}
                  emptyMessage={
                    savedTab === "wishlist"
                      ? "Your wishlist is empty. Tap the heart icon on any service to save it here."
                      : savedTab === "later"
                        ? "No services moved to Saved for Later yet."
                        : "Services you inspect will appear here for quick one-tap booking."
                  }
                  onRemove={
                    savedTab === "wishlist"
                      ? toggleWishlist
                      : savedTab === "later"
                        ? removeSaved
                        : undefined
                  }
                  removeLabel={
                    savedTab === "wishlist" ? "Remove from wishlist" : "Remove saved item"
                  }
                />
              </section>
            )}

            {/* Saved Service Addresses */}
            {showAddresses && (
              <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      Saved Service Addresses
                    </h2>
                    <p className="text-xs text-ink-secondary">
                      Prayagraj service locations pinned for technician dispatch
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddAddressModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    <AddLocationAltOutlinedIcon style={{ fontSize: 16 }} />
                    <span>Add Address</span>
                  </button>
                </div>

                {sessionAddresses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-line bg-elevated/55 p-6 text-center space-y-3">
                    <p className="text-xs text-ink-secondary">
                      No addresses saved in this session yet. Pin your Prayagraj home or office for
                      faster checkout.
                    </p>
                    <button
                      type="button"
                      onClick={openAddAddressModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-line hover:border-primary/40 text-xs font-semibold text-primary transition-colors"
                    >
                      <GpsFixedIcon style={{ fontSize: 15 }} />
                      <span>Pin Prayagraj Address</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {sessionAddresses.map((addr) => {
                      const hasGps = Boolean(addressPin(addr));
                      return (
                        <div
                          key={addr.id}
                          className={clsx(
                            "rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors",
                            addr.isDefault
                              ? "border-primary/45 bg-primary-tint/35"
                              : "border-line bg-elevated/40"
                          )}
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-surface border border-line text-[11px] font-bold text-ink">
                                  {addr.label}
                                </span>
                                {addr.isDefault && (
                                  <span className="text-[11px] font-bold text-primary">
                                    Active Default
                                  </span>
                                )}
                              </div>
                              {hasGps && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                                  <GpsFixedIcon style={{ fontSize: 12 }} />
                                  GPS Pin
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-semibold text-ink break-words">
                              {addr.line1}
                            </p>
                            {addr.line2 && (
                              <p className="text-xs text-ink-secondary break-words">
                                {addr.line2}
                              </p>
                            )}
                            <p className="text-[11px] text-ink-secondary">
                              {addr.city}, {addr.state} · {addr.pincode}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-line/70">
                            {!addr.isDefault ? (
                              <button
                                type="button"
                                onClick={() => handleSelectDefaultAddress(addr)}
                                className="text-xs font-semibold text-primary hover:underline"
                              >
                                Set Default
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-ink-secondary">
                                Selected for booking
                              </span>
                            )}

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditAddressModal(addr)}
                                aria-label={`Edit ${addr.label} address`}
                                className="px-2.5 py-1 rounded-lg hover:bg-surface text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAddress(addr.id)}
                                aria-label={`Delete ${addr.label} address`}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-secondary hover:text-accent-red hover:bg-accent-red-light transition-colors"
                              >
                                <DeleteOutlineIcon style={{ fontSize: 16 }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Preferences & Appearance */}
            {showPreferences && (
              <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line/70">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      Appearance &amp; Notifications
                    </h2>
                    <p className="text-xs text-ink-secondary">
                      Choose your display theme and live booking alert channels
                    </p>
                  </div>
                  <ThemeQuickToggle theme={theme} setTheme={setTheme} />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 rounded-xl bg-elevated/55 border border-line px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                        <NotificationsNoneOutlinedIcon
                          className="text-primary"
                          style={{ fontSize: 16 }}
                        />
                        WhatsApp Booking &amp; OTP Updates
                      </p>
                      <p className="text-[11px] text-ink-secondary mt-0.5">
                        Technician assignment, live arrival notice, and completion invoice
                      </p>
                    </div>
                    <SwitchToggle
                      checked={notifState.whatsapp}
                      disabled={savingNotifKey === "whatsapp"}
                      label="Toggle WhatsApp notifications"
                      onChange={() => handleToggleNotification("whatsapp")}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-xl bg-elevated/55 border border-line px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                        <NotificationsNoneOutlinedIcon
                          className="text-primary"
                          style={{ fontSize: 16 }}
                        />
                        SMS Service &amp; Safety Alerts
                      </p>
                      <p className="text-[11px] text-ink-secondary mt-0.5">
                        Instant 4-digit start/end OTP codes via SMS
                      </p>
                    </div>
                    <SwitchToggle
                      checked={notifState.sms}
                      disabled={savingNotifKey === "sms"}
                      label="Toggle SMS notifications"
                      onChange={() => handleToggleNotification("sms")}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* 30-Day Quality Assurance */}
            <AssuranceBanner />
          </div>
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      <Modal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        title={editingAddressId ? "Edit Service Address" : "Pin New Service Address"}
        size="lg"
      >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          {addrError && (
            <div className="rounded-xl bg-accent-red-light border border-accent-red/30 px-3.5 py-2.5 text-xs font-semibold text-accent-red">
              {addrError}
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-ink-secondary mb-2">Address Label</p>
            <div className="flex items-center gap-2 flex-wrap">
              {ADDRESS_LABELS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setAddrLabel(lbl)}
                  className={clsx(
                    "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                    addrLabel === lbl
                      ? "bg-primary-cta text-white border-primary-cta"
                      : "bg-elevated text-ink-secondary border-line hover:text-ink"
                  )}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-ink-secondary">
                House / Flat / Landmark *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                placeholder="e.g. 42B Tashkent Marg, Civil Lines"
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-ink-secondary">
                Colony / Floor (Optional)
              </label>
              <input
                type="text"
                maxLength={200}
                value={addrLine2}
                onChange={(e) => setAddrLine2(e.target.value)}
                placeholder="Near Subhash Chowk"
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-ink-secondary">
                Prayagraj Zone / PIN Code *
              </label>
              <select
                value={addrPincode}
                onChange={(e) => setAddrPincode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
              >
                {METRO_CITIES.map((zone) => (
                  <option key={`${zone.city}-${zone.pincode}`} value={zone.pincode}>
                    {zone.city} ({zone.pincode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary">
              Pin Exact Doorstep Location (Required)
            </p>
            <ServiceMap
              key={`${editingAddressId || "new"}:${addrPincode}`}
              initial={addrPin}
              area={addrPincode}
              onChange={(pin) => {
                setAddrPin(pin);
                if (pin?.pincode) setAddrPincode(pin.pincode);
              }}
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs font-semibold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={addrDefault}
              onChange={(e) => setAddrDefault(e.target.checked)}
              className="w-4 h-4 accent-[#0F766E] rounded"
            />
            <span>Make this my active default service address</span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-elevated border border-line text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors"
            >
              {editingAddressId ? "Update Address" : "Save Address"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Membership Plan Comparison Modal */}
      <Modal
        isOpen={isMembershipModalOpen}
        onClose={() => setIsMembershipModalOpen(false)}
        title="Compare Homies Membership Plans"
        size="xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {membershipPlans.map((plan) => {
              const isCurrent = user.membership === plan.id;
              const discountPct = getMembershipDiscountPercent(plan.id, membershipPlans);
              return (
                <div
                  key={plan.id}
                  className={clsx(
                    "rounded-2xl border p-4 flex flex-col justify-between gap-4",
                    plan.id === "FAMILY_CARE_PLUS"
                      ? "bg-primary-tint/50 border-primary/45"
                      : "bg-elevated/45 border-line"
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-ink">{plan.name}</h3>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-primary-cta text-white text-[10px] font-bold">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xl font-extrabold text-primary">
                      {plan.price === 0 ? "₹0" : `₹${plan.price.toLocaleString("en-IN")}`}
                      {plan.period ? (
                        <span className="text-[11px] font-medium text-ink-secondary">
                          {" "}
                          / {plan.period}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-[11px] font-semibold text-primary">
                      {discountPct > 0
                        ? `${discountPct}% labor discount`
                        : "Standard rate card"}
                    </p>
                    <ul className="space-y-1.5 pt-1 text-[11px] text-ink-secondary">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <CheckCircleOutlineIcon
                            className="text-primary shrink-0 mt-0.5"
                            style={{ fontSize: 13 }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
            <p className="text-xs text-ink-secondary">
              Plan upgrades apply automatically across Prayagraj bookings.
            </p>
            <Link
              href="/membership"
              onClick={() => setIsMembershipModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors shrink-0"
            >
              Open Membership Page →
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ThemeQuickToggle({
  theme,
  setTheme,
}: {
  theme: ThemePreference;
  setTheme: (next: ThemePreference) => void;
}) {
  const options: { id: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { id: "light", label: "Light", icon: <LightModeOutlinedIcon style={{ fontSize: 14 }} /> },
    { id: "dark", label: "Dark", icon: <DarkModeOutlinedIcon style={{ fontSize: 14 }} /> },
    { id: "system", label: "Auto", icon: <ContrastOutlinedIcon style={{ fontSize: 14 }} /> },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-elevated border border-line p-1">
      {options.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={clsx(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              active ? "bg-surface text-primary shadow-xs" : "text-ink-secondary hover:text-ink"
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function SwitchToggle({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={clsx(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-60",
        checked ? "bg-primary-cta" : "bg-line"
      )}
    >
      <span
        className={clsx(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

function AssuranceBanner() {
  return (
    <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-card flex items-start gap-3.5">
      <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
        <VerifiedUserOutlinedIcon style={{ fontSize: 20 }} />
      </div>
      <div className="min-w-0 space-y-1">
        <h3 className="font-display text-sm font-bold text-ink">
          30-Day Homies Quality Assurance
        </h3>
        <p className="text-xs text-ink-secondary leading-relaxed">
          Every booking includes KYC-verified technicians, transparent rate cards,{" "}
          <strong className="text-ink font-semibold">₹10,000 service protection</strong>, and
          free 30-day rework coverage. Need help? Call{" "}
          <a href="tel:+919198065478" className="text-primary font-semibold hover:underline">
            +91 91980 65478
          </a>
          .
        </p>
      </div>
    </div>
  );
}
