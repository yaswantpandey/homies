"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShareIcon from "@mui/icons-material/Share";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { clsx } from "clsx";

import { METRO_CITIES } from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useAuthStore, useCartStore } from "@/lib/store";
import type { Service, ServiceReview } from "@/lib/types";
import { ServiceRatingBadge } from "@/components/services/ServiceRatingBadge";

const QUICK_PINS = [
  { city: "Civil Lines", pincode: "211001" },
  { city: "Tagore Town", pincode: "211002" },
  { city: "Naini", pincode: "211008" },
  { city: "Jhunsi", pincode: "211019" },
];

interface ServiceProductDetailClientProps {
  serviceId: string;
  initialService?: Service | null;
  initialReviews?: ServiceReview[];
}

export function ServiceProductDetailClient({
  serviceId,
  initialService = null,
  initialReviews = [],
}: ServiceProductDetailClientProps) {
  const router = useRouter();
  const { services, categories, loaded } = useLiveCatalog();
  const {
    items,
    addItem,
    updateQty,
    wishlistIds,
    toggleWishlist,
    recordView,
    pincode,
    locality,
    setPincode,
  } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const isTechnician = useAuthStore((s) => s.user?.isTechnician === true);
  const [pinInput, setPinInput] = useState(pincode);
  const [pinStatus, setPinStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [reviews, setReviews] = useState<ServiceReview[]>(initialReviews);
  const [reviewSummary, setReviewSummary] = useState<{ rating: number; reviewCount: number } | null>(
    null
  );

  const liveService = services.find((s) => s.id === serviceId);
  const service = liveService ?? initialService ?? undefined;

  useEffect(() => {
    setMounted(true);
    if (service) {
      recordView(service.id);
    }
  }, [service, recordView]);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?serviceId=${encodeURIComponent(serviceId)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success) return;
        if (Array.isArray(json.reviews)) setReviews(json.reviews);
        if (json.summary && typeof json.summary.reviewCount === "number") {
          setReviewSummary({
            rating: Number(json.summary.rating || 0),
            reviewCount: json.summary.reviewCount,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [serviceId]);

  const effectiveRating = reviewSummary?.rating ?? service?.rating ?? 0;
  const effectiveReviewCount = reviewSummary?.reviewCount ?? service?.reviewCount ?? 0;

  if (!service) {
    if (!loaded) {
      return <div className="min-h-screen bg-canvas animate-pulse" />;
    }
    notFound();
  }

  const categoryMeta = categories.find((c) => c.id === service.category);

  const cartItem = mounted ? items.find((i) => i.service.id === service.id) : undefined;
  const qty = cartItem?.quantity ?? 0;
  const wishlisted = mounted ? wishlistIds.includes(service.id) : false;

  const currentPrice = service.discountedPrice ?? service.basePrice;
  const discount = service.discountedPrice
    ? Math.round(((service.basePrice - service.discountedPrice) / service.basePrice) * 100)
    : 0;

  const comboCandidates = services.filter(
    (s) => s.id !== service.id && s.category === service.category
  ).slice(0, 2);

  const similarServices = services.filter(
    (s) => s.id !== service.id && (s.category === service.category || s.isMostBooked)
  ).slice(0, 4);

  const cartTotalItems = mounted ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;
  const cartSubtotal = mounted
    ? items.reduce((sum, i) => sum + (i.service.discountedPrice ?? i.service.basePrice) * i.quantity, 0)
    : 0;

  const stickyCount = qty > 0 ? cartTotalItems : 1 + cartTotalItems;
  const stickyPrice = qty > 0 ? cartSubtotal : currentPrice + cartSubtotal;

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setPinStatus({ ok: false, msg: "Enter a valid 6-digit Prayagraj pincode." });
      return;
    }
    const found = METRO_CITIES.find((c) => c.pincode === trimmed);
    if (found) {
      setPincode(found.pincode, found.city);
      setPinStatus({
        ok: true,
        msg: `Available in ${found.city} (${found.pincode}) · Verified Prayagraj zone`,
      });
    } else {
      setPinStatus({
        ok: false,
        msg: `Pincode ${trimmed} is outside active Prayagraj dispatch zones. Pick Civil Lines (211001) or nearby pin.`,
      });
    }
  };

  const handleQuickPin = (city: string, pin: string) => {
    setPinInput(pin);
    setPincode(pin, city);
    setPinStatus({
      ok: true,
      msg: `Available in ${city} (${pin}) · Verified Prayagraj zone`,
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleToggleAddon = (addonId: string, isChecked: boolean) => {
    const addon = services.find((s) => s.id === addonId);
    if (!addon) return;
    if (isChecked) {
      const existing = items.find((i) => i.service.id === addonId);
      if (existing) updateQty(addonId, -existing.quantity);
    } else {
      addItem(addon);
    }
  };

  const handleProceedToSlot = () => {
    if (qty === 0) addItem(service);
    router.push("/booking");
  };

  return (
    <div className="min-h-screen bg-canvas text-ink pb-36 lg:pb-12">
      {/* Screen 3 Top Category Back Header */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="w-9 h-9 rounded-full hover:bg-elevated flex items-center justify-center text-ink transition-colors shrink-0"
            >
              <ArrowBackIcon style={{ fontSize: 20 }} />
            </button>
            <Link
              href={`/services/${service.category}`}
              className="text-sm sm:text-base font-bold text-ink truncate hover:text-primary transition-colors"
            >
              {categoryMeta?.label ?? service.category}
            </Link>
          </div>
          <Link
            href="/services"
            aria-label="Browse all services"
            className="w-9 h-9 rounded-full hover:bg-elevated flex items-center justify-center text-ink-secondary hover:text-primary transition-colors shrink-0"
          >
            <SearchIcon style={{ fontSize: 20 }} />
          </Link>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-0 sm:px-6 py-0 sm:py-6 space-y-4 sm:space-y-6">
        <div className="bg-surface border-b sm:border border-line sm:rounded-2xl overflow-hidden shadow-card grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT: 4:3 Service Photo + Pincode / Protection Card on Desktop */}
          <div className="lg:col-span-5 lg:p-6 lg:border-r lg:border-line space-y-4 min-w-0">
            <div className="relative aspect-[4/3] w-full sm:rounded-2xl overflow-hidden bg-elevated sm:border border-line">
              {service.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-primary">
                  {service.name[0]}
                </div>
              )}

              {discount > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-primary-cta text-white text-xs font-bold shadow-xs">
                  {discount}% OFF
                </span>
              )}

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(service.id)}
                  aria-label={wishlisted ? "Remove from saved" : "Save service"}
                  className="w-9 h-9 rounded-full bg-surface/90 border border-line flex items-center justify-center text-ink-secondary hover:text-status-error shadow-xs transition-colors"
                >
                  {wishlisted ? (
                    <FavoriteIcon className="text-status-error" style={{ fontSize: 18 }} />
                  ) : (
                    <FavoriteBorderIcon style={{ fontSize: 18 }} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Copy share link"
                  className="w-9 h-9 rounded-full bg-surface/90 border border-line flex items-center justify-center text-ink-secondary hover:text-primary shadow-xs transition-colors"
                >
                  <ShareIcon style={{ fontSize: 17 }} />
                </button>
              </div>
              {copied && (
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-ink text-surface text-xs font-semibold">
                  Link copied
                </span>
              )}
            </div>

            {/* Desktop Summary Action Card matching Screen 3 */}
            <div className="hidden lg:block p-4 rounded-2xl bg-elevated/70 border border-line space-y-3">
              {mounted && isTechnician ? (
                <>
                  <p className="text-xs font-semibold text-ink-secondary leading-relaxed">
                    Technician Partner accounts can only accept &amp; complete jobs, not book services.
                  </p>
                  <Link
                    href="/worker"
                    className="w-full min-h-[46px] bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <span>Open Job Portal</span>
                    <ArrowForwardIcon style={{ fontSize: 17 }} />
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-ink-secondary">
                        {stickyCount} {stickyCount === 1 ? "service" : "services"} {qty > 0 ? "in cart" : "selected"}
                      </p>
                      <p className="text-lg font-extrabold text-primary">
                        ₹{stickyPrice.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {qty > 0 && (
                      <div className="flex items-center bg-surface border border-line rounded-xl px-1.5 py-1 gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(service.id, -1)}
                          aria-label="Decrease service quantity"
                          className="w-8 h-8 rounded-lg hover:bg-elevated flex items-center justify-center text-ink"
                        >
                          <RemoveIcon style={{ fontSize: 16 }} />
                        </button>
                        <span className="text-sm font-bold text-ink min-w-[16px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(service.id, 1)}
                          aria-label="Increase service quantity"
                          className="w-8 h-8 rounded-lg hover:bg-elevated flex items-center justify-center text-ink"
                        >
                          <AddIcon style={{ fontSize: 16 }} />
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToSlot}
                    className="w-full min-h-[46px] bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <span>Proceed to Slot</span>
                    <ArrowForwardIcon style={{ fontSize: 17 }} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: Details, Includes/Excluded, Add-ons, Area Check */}
          <div className="lg:col-span-7 p-4 sm:p-6 space-y-5 min-w-0">
            {/* Title, Price & Trust Meta */}
            <div className="pb-4 border-b border-line">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-ink leading-tight">
                {service.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 mt-2">
                <span className="text-2xl font-extrabold text-primary">
                  ₹{currentPrice.toLocaleString("en-IN")}
                </span>
                {service.discountedPrice && (
                  <span className="text-sm text-ink-secondary line-through">
                    ₹{service.basePrice.toLocaleString("en-IN")}
                  </span>
                )}
                <span className="ml-1">
                  <ServiceRatingBadge
                    rating={effectiveRating}
                    reviewCount={effectiveReviewCount}
                    verbose
                  />
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs font-medium text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <AccessTimeIcon className="text-primary" style={{ fontSize: 15 }} />
                  Approx. {service.duration} mins
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <VerifiedUserOutlinedIcon className="text-primary" style={{ fontSize: 15 }} />
                  30-day warranty
                </span>
              </div>

              <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
                {service.description}
              </p>
            </div>

            {/* Includes & Excluded matching Screen 3 */}
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-ink mb-2.5">Includes:</h2>
                <ul className="space-y-2">
                  {service.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-sm text-ink">
                      <CheckCircleOutlineIcon
                        className="text-primary shrink-0 mt-0.5"
                        style={{ fontSize: 18 }}
                      />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {service.exclusions.length > 0 && (
                <div className="pt-2 border-t border-line/70">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
                    Excluded:
                  </h2>
                  <ul className="space-y-1.5">
                    {service.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2 text-xs text-ink-secondary">
                        <CancelOutlinedIcon
                          className="text-ink-secondary shrink-0 mt-0.5"
                          style={{ fontSize: 15 }}
                        />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Optional Add-ons (Unchecked by default matching Screen 3) */}
            {comboCandidates.length > 0 && (
              <div className="pt-4 border-t border-line">
                <h2 className="text-sm font-bold text-ink mb-2.5">Add-on:</h2>
                <div className="space-y-2">
                  {comboCandidates.map((addon) => {
                    const addonPrice = addon.discountedPrice ?? addon.basePrice;
                    const checked =
                      mounted && items.some((i) => i.service.id === addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={clsx(
                          "flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors min-h-[48px]",
                          checked
                            ? "bg-primary-tint/50 border-primary/50"
                            : "bg-elevated/40 border-line hover:border-primary/35"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">
                            {addon.name}{" "}
                            <span className="text-primary font-bold">
                              (+₹{addonPrice.toLocaleString("en-IN")})
                            </span>
                          </p>
                          <p className="text-[11px] text-ink-secondary truncate">
                            approx. {addon.duration} mins · Optional add-on
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleAddon(addon.id, checked)}
                          aria-label={`Add optional service ${addon.name}`}
                          className="w-5 h-5 rounded accent-[#0F766E] shrink-0 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Serviceability & Protection Card */}
            <div className="pt-4 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-elevated/50 border border-line space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <LocationOnOutlinedIcon className="text-primary" style={{ fontSize: 16 }} />
                  <span>Check Prayagraj Pincode ({locality}, {pincode})</span>
                </div>
                <form onSubmit={handleCheckPin} className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 6-digit pin"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface border border-line text-xs text-ink placeholder:text-ink-secondary focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-lg bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold shrink-0"
                  >
                    Check
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PINS.map((q) => (
                    <button
                      key={q.pincode}
                      type="button"
                      onClick={() => handleQuickPin(q.city, q.pincode)}
                      className="px-2 py-0.5 rounded-md bg-surface border border-line text-[11px] text-ink-secondary hover:border-primary hover:text-primary"
                    >
                      {q.city}
                    </button>
                  ))}
                </div>
                {pinStatus && (
                  <p
                    className={clsx(
                      "text-[11px] font-medium",
                      pinStatus.ok ? "text-status-success" : "text-status-error"
                    )}
                  >
                    {pinStatus.msg}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-primary-tint/40 border border-primary/20 flex items-start gap-2.5">
                <ShieldOutlinedIcon className="text-primary shrink-0 mt-0.5" style={{ fontSize: 18 }} />
                <div>
                  <p className="text-xs font-bold text-ink">Homies Service Cover</p>
                  <p className="text-[11px] text-ink-secondary mt-1 leading-relaxed">
                    Includes 30-day free rework coverage plus up to ₹10,000 service damage
                    protection per verified booking under Terms of Service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Customer Reviews (from Supabase DB) */}
        <section className="px-3.5 sm:px-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-ink">
                Verified Customer Reviews
              </h2>
              <p className="text-xs text-ink-secondary">
                Reviews are accepted strictly from verified completed bookings in Prayagraj.
              </p>
            </div>
            <ServiceRatingBadge
              rating={effectiveRating}
              reviewCount={effectiveReviewCount}
              verbose
            />
          </div>

          {reviews.length === 0 ? (
            <div className="bg-surface border border-dashed border-line rounded-2xl p-5 text-xs sm:text-sm text-ink-secondary">
              No verified customer reviews yet for this service. Complete a booking from{" "}
              <Link href="/orders" className="text-primary font-semibold hover:underline">
                My Orders
              </Link>{" "}
              to leave the first verified rating.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-surface border border-line rounded-2xl p-4 space-y-2 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-primary-tint text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {rev.authorName[0]?.toUpperCase() || "H"}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink truncate">{rev.authorName}</p>
                        <p className="text-[10px] text-primary font-semibold">Verified Booking</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/15 text-ink text-xs font-bold shrink-0">
                      <StarIcon className="text-accent" style={{ fontSize: 13 }} />
                      {rev.rating}.0
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="text-xs text-ink-secondary leading-relaxed">{rev.comment}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Similar Services */}
        {similarServices.length > 0 && (
          <section className="px-3.5 sm:px-0 space-y-3">
            <h2 className="font-display text-base sm:text-lg font-bold text-ink">
              Related Home Services
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {similarServices.map((sim) => {
                const simPrice = sim.discountedPrice ?? sim.basePrice;
                const simQty = mounted
                  ? items.find((i) => i.service.id === sim.id)?.quantity ?? 0
                  : 0;
                return (
                  <div
                    key={sim.id}
                    className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between shadow-card hover:border-primary/40 transition-all"
                  >
                    <Link href={`/service/${sim.id}`} className="block">
                      <div className="aspect-[4/3] bg-elevated overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sim.imageUrl}
                          alt={sim.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-xs sm:text-sm font-bold text-ink line-clamp-1">
                          {sim.name}
                        </p>
                        <p className="text-xs text-ink-secondary mt-0.5">
                          <span className="font-bold text-primary">₹{simPrice}</span> ·{" "}
                          {sim.duration}m
                        </p>
                      </div>
                    </Link>
                    <div className="px-3 pb-3">
                      {mounted && isTechnician ? (
                        <Link
                          href="/worker"
                          className="w-full min-h-[36px] rounded-xl bg-elevated border border-line hover:border-primary/40 text-ink text-xs font-semibold inline-flex items-center justify-center transition-colors"
                        >
                          Job Portal
                        </Link>
                      ) : simQty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(sim)}
                          className="w-full min-h-[36px] rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-semibold transition-colors"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="w-full min-h-[36px] bg-primary-cta text-white rounded-xl flex items-center justify-between px-2 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() => updateQty(sim.id, -1)}
                            aria-label={`Decrease quantity for ${sim.name}`}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <RemoveIcon style={{ fontSize: 14 }} />
                          </button>
                          <span>{simQty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(sim.id, 1)}
                            aria-label={`Increase quantity for ${sim.name}`}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <AddIcon style={{ fontSize: 14 }} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Screen 3 Mobile Sticky Summary + Proceed to Slot CTA above BottomNav */}
      <div className="lg:hidden fixed bottom-[58px] left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-line px-4 py-2.5 shadow-[0_-4px_16px_rgba(16,26,32,0.10)]">
        {mounted && isTechnician ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-ink-secondary text-center">
              Technician Partner accounts accept jobs only (booking disabled)
            </p>
            <Link
              href="/worker"
              className="w-full min-h-[44px] bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs"
            >
              <span>Open Technician Job Portal</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-ink">
                {stickyCount} {stickyCount === 1 ? "service" : "services"} {qty > 0 ? "added" : "selected"} ·{" "}
                <strong className="text-sm font-extrabold text-primary">
                  ₹{stickyPrice.toLocaleString("en-IN")}
                </strong>
              </span>
              {qty > 0 && (
                <div className="flex items-center gap-1.5 bg-elevated border border-line rounded-lg px-1.5 py-0.5 text-xs font-bold text-ink">
                  <button
                    type="button"
                    onClick={() => updateQty(service.id, -1)}
                    aria-label="Decrease quantity"
                    className="w-6 h-6 flex items-center justify-center"
                  >
                    <RemoveIcon style={{ fontSize: 14 }} />
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(service.id, 1)}
                    aria-label="Increase quantity"
                    className="w-6 h-6 flex items-center justify-center"
                  >
                    <AddIcon style={{ fontSize: 14 }} />
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleProceedToSlot}
              className="w-full min-h-[44px] bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-transform"
            >
              <span>Proceed to Slot</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
