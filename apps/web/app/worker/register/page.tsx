"use client";

import React, { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";

// MUI Icons
import HandymanIcon from "@mui/icons-material/Handyman";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import ShieldIcon from "@mui/icons-material/Shield";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import PhoneIcon from "@mui/icons-material/Phone";
import StarIcon from "@mui/icons-material/Star";
import NavigationIcon from "@mui/icons-material/Navigation";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import LockIcon from "@mui/icons-material/Lock";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BadgeIcon from "@mui/icons-material/Badge";

import { METRO_CITIES, CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

// ─── Earning Rates per Category ─────────────────────────────────────────────

const EARNING_RATES: Record<string, { avgPayout: number; name: string }> = {
  electrical: { avgPayout: 320, name: "Electrician" },
  plumbing: { avgPayout: 350, name: "Plumber" },
  appliances: { avgPayout: 450, name: "AC & Appliance Tech" },
  cleaning: { avgPayout: 600, name: "Cleaning Specialist" },
  carpentry: { avgPayout: 380, name: "Carpenter" },
  painting: { avgPayout: 800, name: "Painter & Waterproofing" },
};

export default function WorkerRegisterPage() {
  const [activeTab, setActiveTab] = useState<"register" | "demo_dashboard">("register");

  // Registration Form State
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Personal Details
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>(["Civil Lines", "Katra", "Naini"]);

  // Step 2: Trade & Skills
  const [selectedCategory, setSelectedCategory] = useState<string>("electrical");
  const [selectedSubskills, setSelectedSubskills] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState<string>("3-5 years");
  const [hasOwnTools, setHasOwnTools] = useState<boolean>(true);

  // Step 3: KYC & Bank
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [bankAccount, setBankAcc] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [upiId, setUpiId] = useState("");
  const [aadhaarUploaded, setAadhaarUploaded] = useState(false);
  const [panUploaded, setPanUploaded] = useState(false);

  // Earnings Calculator State
  const [calcSkill, setCalcSkill] = useState<string>("electrical");
  const [calcJobsPerDay, setCalcJobsPerDay] = useState<number>(4);

  // Form Validation Errors
  const [error, setError] = useState("");

  // Demo Technician Dashboard States
  const [isOnline, setIsOnline] = useState(true);
  const [jobStatus, setJobStatus] = useState<"idle" | "incoming" | "accepted" | "started" | "completed">("idle");
  const [startOtpInput, setStartOtpInput] = useState("");
  const [endOtpInput, setEndOtpInput] = useState("");
  const [beforePhoto, setBeforePhoto] = useState(false);
  const [afterPhoto, setAfterPhoto] = useState(false);
  const [todayEarnings, setTodayEarnings] = useState(1350);
  const [completedJobsCount, setCompletedJobsCount] = useState(3);

  // Calculate monthly earnings
  const rateInfo = EARNING_RATES[calcSkill] || EARNING_RATES.electrical;
  const estimatedMonthly = rateInfo.avgPayout * calcJobsPerDay * 26;

  const toggleArea = (area: string) => {
    if (selectedAreas.includes(area)) {
      if (selectedAreas.length > 1) {
        setSelectedAreas(selectedAreas.filter((a) => a !== area));
      }
    } else {
      setSelectedAreas([...selectedAreas, area]);
    }
  };

  const toggleSubskill = (sub: string) => {
    if (selectedSubskills.includes(sub)) {
      setSelectedSubskills(selectedSubskills.filter((s) => s !== sub));
    } else {
      setSelectedSubskills([...selectedSubskills, sub]);
    }
  };

  const handleNextStep1 = () => {
    if (!fullName.trim()) {
      setError("Please enter your full name as on Aadhaar.");
      return;
    }
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleNextStep2 = () => {
    setError("");
    setStep(3);
  };

  const handleNextStep3 = () => {
    if (aadhaarNumber.length < 12) {
      setError("Please enter a valid 12-digit Aadhaar number.");
      return;
    }
    setError("");
    setStep(4);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* ── Top Partner Navigation Header ── */}
      <header className="bg-slate-950 text-white sticky top-0 z-40 border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center font-black text-slate-950 text-base shadow-md">
                H
              </div>
              <span className="font-black text-xl tracking-tight text-white">
                Homies<span className="text-emerald-400">Partner</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              <LocationOnIcon style={{ fontSize: 13 }} /> Prayagraj Hub
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-bold">
              <button
                onClick={() => setActiveTab("register")}
                className={clsx(
                  "px-3.5 py-1.5 rounded-lg transition-all",
                  activeTab === "register" ? "bg-emerald-500 text-slate-950 font-black shadow-md" : "text-gray-300 hover:text-white"
                )}
              >
                Join as Partner
              </button>
              <button
                onClick={() => setActiveTab("demo_dashboard")}
                className={clsx(
                  "px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5",
                  activeTab === "demo_dashboard" ? "bg-emerald-500 text-slate-950 font-black shadow-md" : "text-gray-300 hover:text-white"
                )}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Job Demo
              </button>
            </div>

            <a
              href="tel:+919876543210"
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white transition-colors border border-slate-800 px-3 py-1.5 rounded-xl bg-slate-900"
            >
              <PhoneIcon style={{ fontSize: 15 }} className="text-emerald-400" />
              Helpline: +91 98765 43210
            </a>
          </div>
        </div>
      </header>

      {/* ── TAB 1: PARTNER REGISTRATION & LANDING ── */}
      {activeTab === "register" && (
        <main>
          {/* ── High-Impact Hero Banner ── */}
          <section className="bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white py-12 px-4 sm:px-6 relative overflow-hidden">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black backdrop-blur-md">
                  <VerifiedUserIcon style={{ fontSize: 16 }} />
                  Now Onboarding Professionals Across Prayagraj
                </div>

                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
                  Earn Up To <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">₹45,000 / month</span> In Prayagraj
                </h1>

                <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-2xl font-medium">
                  Become a certified technician on HomiesApp. Get daily instant bank payouts, guaranteed customer jobs in Civil Lines, Naini, Katra, Allahpur & all local areas, plus free safety insurance.
                </p>

                {/* Key Benefits Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  <div className="flex items-center gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-md">
                    <AccountBalanceWalletIcon className="text-emerald-400" style={{ fontSize: 24 }} />
                    <div>
                      <p className="text-[11px] text-gray-300 font-semibold">Daily Payout</p>
                      <p className="text-sm font-black text-white">Direct to Bank</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-md">
                    <HandymanIcon className="text-amber-400" style={{ fontSize: 24 }} />
                    <div>
                      <p className="text-[11px] text-gray-300 font-semibold">Free Support</p>
                      <p className="text-sm font-black text-white">Uniform & Kit</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-md col-span-2 sm:col-span-1">
                    <ShieldIcon className="text-indigo-400" style={{ fontSize: 24 }} />
                    <div>
                      <p className="text-[11px] text-gray-300 font-semibold">Accident Cover</p>
                      <p className="text-sm font-black text-white">₹3 Lakh Cover</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Interactive Earnings Calculator ── */}
              <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 shadow-2xl border-2 border-slate-200">
                <div className="flex items-center justify-between mb-4 border-b-2 border-slate-100 pb-3">
                  <div>
                    <h3 className="font-black text-lg text-slate-950">Earnings Calculator</h3>
                    <p className="text-xs text-slate-500 font-semibold">Estimate your monthly income in Prayagraj</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-black">
                    LIVE ESTIMATE
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black text-slate-800 block mb-1.5">
                      Select Your Skilled Trade
                    </label>
                    <select
                      value={calcSkill}
                      onChange={(e) => setCalcSkill(e.target.value)}
                      className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-extrabold text-slate-900 focus:outline-none focus:border-indigo-600 transition-all"
                    >
                      <option value="electrical">⚡ Electrician</option>
                      <option value="plumbing">🚰 Plumber</option>
                      <option value="appliances">❄️ AC & Appliance Technician</option>
                      <option value="cleaning">🧹 Cleaning Specialist</option>
                      <option value="carpentry">🪚 Carpenter</option>
                      <option value="painting">🎨 Painter & Waterproofing</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1 text-xs">
                      <span className="font-extrabold text-slate-700">Expected Jobs / Day</span>
                      <span className="font-black text-emerald-700 text-sm">{calcJobsPerDay} Jobs / Day</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={8}
                      value={calcJobsPerDay}
                      onChange={(e) => setCalcJobsPerDay(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer h-2.5 bg-slate-200 rounded-lg"
                    />
                    <div className="flex justify-between text-[11px] font-bold text-slate-500 mt-1">
                      <span>2 jobs (Part-time)</span>
                      <span>5 jobs (Full-time)</span>
                      <span>8 jobs (Pro)</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 text-white rounded-2xl p-5 text-center border-2 border-slate-800">
                    <p className="text-xs text-gray-300 font-semibold">Estimated Monthly Take-Home</p>
                    <p className="text-3xl sm:text-4xl font-black text-emerald-400 my-1">
                      ₹{estimatedMonthly.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-gray-400 font-medium">
                      {calcJobsPerDay} jobs/day × 26 working days @ ₹{rateInfo.avgPayout}/job avg payout
                    </p>
                  </div>

                  <Button
                    fullWidth
                    size="lg"
                    onClick={() => {
                      setSelectedCategory(calcSkill);
                      const element = document.getElementById("onboarding-form");
                      element?.scrollIntoView({ behavior: "smooth" });
                    }}
                    rightIcon={<ArrowForwardIcon fontSize="small" />}
                  >
                    Apply Now for {rateInfo.name}
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* ── 4-STEP ONBOARDING WIZARD FORM ── */}
          <section id="onboarding-form" className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
            <div className="bg-white rounded-3xl shadow-xl border-2 border-slate-200 overflow-hidden">
              
              {/* Stepper Header */}
              <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800">
                <div className="flex items-center justify-between max-w-2xl mx-auto">
                  <div className={clsx("flex items-center gap-2 text-xs font-black", step >= 1 ? "text-emerald-400" : "text-gray-500")}>
                    <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center font-black text-sm", step >= 1 ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-gray-400")}>
                      1
                    </div>
                    <span className="hidden sm:inline">Basic Info</span>
                  </div>

                  <div className={clsx("h-1 flex-1 mx-2 sm:mx-4 rounded", step >= 2 ? "bg-emerald-500" : "bg-slate-800")} />

                  <div className={clsx("flex items-center gap-2 text-xs font-black", step >= 2 ? "text-emerald-400" : "text-gray-500")}>
                    <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center font-black text-sm", step >= 2 ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-gray-400")}>
                      2
                    </div>
                    <span className="hidden sm:inline">Trade & Skills</span>
                  </div>

                  <div className={clsx("h-1 flex-1 mx-2 sm:mx-4 rounded", step >= 3 ? "bg-emerald-500" : "bg-slate-800")} />

                  <div className={clsx("flex items-center gap-2 text-xs font-black", step >= 3 ? "text-emerald-400" : "text-gray-500")}>
                    <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center font-black text-sm", step >= 3 ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-gray-400")}>
                      3
                    </div>
                    <span className="hidden sm:inline">KYC & Bank</span>
                  </div>

                  <div className={clsx("h-1 flex-1 mx-2 sm:mx-4 rounded", step >= 4 ? "bg-emerald-500" : "bg-slate-800")} />

                  <div className={clsx("flex items-center gap-2 text-xs font-black", step >= 4 ? "text-emerald-400" : "text-gray-500")}>
                    <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center font-black text-sm", step >= 4 ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-gray-400")}>
                      4
                    </div>
                    <span className="hidden sm:inline">Approval</span>
                  </div>
                </div>
              </div>

              {/* Form Body */}
              <div className="p-6 sm:p-8">
                {error && (
                  <div className="mb-6 p-4 bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {/* ── STEP 1: Personal Details ── */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-black text-slate-950">Step 1: Personal & Contact Details</h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        Provide your details to register as an active service partner in Prayagraj.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Full Name (as on Aadhaar Card) *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Ramesh Kumar Verma"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Mobile Number (for Job OTPs & App) *
                        </label>
                        <div className="flex gap-2">
                          <span className="px-3 py-2.5 bg-slate-100 border-2 border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 flex items-center">
                            🇮🇳 +91
                          </span>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="10-digit mobile number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                            className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Alternate / Emergency Contact Number
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="Optional family member number"
                          value={altPhone}
                          onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, ""))}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Primary Operating Hub
                        </label>
                        <input
                          type="text"
                          disabled
                          value="Prayagraj, Uttar Pradesh"
                          className="w-full px-4 py-2.5 bg-slate-100 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-700 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* Preferred Localities Multi-Select */}
                    <div>
                      <label className="text-xs font-black text-slate-800 block mb-1.5">
                        Preferred Service Localities in Prayagraj (Select areas where you can travel for jobs)
                      </label>
                      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 border-2 border-slate-200 rounded-2xl bg-slate-50">
                        {METRO_CITIES.slice(0, 16).map((loc) => {
                          const isSelected = selectedAreas.includes(loc.city);
                          return (
                            <button
                              key={loc.city}
                              type="button"
                              onClick={() => toggleArea(loc.city)}
                              className={clsx(
                                "px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border-2",
                                isSelected
                                  ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                              )}
                            >
                              {isSelected ? "✓ " : "+ "}
                              {loc.city} ({loc.pincode})
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-500 mt-1">
                        Selected {selectedAreas.length} area(s). Technicians covering 3+ localities receive 40% more booking leads.
                      </p>
                    </div>

                    <div className="pt-4 border-t-2 border-slate-100 flex justify-end">
                      <Button size="lg" onClick={handleNextStep1} rightIcon={<ArrowForwardIcon fontSize="small" />}>
                        Continue to Trade Selection
                      </Button>
                    </div>
                  </div>
                )}

                {/* ── STEP 2: Trade & Skills ── */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-black text-slate-950">Step 2: Trade & Specialisation</h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        Select your primary field of work and sub-skills to receive relevant customer bookings.
                      </p>
                    </div>

                    {/* Trade Categories */}
                    <div>
                      <label className="text-xs font-black text-slate-800 block mb-2">
                        Select Your Primary Category *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {CATEGORIES.map((cat) => {
                          const isSelected = selectedCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setSelectedCategory(cat.id);
                                setSelectedSubskills([]);
                              }}
                              className={clsx(
                                "p-4 rounded-2xl border-2 text-left transition-all flex flex-col justify-between h-28 shadow-sm",
                                isSelected
                                  ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20"
                                  : "border-slate-200 bg-white hover:border-slate-400 text-slate-900"
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-950">{cat.label}</span>
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs" style={{ backgroundColor: cat.bgColor, color: cat.color }}>
                                  {cat.label[0]}
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-slate-500">{cat.subcategories.length} sub-services</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sub-skills checkboxes */}
                    <div>
                      <label className="text-xs font-black text-slate-800 block mb-2">
                        Select Services You Can Perform ({CATEGORIES.find((c) => c.id === selectedCategory)?.label})
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200">
                        {CATEGORIES.find((c) => c.id === selectedCategory)?.subcategories.map((sub) => {
                          const checked = selectedSubskills.includes(sub);
                          return (
                            <label
                              key={sub}
                              className={clsx(
                                "flex items-center gap-2.5 p-3 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all",
                                checked ? "bg-white border-indigo-600 text-indigo-700 shadow-sm" : "bg-white border-slate-200 text-slate-700"
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSubskill(sub)}
                                className="accent-indigo-600 w-4 h-4 rounded"
                              />
                              {sub}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Experience & Tools */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Years of Work Experience *
                        </label>
                        <select
                          value={experienceYears}
                          onChange={(e) => setExperienceYears(e.target.value)}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-extrabold text-slate-900 focus:outline-none focus:border-indigo-600"
                        >
                          <option value="1-2 years">1 - 2 Years</option>
                          <option value="3-5 years">3 - 5 Years</option>
                          <option value="5-10 years">5 - 10 Years</option>
                          <option value="10+ years">10+ Years (Master Tech)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Tool Kit Status
                        </label>
                        <div className="flex gap-4 pt-2">
                          <label className="flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                            <input
                              type="radio"
                              name="tools"
                              checked={hasOwnTools}
                              onChange={() => setHasOwnTools(true)}
                              className="accent-indigo-600 w-4 h-4"
                            />
                            I have my own tools
                          </label>
                          <label className="flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                            <input
                              type="radio"
                              name="tools"
                              checked={!hasOwnTools}
                              onChange={() => setHasOwnTools(false)}
                              className="accent-indigo-600 w-4 h-4"
                            />
                            Need Tool Kit
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t-2 border-slate-100 flex justify-between">
                      <Button variant="outline" onClick={() => setStep(1)} leftIcon={<ArrowBackIcon fontSize="small" />}>
                        Back
                      </Button>
                      <Button onClick={handleNextStep2} rightIcon={<ArrowForwardIcon fontSize="small" />}>
                        Continue to KYC & Banking
                      </Button>
                    </div>
                  </div>
                )}

                {/* ── STEP 3: KYC & Bank ── */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-black text-slate-950">Step 3: Identity Verification & Payout Bank</h2>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        Verification is mandatory for technician safety & instant daily earnings transfer.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          Aadhaar Card Number (12 Digits) *
                        </label>
                        <input
                          type="text"
                          maxLength={12}
                          placeholder="e.g. 5432 8901 2345"
                          value={aadhaarNumber}
                          onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ""))}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-extrabold text-slate-900 focus:outline-none focus:border-indigo-600"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black text-slate-800 block mb-1">
                          PAN Card Number (10 Characters)
                        </label>
                        <input
                          type="text"
                          maxLength={10}
                          placeholder="e.g. ABCDE1234F"
                          value={panNumber}
                          onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-extrabold text-slate-900 uppercase focus:outline-none focus:border-indigo-600"
                        />
                      </div>
                    </div>

                    {/* Upload Document Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border-2 border-dashed border-slate-300 rounded-2xl p-5 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                        <UploadFileIcon className="text-emerald-600 mb-1" style={{ fontSize: 32 }} />
                        <p className="text-xs font-black text-slate-900">Upload Aadhaar Front & Back</p>
                        <p className="text-[11px] text-slate-500 font-semibold mb-3">JPG, PNG or PDF (Max 5MB)</p>
                        <button
                          type="button"
                          onClick={() => setAadhaarUploaded(true)}
                          className={clsx(
                            "px-4 py-2 rounded-xl text-xs font-black transition-all border-2",
                            aadhaarUploaded ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-slate-950 text-white border-slate-950 hover:bg-slate-800"
                          )}
                        >
                          {aadhaarUploaded ? "✓ Aadhaar Attached" : "Choose File"}
                        </button>
                      </div>

                      <div className="border-2 border-dashed border-slate-300 rounded-2xl p-5 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                        <UploadFileIcon className="text-indigo-600 mb-1" style={{ fontSize: 32 }} />
                        <p className="text-xs font-black text-slate-900">Upload PAN Card Photo</p>
                        <p className="text-[11px] text-slate-500 font-semibold mb-3">JPG, PNG or PDF (Max 5MB)</p>
                        <button
                          type="button"
                          onClick={() => setPanUploaded(true)}
                          className={clsx(
                            "px-4 py-2 rounded-xl text-xs font-black transition-all border-2",
                            panUploaded ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-slate-950 text-white border-slate-950 hover:bg-slate-800"
                          )}
                        >
                          {panUploaded ? "✓ PAN Attached" : "Choose File"}
                        </button>
                      </div>
                    </div>

                    {/* Bank Details */}
                    <div className="border-t-2 border-slate-100 pt-5">
                      <h4 className="text-sm font-black text-slate-950 mb-3">
                        Bank Account for Daily Instant Earnings Payout
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs font-black text-slate-800 block mb-1">
                            Bank Account Number
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 0987654321"
                            value={bankAccount}
                            onChange={(e) => setBankAcc(e.target.value.replace(/\D/g, ""))}
                            className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-800 block mb-1">
                            IFSC Code
                          </label>
                          <input
                            type="text"
                            maxLength={11}
                            placeholder="e.g. SBIN0001234"
                            value={ifscCode}
                            onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                            className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-900 uppercase focus:outline-none focus:border-indigo-600"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-800 block mb-1">
                            UPI ID (GPay / PhonePe)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. name@upi"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t-2 border-slate-100 flex justify-between">
                      <Button variant="outline" onClick={() => setStep(2)} leftIcon={<ArrowBackIcon fontSize="small" />}>
                        Back
                      </Button>
                      <Button onClick={handleNextStep3} rightIcon={<ArrowForwardIcon fontSize="small" />}>
                        Submit Application
                      </Button>
                    </div>
                  </div>
                )}

                {/* ── STEP 4: Application Submitted & Approval Status ── */}
                {step === 4 && (
                  <div className="text-center py-6 space-y-6">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-300 shadow-md">
                      <CheckCircleIcon style={{ fontSize: 48 }} />
                    </div>

                    <div>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
                        Application Submitted Successfully!
                      </h2>
                      <p className="text-sm font-medium text-slate-600 mt-1.5 max-w-md mx-auto">
                        Welcome to HomiesApp Partner Network, <span className="font-black text-slate-950">{fullName || "Partner"}</span>! Your profile is now under review by our Prayagraj operations hub.
                      </p>
                    </div>

                    {/* Status Card */}
                    <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-6 max-w-md mx-auto text-left space-y-3 shadow-sm">
                      <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                        <span className="text-xs text-slate-500 font-bold">Partner Ref ID</span>
                        <span className="text-xs font-mono font-black text-slate-950 bg-slate-200 px-2 py-0.5 rounded">HMY-PRG-2026-8942</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                        <span className="text-xs text-slate-500 font-bold">Verification Status</span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                          Under Review (24h SLA)
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                        <span className="text-xs text-slate-500 font-bold">Operating Hub</span>
                        <span className="text-xs font-black text-slate-900">Prayagraj ({selectedAreas.length} Areas)</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-500 font-bold">Registered Trade</span>
                        <span className="text-xs font-black text-emerald-700">
                          {CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                        </span>
                      </div>
                    </div>

                    {/* Next Steps Box */}
                    <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-5 max-w-md mx-auto text-left text-xs space-y-2">
                      <p className="font-black text-emerald-950 text-sm">What happens next?</p>
                      <ul className="list-disc list-inside space-y-1.5 text-emerald-900 font-bold">
                        <li>Document verification call from Prayagraj Hub (+91 98765 43210).</li>
                        <li>Free Partner Induction & Safety Training at Civil Lines Hub.</li>
                        <li>HomiesApp Technician Uniform & ID Card issuance.</li>
                      </ul>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-md mx-auto">
                      <Button
                        fullWidth
                        size="lg"
                        onClick={() => setActiveTab("demo_dashboard")}
                        leftIcon={<PowerSettingsNewIcon fontSize="small" />}
                      >
                        Try Technician Demo Portal
                      </Button>
                      <Link href="/" className="w-full">
                        <Button fullWidth variant="outline" size="lg">
                          Return to Customer Site
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ── TAB 2: INTERACTIVE TECHNICIAN WORKING DEMO DASHBOARD ── */}
      {activeTab === "demo_dashboard" && (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
          {/* Working Header Banner */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-14 h-14 bg-emerald-500 text-slate-950 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                  RK
                </div>
                <span className={clsx("absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-950", isOnline ? "bg-emerald-400" : "bg-gray-400")} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-lg text-white">Ramesh Kumar (Master Pro)</h2>
                  <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black rounded-full">
                    VERIFIED PARTNER
                  </span>
                </div>
                <p className="text-xs text-gray-300 font-medium mt-0.5">
                  Electrician & AC Tech • 📍 Prayagraj (Civil Lines, Katra, Naini) • 4.92 ⭐ (184 Jobs)
                </p>
              </div>
            </div>

            {/* Online / Offline Toggle */}
            <div className="flex items-center gap-3 bg-slate-900 p-2 rounded-2xl border border-slate-800 w-full sm:w-auto justify-between">
              <span className="text-xs font-bold text-gray-300">
                Duty Status: <span className={isOnline ? "text-emerald-400 font-black" : "text-gray-400"}>{isOnline ? "ONLINE" : "OFFLINE"}</span>
              </span>
              <button
                onClick={() => setIsOnline(!isOnline)}
                className={clsx(
                  "px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-md",
                  isOnline ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-gray-300"
                )}
              >
                <PowerSettingsNewIcon style={{ fontSize: 16 }} />
                {isOnline ? "GO OFFLINE" : "GO ONLINE"}
              </button>
            </div>
          </div>

          {/* Today Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-extrabold">Today&apos;s Earnings</p>
              <p className="text-3xl font-black text-emerald-700 mt-1">₹{todayEarnings}</p>
              <p className="text-[11px] text-slate-500 font-semibold">Instant transfer ready</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-extrabold">Completed Jobs</p>
              <p className="text-3xl font-black text-slate-950 mt-1">{completedJobsCount}</p>
              <p className="text-[11px] text-emerald-700 font-extrabold">100% On-Time SLA</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-extrabold">Acceptance Rate</p>
              <p className="text-3xl font-black text-slate-950 mt-1">96.4%</p>
              <p className="text-[11px] text-slate-500 font-semibold">Top 5% in Prayagraj</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-extrabold">Wallet Balance</p>
              <p className="text-3xl font-black text-indigo-700 mt-1">₹2,450</p>
              <button
                onClick={() => alert("Payout request submitted! ₹2,450 credited to your UPI account within 60 seconds.")}
                className="text-[11px] font-black text-emerald-700 hover:underline mt-0.5 block"
              >
                Request Payout →
              </button>
            </div>
          </div>

          {/* ── LIVE DISPATCH & JOB WORKFLOW SIMULATOR ── */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-md overflow-hidden">
            <div className="bg-slate-950 text-white p-5 flex justify-between items-center border-b border-slate-800">
              <div>
                <h3 className="font-black text-base text-white">Live Technician Job Console</h3>
                <p className="text-xs text-gray-400 font-medium">Real-time customer dispatch, start/end OTP verification & photo proof</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                Interactive Console
              </span>
            </div>

            <div className="p-6">
              {/* IDLE STATE */}
              {jobStatus === "idle" && (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-pulse border-2 border-emerald-300">
                    <NavigationIcon style={{ fontSize: 32 }} />
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-slate-950">
                      {isOnline ? "Searching for booking leads in Prayagraj..." : "You are currently Offline"}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 max-w-sm mx-auto mt-1">
                      {isOnline
                        ? "Standing by in Civil Lines. Incoming customer booking requests within 5 km radius will appear here."
                        : "Turn duty status to ONLINE above to start receiving customer jobs."}
                    </p>
                  </div>

                  {isOnline && (
                    <Button
                      onClick={() => setJobStatus("incoming")}
                      leftIcon={<QrCode2Icon fontSize="small" />}
                    >
                      Simulate Incoming Booking Lead
                    </Button>
                  )}
                </div>
              )}

              {/* INCOMING JOB LEAD STATE */}
              {jobStatus === "incoming" && (
                <div className="border-2 border-emerald-500 rounded-3xl p-6 bg-emerald-50/60 space-y-5 animate-fade-in shadow-md">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-600 animate-ping" />
                      <span className="text-xs font-black text-emerald-800 uppercase tracking-wider">
                        New Booking Lead (Prayagraj)
                      </span>
                    </div>
                    <span className="text-xs font-black text-rose-700 bg-rose-100 border border-rose-300 px-3 py-1 rounded-full">
                      Accept within 28s
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-5 rounded-2xl border-2 border-emerald-200 shadow-sm">
                    <div>
                      <p className="text-xs text-slate-500 font-bold">Service Requested</p>
                      <p className="font-black text-base text-slate-950">Fan Installation & Switchboard Repair</p>
                      <p className="text-xs font-bold text-indigo-700 mt-0.5">Category: Electrician</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 font-bold">Customer Location</p>
                      <p className="font-extrabold text-sm text-slate-900">Flat 302, Green Valley Apartments</p>
                      <p className="text-xs text-emerald-700 font-black">📍 Civil Lines, Prayagraj (1.4 km away)</p>
                    </div>

                    <div className="border-t border-slate-200 pt-3 sm:col-span-2 flex justify-between items-center">
                      <div>
                        <p className="text-xs text-slate-500 font-bold">Technician Payout</p>
                        <p className="text-2xl font-black text-emerald-700">₹350 Instant Payout</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 font-bold">Scheduled Slot</p>
                        <p className="text-xs font-extrabold text-slate-900">Today • 2:30 PM - 3:30 PM</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      fullWidth
                      size="lg"
                      onClick={() => setJobStatus("accepted")}
                      leftIcon={<CheckCircleIcon fontSize="small" />}
                    >
                      Accept Booking Lead
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setJobStatus("idle")}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              )}

              {/* ACCEPTED JOB STATE (ON THE WAY) */}
              {jobStatus === "accepted" && (
                <div className="space-y-4">
                  <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-5 flex justify-between items-center shadow-sm">
                    <div>
                      <span className="text-xs font-black text-indigo-900 block">JOB ACCEPTED • ON THE WAY</span>
                      <p className="text-sm font-black text-slate-950">Customer: Anand Sharma (+91 98765 11223)</p>
                      <p className="text-xs font-bold text-slate-600">📍 Flat 302, Green Valley, Civil Lines, Prayagraj</p>
                    </div>
                    <a
                      href="https://maps.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 hover:bg-indigo-700 shadow-md"
                    >
                      <NavigationIcon fontSize="small" />
                      Open Maps
                    </a>
                  </div>

                  {/* Start Job OTP verification box */}
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <LockIcon className="text-amber-500" fontSize="small" />
                      <h4 className="font-black text-sm text-slate-950">
                        Step 1: Enter Start OTP from Customer
                      </h4>
                    </div>
                    <p className="text-xs font-medium text-slate-600">
                      Ask customer for their 4-digit Start OTP before commencing work (Demo OTP: <strong className="text-slate-950 font-black">1234</strong>)
                    </p>
                    <div className="flex gap-2 max-w-xs">
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="Start OTP (1234)"
                        value={startOtpInput}
                        onChange={(e) => setStartOtpInput(e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-xl text-center font-black tracking-widest text-sm focus:outline-none focus:border-emerald-600"
                      />
                      <Button
                        disabled={startOtpInput !== "1234"}
                        onClick={() => setJobStatus("started")}
                      >
                        Verify OTP & Start
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* STARTED JOB STATE (WORK IN PROGRESS) */}
              {jobStatus === "started" && (
                <div className="space-y-4">
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 shadow-sm">
                    <span className="text-xs font-black text-amber-900 block">JOB STARTED • WORK IN PROGRESS</span>
                    <p className="text-sm font-black text-slate-950">Fan Installation & Switchboard Repair</p>
                  </div>

                  {/* Photo Verification Gate */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className={clsx("p-5 border-2 rounded-2xl text-center space-y-2 shadow-sm", beforePhoto ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200")}>
                      <PhotoCameraIcon className={beforePhoto ? "text-emerald-600" : "text-slate-400"} style={{ fontSize: 32 }} />
                      <p className="text-xs font-black text-slate-900">1. Before Repair Photo</p>
                      <button
                        onClick={() => setBeforePhoto(true)}
                        className={clsx("px-4 py-2 rounded-xl text-xs font-black transition-all border-2", beforePhoto ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-950 text-white border-slate-950")}
                      >
                        {beforePhoto ? "✓ Photo Captured" : "Capture Before Photo"}
                      </button>
                    </div>

                    <div className={clsx("p-5 border-2 rounded-2xl text-center space-y-2 shadow-sm", afterPhoto ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200")}>
                      <PhotoCameraIcon className={afterPhoto ? "text-emerald-600" : "text-slate-400"} style={{ fontSize: 32 }} />
                      <p className="text-xs font-black text-slate-900">2. After Repair Photo</p>
                      <button
                        onClick={() => setAfterPhoto(true)}
                        className={clsx("px-4 py-2 rounded-xl text-xs font-black transition-all border-2", afterPhoto ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-950 text-white border-slate-950")}
                      >
                        {afterPhoto ? "✓ Photo Captured" : "Capture After Photo"}
                      </button>
                    </div>
                  </div>

                  {/* End Job OTP Box */}
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <LockIcon className="text-emerald-600" fontSize="small" />
                      <h4 className="font-black text-sm text-slate-950">
                        Step 2: Enter End OTP to Complete Job
                      </h4>
                    </div>
                    <p className="text-xs font-medium text-slate-600">
                      Ask customer for End OTP after completing repair (Demo OTP: <strong className="text-slate-950 font-black">5678</strong>)
                    </p>
                    <div className="flex gap-2 max-w-xs">
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="End OTP (5678)"
                        value={endOtpInput}
                        onChange={(e) => setEndOtpInput(e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-xl text-center font-black tracking-widest text-sm focus:outline-none focus:border-emerald-600"
                      />
                      <Button
                        disabled={endOtpInput !== "5678" || !beforePhoto || !afterPhoto}
                        onClick={() => {
                          setJobStatus("completed");
                          setTodayEarnings((prev) => prev + 350);
                          setCompletedJobsCount((prev) => prev + 1);
                        }}
                      >
                        Complete Job
                      </Button>
                    </div>
                    {(!beforePhoto || !afterPhoto) && (
                      <p className="text-[11px] text-amber-800 font-extrabold">
                        * Please capture both Before & After photos above to enable End OTP completion.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* COMPLETED JOB STATE */}
              {jobStatus === "completed" && (
                <div className="text-center py-8 space-y-4 bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 animate-fade-in shadow-md">
                  <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                    <CheckCircleIcon style={{ fontSize: 44 }} />
                  </div>
                  <div>
                    <h4 className="font-black text-2xl text-slate-950">Job Completed Successfully!</h4>
                    <p className="text-xs font-bold text-slate-600 mt-1">
                      ₹350 payout credited to your wallet balance instantly.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border-2 border-emerald-200 inline-block text-left text-xs space-y-1.5 shadow-sm">
                    <p className="font-black text-slate-950">Job Summary:</p>
                    <p className="text-slate-600 font-bold">• Service: Fan & Switchboard Installation</p>
                    <p className="text-slate-600 font-bold">• Customer Rating: 5.0 ⭐⭐⭐⭐⭐</p>
                    <p className="text-emerald-700 font-black">• Updated Wallet Balance: ₹2,800</p>
                  </div>
                  <div>
                    <Button
                      onClick={() => {
                        setJobStatus("idle");
                        setStartOtpInput("");
                        setEndOtpInput("");
                        setBeforePhoto(false);
                        setAfterPhoto(false);
                      }}
                    >
                      Return to Job Search Console
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
