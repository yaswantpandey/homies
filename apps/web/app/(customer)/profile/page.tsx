"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { MEMBERSHIP_PLANS } from "@/lib/constants";
import type { Address } from "@/lib/types";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import HomeIcon from "@mui/icons-material/Home";
import WorkIcon from "@mui/icons-material/Work";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import StarIcon from "@mui/icons-material/Star";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import HistoryIcon from "@mui/icons-material/History";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LogoutIcon from "@mui/icons-material/Logout";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ShieldIcon from "@mui/icons-material/Shield";
import NotificationsIcon from "@mui/icons-material/Notifications";
import EditIcon from "@mui/icons-material/Edit";
import { clsx } from "clsx";

// Mock initial addresses for Prayagraj
const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    line1: "Flat 402, Royal Residency, Civil Lines",
    line2: "Near Subhash Chauraha",
    city: "Prayagraj",
    state: "Uttar Pradesh",
    pincode: "211001",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office",
    line1: "Plot 12, Tech Park, Naini Industrial Area",
    city: "Prayagraj",
    state: "Uttar Pradesh",
    pincode: "211008",
    isDefault: false,
  },
];

export default function UserProfilePage() {
  const router = useRouter();
  const { user, setUser, signOut } = useAuthStore();

  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? "Customer");
  const [phoneInput, setPhoneInput] = useState(user?.phone ?? "+91 98765 43210");
  
  // New Address Form Modal State
  const [showAddAddrModal, setShowAddAddrModal] = useState(false);
  const [newLabel, setNewLabel] = useState<Address["label"]>("Home");
  const [newLine1, setNewLine1] = useState("");
  const [newPincode, setNewPincode] = useState("211001");

  // Notifications preferences
  const [notifSms, setNotifSms] = useState(true);
  const [notifWhatsapp, setNotifWhatsapp] = useState(true);

  // Fallback demo user if not logged in
  const currentUser = user ?? {
    id: "demo-user",
    name: "Customer",
    phone: "+91 98765 43210",
    email: "customer@homiesapp.in",
    membership: "FREE" as const,
  };

  const currentPlan = MEMBERSHIP_PLANS.find((p) => p.id === currentUser.membership) ?? MEMBERSHIP_PLANS[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(
      {
        ...currentUser,
        name: nameInput,
        phone: phoneInput,
      },
      "demo-token"
    );
    setEditingProfile(false);
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim()) return;

    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: newLabel,
      line1: newLine1,
      city: "Prayagraj",
      state: "Uttar Pradesh",
      pincode: newPincode,
      isDefault: addresses.length === 0,
    };

    setAddresses((prev) => [...prev, newAddr]);
    setNewLine1("");
    setShowAddAddrModal(false);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-brand-bg py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* ─── Header Navigation Breadcrumb ────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary">Account & Profile</h1>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Manage your personal details, saved addresses, membership, and preferences.
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-bold transition-all border border-red-200"
          >
            <LogoutIcon style={{ fontSize: 16 }} /> Sign Out
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* ─── LEFT COLUMN: User Card & Membership Overview ──────────────── */}
          <div className="space-y-6">
            
            {/* User Profile Card */}
            <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-brand-black shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-black via-slate-800 to-indigo-900 text-white font-black text-2xl flex items-center justify-center shadow-md">
                      {currentUser.name[0]?.toUpperCase() ?? "U"}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-lg font-extrabold text-text-primary">{currentUser.name}</h2>
                      <VerifiedUserIcon className="text-emerald-500" style={{ fontSize: 18 }} />
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">{currentUser.phone || "No phone linked"}</p>
                    {currentUser.email && (
                      <p className="text-xs text-text-muted">{currentUser.email}</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setEditingProfile(!editingProfile)}
                  className="p-2 text-text-muted hover:text-brand-black bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                  title="Edit Profile"
                >
                  <EditIcon fontSize="small" />
                </button>
              </div>

              {/* Inline Profile Edit Form */}
              {editingProfile && (
                <form onSubmit={handleSaveProfile} className="mt-5 pt-4 border-t border-brand-border space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-brand-black text-white text-xs font-bold rounded-xl hover:bg-slate-800"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="px-3.5 py-1.5 bg-gray-100 text-text-secondary text-xs font-semibold rounded-xl hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Quick Info Badges */}
              <div className="mt-5 pt-4 border-t border-brand-border grid grid-cols-2 gap-3 text-center">
                <div className="p-2.5 bg-brand-bg rounded-xl">
                  <p className="text-[10px] text-text-muted font-medium">Service City</p>
                  <p className="text-xs font-bold text-text-primary flex items-center justify-center gap-1 mt-0.5">
                    <LocationOnIcon style={{ fontSize: 13 }} className="text-amber-500" /> Prayagraj
                  </p>
                </div>
                <div className="p-2.5 bg-brand-bg rounded-xl">
                  <p className="text-[10px] text-text-muted font-medium">Account Status</p>
                  <p className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                    <CheckCircleIcon style={{ fontSize: 13 }} /> Verified
                  </p>
                </div>
              </div>
            </div>

            {/* Membership Tier Banner */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white border border-slate-700 rounded-2xl p-6 shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider rounded-full border border-indigo-400/30">
                  Membership Tier
                </span>
                <StarIcon className="text-amber-400" />
              </div>
              
              <h3 className="text-xl font-black text-white">{currentPlan.name} Plan</h3>
              <p className="text-xs text-gray-300 mt-1">
                {currentUser.membership === "FREE"
                  ? "Upgrade to Smart Care or Family Care Plus for 10%–20% labor savings."
                  : "Enjoy priority dispatch and discounted rates on all home services."}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-700/80 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400">Current Labor Discount</p>
                  <p className="text-lg font-bold text-emerald-400">
                    {currentUser.membership === "FAMILY_CARE_PLUS" ? "20% Off" : currentUser.membership === "SMART_CARE" ? "10% Off" : "Standard Rates"}
                  </p>
                </div>
                <Link
                  href="/services"
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-xs"
                >
                  {currentUser.membership === "FREE" ? "Explore Upgrade" : "View Benefits"}
                </Link>
              </div>
            </div>

            {/* Quick Action Shortcuts */}
            <div className="bg-white border border-brand-border rounded-2xl p-5 space-y-2">
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Quick Navigation</h4>
              
              <Link
                href="/orders"
                className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-bg transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <HistoryIcon fontSize="small" />
                  </div>
                  <span className="text-xs font-bold text-text-primary group-hover:text-accent-indigo">
                    My Orders & Service History
                  </span>
                </div>
                <span className="text-xs text-text-muted">→</span>
              </Link>

              <Link
                href="/health-card"
                className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-bg transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <MedicalServicesIcon fontSize="small" />
                  </div>
                  <span className="text-xs font-bold text-text-primary group-hover:text-accent-emerald">
                    Home Health Assessment Card
                  </span>
                </div>
                <span className="text-xs text-text-muted">→</span>
              </Link>

              <Link
                href="/worker/register"
                className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-bg transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <ShieldIcon fontSize="small" />
                  </div>
                  <span className="text-xs font-bold text-text-primary group-hover:text-amber-600">
                    Register as Service Partner
                  </span>
                </div>
                <span className="text-xs text-text-muted">→</span>
              </Link>
            </div>
          </div>

          {/* ─── RIGHT COLUMN: Saved Addresses & Security Preferences ──────── */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Saved Addresses Section */}
            <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Saved Service Addresses</h3>
                  <p className="text-xs text-text-muted">Manage your delivery locations in Prayagraj</p>
                </div>
                <button
                  onClick={() => setShowAddAddrModal(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-brand-black text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all"
                >
                  <AddIcon style={{ fontSize: 16 }} /> Add New Address
                </button>
              </div>

              {/* Address Cards List */}
              <div className="grid sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={clsx(
                      "p-4 rounded-xl border transition-all flex flex-col justify-between relative",
                      addr.isDefault
                        ? "border-brand-black bg-brand-bg/50 shadow-xs"
                        : "border-brand-border bg-white hover:border-gray-400"
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-gray-100 text-text-primary text-[11px] font-extrabold rounded-md uppercase">
                          {addr.label === "Home" && <HomeIcon style={{ fontSize: 13 }} />}
                          {addr.label === "Office" && <WorkIcon style={{ fontSize: 13 }} />}
                          {addr.label === "Shop" && <StorefrontIcon style={{ fontSize: 13 }} />}
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            Default Address
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-text-primary mt-1">{addr.line1}</p>
                      {addr.line2 && <p className="text-xs text-text-muted">{addr.line2}</p>}
                      <p className="text-xs text-text-muted mt-1">
                        {addr.city}, {addr.state} - <span className="font-bold text-text-primary">{addr.pincode}</span>
                      </p>
                    </div>

                    {!addr.isDefault && (
                      <div className="mt-4 pt-3 border-t border-brand-border flex items-center justify-between">
                        <button
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="text-[11px] font-bold text-accent-indigo hover:underline"
                        >
                          Set as Default
                        </button>
                        <button
                          onClick={() => setAddresses((prev) => prev.filter((a) => a.id !== addr.id))}
                          className="text-[11px] font-semibold text-red-500 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Modal for Adding New Address */}
            {showAddAddrModal && (
              <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white border border-brand-border rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-scale-up">
                  <div className="flex items-center justify-between border-b border-brand-border pb-3">
                    <h4 className="text-base font-bold text-text-primary">Add Saved Address</h4>
                    <button onClick={() => setShowAddAddrModal(false)} className="text-xs text-text-muted hover:text-black font-bold">
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleAddAddress} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Address Label</label>
                      <div className="flex gap-2">
                        {(["Home", "Office", "Shop", "Other"] as const).map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => setNewLabel(lbl)}
                            className={clsx(
                              "px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex-1",
                              newLabel === lbl
                                ? "bg-brand-black text-white border-brand-black"
                                : "border-brand-border text-text-secondary hover:border-brand-black"
                            )}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Address Line (House/Street)</label>
                      <input
                        type="text"
                        value={newLine1}
                        onChange={(e) => setNewLine1(e.target.value)}
                        placeholder="e.g. House 54, Civil Lines"
                        className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">City</label>
                        <input
                          type="text"
                          value="Prayagraj"
                          disabled
                          className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium bg-gray-100 text-text-muted"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Pincode</label>
                        <input
                          type="text"
                          value={newPincode}
                          onChange={(e) => setNewPincode(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-brand-border">
                      <button
                        type="button"
                        onClick={() => setShowAddAddrModal(false)}
                        className="px-4 py-2 bg-gray-100 text-text-secondary text-xs font-bold rounded-xl"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-brand-black text-white text-xs font-bold rounded-xl hover:bg-slate-800"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Notification & Communication Preferences */}
            <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <NotificationsIcon className="text-accent-indigo" />
                <h3 className="text-lg font-bold text-text-primary">Communication Preferences</h3>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between p-3 bg-brand-bg rounded-xl">
                  <div>
                    <p className="text-xs font-bold text-text-primary">WhatsApp Booking & OTP Notifications</p>
                    <p className="text-[11px] text-text-muted">Receive live technician status updates on WhatsApp</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifWhatsapp}
                    onChange={(e) => setNotifWhatsapp(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-brand-bg rounded-xl">
                  <div>
                    <p className="text-xs font-bold text-text-primary">SMS Invoices & Reminders</p>
                    <p className="text-[11px] text-text-muted">Receive SMS receipt confirmation upon job completion</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifSms}
                    onChange={(e) => setNotifSms(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Safety & Guarantee Note */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-3">
              <ShieldIcon className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">30-Day Homies Guarantee</h4>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  Every service booked through Homies includes ₹10,000 property damage protection and a 30-day rework warranty.
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
