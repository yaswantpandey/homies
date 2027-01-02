"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import { useTheme } from "@/components/theme/ThemeProvider";
import { clsx } from "clsx";

import SearchIcon from "@mui/icons-material/Search";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PersonIcon from "@mui/icons-material/Person";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import LogoutIcon from "@mui/icons-material/Logout";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import MicIcon from "@mui/icons-material/Mic";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import HistoryIcon from "@mui/icons-material/History";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import StarIcon from "@mui/icons-material/Star";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";

import { useCartStore, useUIStore, useAuthStore } from "@/lib/store";
import { METRO_CITIES, CITY_CONFIG } from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { ServiceMap } from "@/components/booking/ServiceMap";
import { addressPin, Pin } from "@/lib/location";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ComplaintAssistant } from "@/components/ai/ComplaintAssistant";

const TRENDING_SEARCHES = [
  "AC Service",
  "Fan Installation",
  "Pipe Leakage",
  "Full Home Deep Clean",
  "RO Water Purifier",
  "Cockroach Control",
];

const NAV_CATEGORIES = [
  { href: "/services/electrical", label: "Electrician", icon: <ElectricalServicesIcon style={{ fontSize: 16 }} /> },
  { href: "/services/plumbing", label: "Plumbing", icon: <PlumbingIcon style={{ fontSize: 16 }} /> },
  { href: "/services/cleaning", label: "Cleaning", icon: <CleaningServicesIcon style={{ fontSize: 16 }} /> },
  { href: "/services/appliances", label: "AC & Appliances", icon: <AcUnitIcon style={{ fontSize: 16 }} /> },
  { href: "/services/carpentry", label: "Carpentry", icon: <HandymanIcon style={{ fontSize: 16 }} /> },
  { href: "/services/painting", label: "Painting", icon: <FormatPaintIcon style={{ fontSize: 16 }} /> },
  { href: "/services/pest-control", label: "Pest Control", icon: <BugReportIcon style={{ fontSize: 16 }} /> },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, cycleTheme } = useTheme();
  const {
    totalItems,
    pincode,
    locality,
    setPincode,
    selectedAddress,
    setAddress,
    wishlistIds,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useCartStore();
  const {
    openCart,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    searchQuery,
    setSearchQuery,
    isAIDiagnosisOpen,
    aiInitialMode,
    openAIDiagnosis,
    closeAIDiagnosis,
  } = useUIStore();
  const { user, signOut } = useAuthStore();
  const { services, categories } = useLiveCatalog();

  const [mounted, setMounted] = useState(false);
  const [showPincodeModal, setShowPincodeModal] = useState(false);
  const [mapMode, setMapMode] = useState(false);
  const [pin, setPin] = useState<Pin | null>(null);
  const [pincodeInput, setPincodeInput] = useState(pincode);
  const [selectedLocality, setSelectedLocality] = useState(locality);
  const [localitySearch, setLocalitySearch] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? totalItems() : 0;
  const wishlistCount = mounted ? wishlistIds.length : 0;
  const recentList = mounted ? recentSearches : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      const inDesktopSearch = desktopSearchRef.current?.contains(e.target as Node);
      const inMobileSearch = mobileSearchRef.current?.contains(e.target as Node);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const matchingServices = searchQuery.trim()
    ? services.filter((s) => {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.subcategory.toLowerCase().includes(q)
        );
      }).slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) addRecentSearch(searchQuery);
    setSearchFocused(false);
    if (!pathname.startsWith("/services")) {
      router.push("/services");
    }
  };

  const handleQuickQuery = (term: string) => {
    setSearchQuery(term);
    addRecentSearch(term);
    setSearchFocused(false);
    if (!pathname.startsWith("/services")) {
      router.push("/services");
    }
  };

  const handleVoiceTrigger = () => {
    type SpeechRecognitionCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };
    const w =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: SpeechRecognitionCtor;
            webkitSpeechRecognition?: SpeechRecognitionCtor;
          })
        : null;
    const SpeechRec = w?.SpeechRecognition || w?.webkitSpeechRecognition;
    if (!SpeechRec) {
      openAIDiagnosis("text");
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setIsListening(true);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) {
          setSearchQuery(transcript);
          addRecentSearch(transcript);
          setSearchFocused(false);
          if (!pathname.startsWith("/services")) router.push("/services");
        }
        setIsListening(false);
      };
      rec.onerror = () => {
        setIsListening(false);
        openAIDiagnosis("text");
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
      openAIDiagnosis("text");
    }
  };

  const handlePincodeSave = () => {
    if (mapMode) {
      if (!pin) return;
      setAddress({
        id: "map",
        label: "Home",
        line1: "",
        city: CITY_CONFIG.city,
        state: CITY_CONFIG.state,
        isDefault: false,
        ...pin,
      });
    } else if (pincodeInput !== pincode || selectedLocality !== locality) {
      setPincode(pincodeInput, selectedLocality);
    }
    setShowPincodeModal(false);
    setLocalitySearch("");
  };

  const handleLocalitySelect = (city: string, pc: string) => {
    setSelectedLocality(city);
    setPincodeInput(pc);
  };

  const openLocationModal = () => {
    setPin(addressPin(selectedAddress));
    setMapMode(true);
    setPincodeInput(pincode);
    setSelectedLocality(locality);
    setShowPincodeModal(true);
  };

  const filteredLocalities = METRO_CITIES.filter((c) =>
    c.city.toLowerCase().includes(localitySearch.toLowerCase())
  );

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md text-ink border-b border-line shadow-navbar transition-colors">
        {/* Top Header Row */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 md:h-16 flex items-center gap-2 sm:gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0 group">
            <HomiesLogo
              size="md"
              darkText
              subtitle="Full Home"
              subtitleAccent="Services"
              hideSubtitleOnMobile
              className="group-hover:[&_svg]:scale-105"
            />
          </Link>

          {/* Compact Location Chip (Desktop + Tablet inline, Mobile shown compact right under too) */}
          <button
            onClick={openLocationModal}
            aria-label="Choose service location"
            className="hidden sm:flex min-w-0 items-center gap-1 px-2.5 py-1.5 rounded-xl bg-elevated border border-line hover:border-primary/50 transition-colors text-xs font-semibold text-ink group"
          >
            <LocationOnIcon style={{ fontSize: 16 }} className="text-primary flex-shrink-0" />
            <span className="truncate max-w-[125px]">
              {mounted ? locality : CITY_CONFIG.defaultLocality}
            </span>
            <span className="hidden lg:inline text-ink-muted font-medium">
              {mounted ? pincode : CITY_CONFIG.defaultPincode}
            </span>
            <KeyboardArrowDownIcon style={{ fontSize: 16 }} className="text-ink-muted group-hover:text-primary" />
          </button>

          {/* Desktop Search Bar */}
          <div ref={desktopSearchRef} className="flex-1 max-w-xl relative hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <SearchIcon className="absolute left-3.5 text-primary pointer-events-none" style={{ fontSize: 18 }} />
              <input
                type="text"
                placeholder="What do you need help with?"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                className="w-full pl-10 pr-24 py-2 rounded-xl text-sm text-ink placeholder:text-ink-muted bg-elevated border border-line focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="p-1.5 text-ink-muted hover:text-ink rounded-lg"
                  >
                    <CloseIcon style={{ fontSize: 16 }} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openAIDiagnosis("image")}
                  title="AI Photo Complaint Diagnosis"
                  aria-label="AI Photo Diagnosis"
                  className="p-1.5 text-primary hover:bg-primary-tint rounded-lg transition-colors"
                >
                  <CameraAltIcon style={{ fontSize: 18 }} />
                </button>
                <button
                  type="button"
                  onClick={handleVoiceTrigger}
                  title="Voice Search or Describe Issue"
                  aria-label="Voice Search"
                  className={clsx(
                    "p-1.5 rounded-lg transition-colors",
                    isListening ? "text-accent-amber bg-primary-tint animate-pulse" : "text-ink-muted hover:text-primary hover:bg-primary-tint"
                  )}
                >
                  <MicIcon style={{ fontSize: 18 }} />
                </button>
              </div>
            </form>

            {/* Desktop Search Autocomplete Dropdown */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden z-50 text-ink animate-fade-in">
                {searchQuery.trim() ? (
                  <div>
                    {matchingServices.length > 0 ? (
                      <div className="divide-y divide-line">
                        {matchingServices.map((svc) => {
                          const catLabel = categories.find((c) => c.id === svc.category)?.label ?? svc.category;
                          return (
                            <Link
                              key={svc.id}
                              href={`/service/${svc.id}`}
                              onClick={() => {
                                addRecentSearch(svc.name);
                                setSearchFocused(false);
                              }}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-elevated transition-colors"
                            >
                              {svc.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={svc.imageUrl}
                                  alt={svc.name}
                                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-line"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-primary-tint text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                                  {svc.name[0]}
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-ink truncate">{svc.name}</p>
                                <p className="text-[11px] text-primary font-semibold">in {catLabel}</p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-xs font-extrabold text-ink">₹{svc.discountedPrice ?? svc.basePrice}</p>
                                <p className="text-[10px] font-medium text-ink-muted">approx. {svc.duration}m</p>
                              </div>
                            </Link>
                          );
                        })}
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="w-full px-4 py-2.5 text-left text-xs font-bold text-primary bg-elevated hover:bg-primary-tint transition-colors flex items-center justify-between"
                        >
                          <span>See all services matching &ldquo;{searchQuery}&rdquo;</span>
                          <SearchIcon style={{ fontSize: 16 }} />
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 text-center space-y-2">
                        <p className="text-xs text-ink-muted">No exact match for &ldquo;{searchQuery}&rdquo;</p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            openAIDiagnosis("text");
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary-cta text-white rounded-xl text-xs font-bold"
                        >
                          <AutoAwesomeIcon style={{ fontSize: 14 }} /> Diagnose issue with AI
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 space-y-3">
                    {recentList.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1">
                            <HistoryIcon style={{ fontSize: 13 }} /> Recent Searches
                          </span>
                          <button type="button" onClick={clearRecentSearches} className="text-[11px] font-bold text-primary hover:underline">
                            Clear
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {recentList.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => handleQuickQuery(term)}
                              className="px-2.5 py-1 bg-elevated hover:bg-primary-tint border border-line rounded-lg text-xs font-semibold text-ink transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1 mb-1.5">
                        <TrendingUpIcon style={{ fontSize: 13 }} className="text-primary" /> Popular in Prayagraj
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {TRENDING_SEARCHES.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleQuickQuery(term)}
                            className="px-2.5 py-1 bg-primary-tint hover:bg-primary-cta hover:text-white border border-primary/20 rounded-lg text-xs font-semibold text-primary transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            {/* Desktop Quick Links (Help moved into Profile; AI Health Card highlighted) */}
            <Link
              href="/about"
              className="hidden lg:inline-flex items-center px-2.5 py-2 text-xs font-semibold text-ink-muted hover:text-primary rounded-lg hover:bg-elevated transition-colors"
            >
              About
            </Link>
            <Link
              href="/health-card"
              className={clsx(
                "hidden lg:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all whitespace-nowrap shadow-xs",
                pathname.startsWith("/health-card")
                  ? "bg-[#F4B544] text-[#172B3A] border-primary ring-2 ring-primary/40"
                  : "bg-[#F4B544] text-[#172B3A] border-[#D99B26]/60 hover:brightness-95"
              )}
            >
              <AutoAwesomeIcon style={{ fontSize: 14 }} />
              AI Health Card
            </Link>
            <Link
              href={mounted && user?.isTechnician ? "/worker" : "/orders"}
              className="hidden lg:inline-flex items-center px-2.5 py-2 text-xs font-semibold text-ink-muted hover:text-primary rounded-lg hover:bg-elevated transition-colors"
            >
              {mounted && user?.isTechnician ? "Job Portal" : "Bookings"}
            </Link>

            {/* Light / Dark Theme Switcher */}
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={mounted && resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={mounted && resolvedTheme === "dark" ? "Light Mode" : "Dark Mode"}
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-primary hover:bg-elevated transition-colors"
            >
              {mounted && resolvedTheme === "dark" ? (
                <LightModeIcon style={{ fontSize: 19 }} className="text-[#F4B544]" />
              ) : (
                <DarkModeIcon style={{ fontSize: 19 }} />
              )}
            </button>

            {/* Saved Wishlist */}
            <Link
              href="/profile#wishlist"
              aria-label="Saved wishlist services"
              title="Wishlist"
              className="relative w-10 h-10 sm:w-auto sm:px-2.5 sm:py-2 flex items-center justify-center gap-1 text-ink-muted hover:text-primary hover:bg-elevated rounded-xl text-xs font-semibold transition-colors"
            >
              <FavoriteBorderIcon style={{ fontSize: 19 }} />
              {wishlistCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 bg-accent-amber text-[#172B3A] text-[10px] font-extrabold rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart (hidden for technicians since only customers can book services) */}
            {!(mounted && user?.isTechnician) && (
              <button
                onClick={openCart}
                aria-label="Open cart"
                className="relative flex items-center justify-center gap-1.5 w-10 h-10 sm:w-auto sm:px-3 sm:py-2 text-ink hover:text-primary hover:bg-elevated rounded-xl text-xs font-bold transition-colors"
              >
                <ShoppingCartIcon style={{ fontSize: 19 }} />
                <span className="hidden xl:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="min-w-[19px] h-[19px] px-1 bg-primary-cta text-white text-[10px] font-extrabold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Auth / User Profile */}
            {user ? (
              <div className="relative hidden md:block" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-elevated border border-line hover:border-primary/40 text-ink transition-colors"
                >
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.name ?? "User"}
                      width={26}
                      height={26}
                      className="rounded-full border border-primary"
                    />
                  ) : (
                    <span className="w-6 h-6 bg-primary-cta text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {(user.name ?? "U")[0].toUpperCase()}
                    </span>
                  )}
                  <span className="text-xs font-bold text-ink max-w-[90px] truncate">
                    {user.name?.split(" ")[0]}
                  </span>
                  <KeyboardArrowDownIcon style={{ fontSize: 16 }} className="text-ink-muted" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-surface border border-line rounded-2xl shadow-card overflow-hidden z-50 animate-fade-in text-ink">
                    <div className="px-4 py-3 border-b border-line bg-elevated">
                      <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                      {user.email && <p className="text-xs text-ink-muted truncate">{user.email}</p>}
                    </div>
                    <div className="py-1">
                      <Link
                        href={user.isTechnician ? "/worker" : "/orders"}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-elevated transition-colors"
                      >
                        <BookOnlineIcon fontSize="small" className="text-primary" />
                        {user.isTechnician ? "Technician Job Portal" : "My Bookings"}
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-elevated transition-colors"
                      >
                        <AccountCircleIcon fontSize="small" className="text-primary" />
                        My Profile
                      </Link>
                      <Link
                        href="/contact"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-elevated transition-colors"
                      >
                        <HelpOutlineIcon fontSize="small" className="text-primary" />
                        Help &amp; Support
                      </Link>
                    </div>
                    <div className="border-t border-line py-1">
                      <button
                        onClick={() => {
                          signOut();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-accent-red hover:bg-accent-red-light transition-colors"
                      >
                        <LogoutIcon fontSize="small" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  href="/profile"
                  aria-label="Profile and Help Center"
                  title="Profile & Help"
                  className="w-9 h-9 rounded-full bg-elevated border border-line hover:border-primary/40 flex items-center justify-center text-ink-muted hover:text-primary transition-colors"
                >
                  <AccountCircleIcon style={{ fontSize: 20 }} />
                </Link>
                <Link
                  href="/auth"
                  className="flex items-center gap-1.5 px-4 py-2 bg-primary-cta hover:bg-primary-deep text-white rounded-xl text-xs font-bold transition-colors"
                >
                  <PersonIcon style={{ fontSize: 16 }} />
                  Sign In
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              aria-label="Toggle mobile menu"
              onClick={toggleMobileMenu}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-elevated text-ink"
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile Compact Location Chip + Search Row (Showcase Screen 1 & 2) */}
        <div ref={mobileSearchRef} className="md:hidden px-3 pb-2.5 space-y-2 relative">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={openLocationModal}
              aria-label="Choose Prayagraj service location"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-elevated border border-line text-xs font-semibold text-ink max-w-full"
            >
              <LocationOnIcon style={{ fontSize: 15 }} className="text-primary flex-shrink-0" />
              <span className="truncate">
                {mounted ? locality : CITY_CONFIG.defaultLocality}, {CITY_CONFIG.city}{" "}
                {mounted ? pincode : CITY_CONFIG.defaultPincode}
              </span>
              <KeyboardArrowDownIcon style={{ fontSize: 15 }} className="text-ink-muted flex-shrink-0" />
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <SearchIcon className="absolute left-3 text-ink-muted pointer-events-none" style={{ fontSize: 18 }} />
            <input
              type="text"
              placeholder="What do you need help with?"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              className="w-full pl-9 pr-20 py-2 rounded-xl text-xs sm:text-sm text-ink placeholder:text-ink-muted bg-elevated border border-line focus:outline-none focus:border-primary"
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
              <button
                type="button"
                onClick={handleVoiceTrigger}
                aria-label="Voice Search"
                className={clsx(
                  "p-1.5 rounded-lg",
                  isListening ? "text-accent-amber animate-pulse" : "text-ink-muted hover:text-primary"
                )}
              >
                <MicIcon style={{ fontSize: 17 }} />
              </button>
              <button
                type="button"
                onClick={() => openAIDiagnosis("image")}
                aria-label="Photo Complaint AI"
                className="p-1.5 text-primary hover:bg-primary-tint rounded-lg"
              >
                <CameraAltIcon style={{ fontSize: 17 }} />
              </button>
            </div>
          </form>

          {/* Mobile Autocomplete Dropdown */}
          {searchFocused && (
            <div className="absolute left-3 right-3 top-full mt-1 bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden z-50 text-ink max-h-72 overflow-y-auto">
              {searchQuery.trim() ? (
                matchingServices.length > 0 ? (
                  <div className="divide-y divide-line">
                    {matchingServices.map((svc) => (
                      <Link
                        key={svc.id}
                        href={`/service/${svc.id}`}
                        onClick={() => {
                          addRecentSearch(svc.name);
                          setSearchFocused(false);
                        }}
                        className="flex items-center justify-between px-3.5 py-2.5 hover:bg-elevated"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-bold text-ink truncate">{svc.name}</p>
                          <p className="text-[10px] text-ink-muted font-medium inline-flex items-center gap-0.5">
                            {svc.rating} <StarIcon style={{ fontSize: 10 }} className="text-accent-amber" /> · approx. {svc.duration}m
                          </p>
                        </div>
                        <span className="text-xs font-extrabold text-primary flex-shrink-0">
                          ₹{svc.discountedPrice ?? svc.basePrice}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        openAIDiagnosis("text");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-cta text-white rounded-xl text-xs font-bold"
                    >
                      <AutoAwesomeIcon style={{ fontSize: 14 }} /> Diagnose issue with AI
                    </button>
                  </div>
                )
              ) : (
                <div className="p-3 flex flex-wrap gap-1.5">
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleQuickQuery(term)}
                      className="px-2.5 py-1 bg-primary-tint text-primary rounded-lg text-[11px] font-semibold"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Secondary Category Strip */}
        <div className="hidden md:block bg-surface text-ink border-t border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
              {NAV_CATEGORIES.map((cat) => {
                const isActive = pathname.startsWith(cat.href);
                return (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    className={clsx(
                      "flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors",
                      isActive
                        ? "border-primary text-primary bg-primary-tint/50"
                        : "border-transparent text-ink-muted hover:text-primary hover:bg-elevated"
                    )}
                  >
                    <span>{cat.icon}</span>
                    {cat.label}
                  </Link>
                );
              })}
              <Link
                href="/health-card"
                className={clsx(
                  "flex items-center gap-1.5 px-3 py-1.5 ml-auto rounded-lg text-xs font-extrabold border transition-all whitespace-nowrap",
                  pathname.startsWith("/health-card")
                    ? "bg-[#F4B544] text-[#172B3A] border-primary ring-1 ring-primary"
                    : "bg-[#F4B544]/95 text-[#172B3A] border-[#D99B26]/60 hover:bg-[#F4B544]"
                )}
              >
                <AutoAwesomeIcon style={{ fontSize: 14 }} />
                AI Health Card
              </Link>
            </nav>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-line bg-surface text-ink animate-slide-up shadow-xl">
            <div className="px-4 pt-3">
              <Link
                href="/health-card"
                onClick={closeMobileMenu}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F4B544] border border-[#D99B26]/60 text-xs font-extrabold text-[#172B3A] hover:brightness-95 transition-colors shadow-xs"
              >
                <span className="flex items-center gap-2">
                  <AutoAwesomeIcon style={{ fontSize: 16 }} />
                  AI Home Health Card · Free Safety Audit
                </span>
                <span className="text-[11px] font-black">Open →</span>
              </Link>
            </div>
            <nav className="p-4 grid grid-cols-2 gap-2">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 p-3 rounded-xl border border-line text-xs font-semibold text-ink hover:border-primary hover:bg-primary-tint hover:text-primary transition-colors"
                >
                  <span className="text-primary">{cat.icon}</span>
                  {cat.label}
                </Link>
              ))}
            </nav>
            <div className="p-4 border-t border-line space-y-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 pb-2">
                    {user.photoURL ? (
                      <Image src={user.photoURL} alt={user.name ?? ""} width={36} height={36} className="rounded-full border border-primary" />
                    ) : (
                      <div className="w-9 h-9 bg-primary-cta rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">{(user.name ?? "U")[0].toUpperCase()}</span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                      {user.email && <p className="text-xs text-ink-muted truncate">{user.email}</p>}
                    </div>
                  </div>
                  <Button
                    href={user.isTechnician ? "/worker" : "/orders"}
                    onClick={closeMobileMenu}
                    fullWidth
                    variant="outline"
                    leftIcon={<BookOnlineIcon fontSize="small" />}
                  >
                    {user.isTechnician ? "Technician Job Portal" : "My Bookings"}
                  </Button>
                  <Button
                    fullWidth
                    variant="ghost"
                    leftIcon={<LogoutIcon fontSize="small" />}
                    onClick={() => {
                      signOut();
                      closeMobileMenu();
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <Button href="/auth" onClick={closeMobileMenu} fullWidth variant="primary" leftIcon={<PersonIcon fontSize="small" />}>
                  Sign In / Create Account
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  href="/about"
                  onClick={closeMobileMenu}
                  className="px-3 py-2 rounded-xl border border-line text-center text-xs font-semibold text-ink-muted hover:text-primary hover:border-primary/40 transition-colors"
                >
                  About &amp; Policies
                </Link>
                <Link
                  href="/profile"
                  onClick={closeMobileMenu}
                  className="px-3 py-2 rounded-xl border border-line text-center text-xs font-semibold text-ink-muted hover:text-primary hover:border-primary/40 transition-colors"
                >
                  Profile &amp; Help
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* AI Complaint Diagnosis Modal */}
      <Modal
        isOpen={isAIDiagnosisOpen}
        onClose={closeAIDiagnosis}
        title="AI Issue & Estimate Helper"
        size="lg"
      >
        <ComplaintAssistant initialMode={aiInitialMode} />
      </Modal>

      {/* Location Modal — Prayagraj Localities */}
      <Modal
        isOpen={showPincodeModal}
        onClose={() => {
          setShowPincodeModal(false);
          setLocalitySearch("");
        }}
        title="Select Your Area"
        size="lg"
        footer={
          <Button fullWidth onClick={handlePincodeSave} disabled={mapMode && !pin}>
            {mapMode ? "Confirm location" : "Confirm " + (selectedLocality || locality)}
          </Button>
        }
      >
        <div className="space-y-3">
          <button type="button" onClick={() => setMapMode(!mapMode)} className="text-sm font-bold text-primary hover:underline">
            {mapMode ? "Browse localities instead" : "Choose on map"}
          </button>
          {mapMode ? (
            <ServiceMap initial={pin} area={pincodeInput} onChange={setPin} />
          ) : (
            <>
              <div className="flex items-center gap-2 px-3 py-2 bg-primary-tint rounded-xl">
                <LocationOnIcon fontSize="small" className="text-primary" />
                <div>
                  <p className="text-xs font-bold text-primary">
                    {CITY_CONFIG.city}, {CITY_CONFIG.state}
                  </p>
                  <p className="text-[11px] text-ink-muted">Select your Prayagraj locality pin code</p>
                </div>
              </div>

              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" fontSize="small" />
                <input
                  type="text"
                  placeholder="Search your locality..."
                  value={localitySearch}
                  onChange={(e) => setLocalitySearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-elevated border border-line rounded-xl text-sm text-ink focus:outline-none focus:border-primary"
                />
              </div>

              <div className="max-h-64 overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-1.5">
                  {filteredLocalities.map((c) => (
                    <button
                      key={c.city + c.pincode}
                      onClick={() => handleLocalitySelect(c.city, c.pincode)}
                      className={clsx(
                        "px-3 py-2 rounded-xl border text-sm font-semibold transition-all text-left",
                        selectedLocality === c.city
                          ? "border-primary bg-primary-tint text-primary"
                          : "border-line text-ink hover:border-primary"
                      )}
                    >
                      <span className="block truncate">{c.city}</span>
                      <span className="text-[10px] text-ink-muted font-normal">{c.pincode}</span>
                    </button>
                  ))}
                  {filteredLocalities.length === 0 && (
                    <p className="col-span-2 text-center text-sm text-ink-muted py-4">
                      No area found for &ldquo;{localitySearch}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
