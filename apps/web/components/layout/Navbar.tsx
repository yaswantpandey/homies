"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

// MUI Icons
import SearchIcon from "@mui/icons-material/Search";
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
import LogoutIcon from "@mui/icons-material/Logout";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

import { useCartStore, useUIStore, useAuthStore } from "@/lib/store";
import { METRO_CITIES, CITY_CONFIG } from "@/lib/constants";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

const NAV_CATEGORIES = [
  { href: "/services/electrical", label: "Electrician",    icon: <ElectricalServicesIcon fontSize="small" /> },
  { href: "/services/plumbing",   label: "Plumbing",       icon: <PlumbingIcon fontSize="small" /> },
  { href: "/services/cleaning",   label: "Cleaning",       icon: <CleaningServicesIcon fontSize="small" /> },
  { href: "/services/appliances", label: "AC & Appliances", icon: <AcUnitIcon fontSize="small" /> },
  { href: "/services/carpentry",  label: "Carpentry",      icon: <HandymanIcon fontSize="small" /> },
  { href: "/services/painting",   label: "Painting",       icon: <FormatPaintIcon fontSize="small" /> },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, pincode, locality, setPincode } = useCartStore();
  const { openCart, isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, searchQuery, setSearchQuery } = useUIStore();
  const { user, signOut } = useAuthStore();

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showPincodeModal, setShowPincodeModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState(pincode);
  const [selectedLocality, setSelectedLocality] = useState(locality);
  const [localitySearch, setLocalitySearch] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? totalItems() : 0;

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handlePincodeSave = () => {
    const found = METRO_CITIES.find((c) => c.pincode === pincodeInput || c.city === selectedLocality);
    setPincode(found?.pincode ?? pincodeInput, found?.city ?? selectedLocality);
    setShowPincodeModal(false);
    setLocalitySearch("");
  };

  const handleLocalitySelect = (city: string, pc: string) => {
    setSelectedLocality(city);
    setPincodeInput(pc);
  };

  const filteredLocalities = METRO_CITIES.filter((c) =>
    c.city.toLowerCase().includes(localitySearch.toLowerCase())
  );



  return (
    <>
      <header
        className={clsx(
          "fixed top-0 left-0 right-0 z-30 bg-white transition-shadow duration-200",
          scrolled ? "shadow-navbar" : "border-b border-brand-border"
        )}
      >
        {/* ── Top Bar ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0 mr-2">
            <div className="w-8 h-8 bg-brand-black rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">H</span>
            </div>
            <span className="font-extrabold text-xl text-text-primary tracking-tight hidden sm:block">
              Homies<span className="text-accent-emerald">App</span>
            </span>
          </Link>

          {/* Pincode Selector */}
          <button
            onClick={() => setShowPincodeModal(true)}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-brand-border hover:border-brand-black transition-colors text-sm text-text-secondary group"
          >
            <LocationOnIcon fontSize="small" className="text-accent-emerald" />
            <span className="font-semibold text-text-primary">{locality}</span>
            <span className="text-text-muted text-xs">{pincode}</span>
            <KeyboardArrowDownIcon fontSize="small" className="text-text-muted group-hover:text-text-primary transition-colors" />
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg relative hidden md:block">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" fontSize="small" />
            <input
              type="text"
              placeholder="Search for services — electrician, AC repair..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-brand-border rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-indigo focus:ring-3 focus:ring-accent-indigo-light transition-all bg-brand-bg"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Auth — User Avatar or Login */}
            {user ? (
              <div className="relative hidden md:block" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.name ?? "User"}
                      width={30}
                      height={30}
                      className="rounded-full border-2 border-accent-emerald"
                    />
                  ) : (
                    <span className="w-8 h-8 bg-brand-black rounded-full flex items-center justify-center inline-flex">
                      <span className="text-white text-xs font-black">{(user.name ?? "U")[0].toUpperCase()}</span>
                    </span>
                  )}
                  <span className="text-sm font-semibold text-text-primary max-w-[100px] truncate">
                    {user.name?.split(" ")[0]}
                  </span>
                  <KeyboardArrowDownIcon fontSize="small" className="text-text-muted" />
                </button>

                {/* Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-brand-border">
                      <p className="text-sm font-bold text-text-primary truncate">{user.name}</p>
                      {user.email && <p className="text-xs text-text-muted truncate">{user.email}</p>}
                      {user.phone && <p className="text-xs text-text-muted">+91 {user.phone}</p>}
                    </div>
                    <div className="py-1">
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors"
                      >
                        <BookOnlineIcon fontSize="small" className="text-text-muted" />
                        My Bookings
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-text-primary hover:bg-gray-50 transition-colors"
                      >
                        <AccountCircleIcon fontSize="small" className="text-text-muted" />
                        My Profile
                      </Link>
                    </div>
                    <div className="border-t border-brand-border py-1">
                      <button
                        onClick={() => { signOut(); setUserMenuOpen(false); }}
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
              <Link
                href="/auth"
                className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-text-primary hover:bg-gray-100 transition-colors"
              >
                <PersonIcon fontSize="small" />
                Login
              </Link>
            )}

            {/* Cart */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 px-4 py-2 bg-brand-black text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all active:scale-95"
            >
              <ShoppingCartIcon fontSize="small" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-accent-emerald text-white text-[10px] font-black rounded-full flex items-center justify-center animate-fade-in">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-text-primary"
              onClick={toggleMobileMenu}
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* ── Category Nav Bar (Desktop) ── */}
        <div className="hidden md:block border-t border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-0.5">
              {NAV_CATEGORIES.map((cat) => {
                const isActive = pathname.startsWith(cat.href);
                return (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    className={clsx(
                      "flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-150",
                      isActive
                        ? "bg-accent-indigo-light text-accent-indigo"
                        : "text-text-secondary hover:text-text-primary hover:bg-gray-100"
                    )}
                  >
                    {cat.icon}
                    {cat.label}
                  </Link>
                );
              })}
              <Link
                href="/health-card"
                className="flex items-center gap-1.5 px-3 py-2.5 ml-auto rounded-xl text-sm font-semibold text-accent-emerald hover:bg-accent-emerald-light transition-colors whitespace-nowrap"
              >
                Home Health Card
              </Link>
            </nav>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-brand-border bg-white animate-slide-up">
            {/* Mobile Search */}
            <div className="p-4 border-b border-brand-border">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" fontSize="small" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-brand-border rounded-xl text-sm focus:outline-none focus:border-accent-indigo"
                />
              </div>
            </div>
            {/* Mobile Category Links */}
            <nav className="p-4 grid grid-cols-2 gap-2">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 p-3 rounded-xl border border-brand-border text-sm font-semibold text-text-primary hover:border-accent-indigo hover:bg-accent-indigo-light hover:text-accent-indigo transition-all"
                >
                  {cat.icon}
                  {cat.label}
                </Link>
              ))}
            </nav>
            <div className="p-4 border-t border-brand-border">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 mb-3">
                    {user.photoURL ? (
                      <Image src={user.photoURL} alt={user.name ?? ""} width={36} height={36} className="rounded-full border-2 border-accent-emerald" />
                    ) : (
                      <div className="w-9 h-9 bg-brand-black rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-black">{(user.name ?? "U")[0].toUpperCase()}</span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-text-primary">{user.name}</p>
                      {user.email && <p className="text-xs text-text-muted truncate">{user.email}</p>}
                    </div>
                  </div>
                  <Button href="/orders" onClick={closeMobileMenu} fullWidth variant="outline" leftIcon={<BookOnlineIcon fontSize="small" />}>
                    My Bookings
                  </Button>
                  <Button fullWidth variant="ghost" leftIcon={<LogoutIcon fontSize="small" />}
                    onClick={() => { signOut(); closeMobileMenu(); }}
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button href="/auth" onClick={closeMobileMenu} fullWidth variant="outline" leftIcon={<PersonIcon fontSize="small" />}>
                  Login / Sign Up
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Spacer */}
      <div className="h-16" />
      {/* Extra spacer for category nav on desktop */}
      <div className="hidden md:block h-11" />

      {/* Location Modal — Prayagraj Localities */}
      <Modal
        isOpen={showPincodeModal}
        onClose={() => { setShowPincodeModal(false); setLocalitySearch(""); }}
        title="Select Your Area"
        size="sm"
        footer={
          <Button fullWidth onClick={handlePincodeSave}>
            Confirm — {selectedLocality || locality}
          </Button>
        }
      >
        <div className="space-y-3">
          {/* City Badge */}
          <div className="flex items-center gap-2 px-3 py-2 bg-accent-emerald-light rounded-xl">
            <LocationOnIcon fontSize="small" className="text-accent-emerald" />
            <div>
              <p className="text-xs font-bold text-accent-emerald">{CITY_CONFIG.city}, {CITY_CONFIG.state}</p>
              <p className="text-[11px] text-text-muted">We currently serve all areas of Prayagraj</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" fontSize="small" />
            <input
              type="text"
              placeholder="Search your locality..."
              value={localitySearch}
              onChange={(e) => setLocalitySearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-brand-border rounded-xl text-sm focus:outline-none focus:border-accent-indigo focus:ring-2 focus:ring-accent-indigo-light transition-all"
            />
          </div>

          {/* Localities Grid */}
          <div className="max-h-64 overflow-y-auto pr-1 scrollbar-thin">
            <div className="grid grid-cols-2 gap-1.5">
              {filteredLocalities.map((c) => (
                <button
                  key={c.city + c.pincode}
                  onClick={() => handleLocalitySelect(c.city, c.pincode)}
                  className={clsx(
                    "px-3 py-2 rounded-xl border text-sm font-semibold transition-all text-left",
                    (selectedLocality === c.city || pincodeInput === c.pincode)
                      ? "border-accent-emerald bg-accent-emerald-light text-accent-emerald"
                      : "border-brand-border text-text-secondary hover:border-accent-indigo hover:text-accent-indigo hover:bg-accent-indigo-light"
                  )}
                >
                  <span className="block truncate">{c.city}</span>
                  <span className="text-[10px] text-text-muted font-normal">{c.pincode}</span>
                </button>
              ))}
              {filteredLocalities.length === 0 && (
                <p className="col-span-2 text-center text-sm text-text-muted py-4">
                  No area found for &ldquo;{localitySearch}&rdquo;
                </p>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
