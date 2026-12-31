"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import HomeIcon from "@mui/icons-material/Home";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import KitchenIcon from "@mui/icons-material/Kitchen";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BuildIcon from "@mui/icons-material/Build";
import RefreshIcon from "@mui/icons-material/Refresh";
import ShareIcon from "@mui/icons-material/Share";
import ShieldIcon from "@mui/icons-material/Shield";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";

import { calculateHealthScore, type ScoreBreakdown } from "@/lib/health-score";
import {
  resolveActiveHealthCard,
  saveLocalHealthCard,
  syncHealthCardToProfile,
} from "@/lib/health-card-storage";
import { useAuthStore, useCartStore } from "@/lib/store";
import { useLiveCatalog } from "@/lib/use-catalog";
import type {
  AIHealthCardReport,
  ApplianceRecord,
  HealthCardData,
  HealthCardPriorityAction,
  Service,
} from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SafetyScoreGauge } from "./SafetyScoreGauge";

const STEPS = [
  { id: "house", label: "Home Profile", icon: <HomeIcon fontSize="small" /> },
  { id: "electrical", label: "Electrical", icon: <ElectricalServicesIcon fontSize="small" /> },
  { id: "plumbing", label: "Plumbing", icon: <PlumbingIcon fontSize="small" /> },
  { id: "appliances", label: "Appliances & AI", icon: <KitchenIcon fontSize="small" /> },
  { id: "result", label: "AI Safety Pass", icon: <CheckCircleIcon fontSize="small" /> },
];

const EMPTY_APPLIANCE: ApplianceRecord = {
  type: "AC",
  brand: "",
  purchaseYear: new Date().getFullYear(),
  lastServiceDate: "",
};

const DEFAULT_DATA: HealthCardData = {
  houseType: "apartment",
  floors: 1,
  rooms: 3,
  propertyAge: 8,
  wiringCondition: "good",
  mcbStatus: "functional",
  earthing: "present",
  pipelineAge: 6,
  waterPump: false,
  waterTankCondition: "good",
  appliances: [
    { type: "AC", brand: "Daikin", purchaseYear: 2023, lastServiceDate: "2026-04-10" },
    { type: "RO", brand: "Kent", purchaseYear: 2023, lastServiceDate: "2026-06-15" },
  ],
  notes: "",
};

const PRESETS: Array<{ name: string; desc: string; data: HealthCardData }> = [
  {
    name: "Modern 2BHK Apartment",
    desc: "Updated wiring, regular AC & RO upkeep",
    data: {
      houseType: "apartment",
      floors: 1,
      rooms: 2,
      propertyAge: 4,
      wiringCondition: "good",
      mcbStatus: "functional",
      earthing: "present",
      pipelineAge: 4,
      waterPump: false,
      waterTankCondition: "good",
      appliances: [
        { type: "AC", brand: "Voltas", purchaseYear: 2024, lastServiceDate: "2026-05-10" },
        { type: "RO", brand: "Kent", purchaseYear: 2024, lastServiceDate: "2026-06-01" },
      ],
      notes: "",
    },
  },
  {
    name: "Older Family House (15+ yrs)",
    desc: "Checks wiring load, tripped MCB & aging pipes",
    data: {
      houseType: "independent",
      floors: 2,
      rooms: 4,
      propertyAge: 18,
      wiringCondition: "average",
      mcbStatus: "tripped",
      earthing: "unknown",
      pipelineAge: 18,
      waterPump: true,
      waterTankCondition: "average",
      appliances: [
        { type: "AC", brand: "LG", purchaseYear: 2019, lastServiceDate: "2024-04-10" },
        { type: "RO", brand: "Aquaguard", purchaseYear: 2020, lastServiceDate: "2024-01-01" },
        { type: "Geyser", brand: "AO Smith", purchaseYear: 2018, lastServiceDate: "" },
      ],
      notes: "MCB trips occasionally when geyser and AC run together.",
    },
  },
];

const URGENCY_BADGE: Record<string, "muted" | "info" | "warning" | "danger"> = {
  low: "muted",
  medium: "info",
  high: "warning",
  emergency: "danger",
};

export function HealthCardWizard() {
  const router = useRouter();
  const { user, token, setUser, loginMethod } = useAuthStore();
  const { items: cartItems, addItem } = useCartStore();
  const { services } = useLiveCatalog();

  const [step, setStep] = useState(0);
  const [data, setData] = useState<HealthCardData>(DEFAULT_DATA);
  const [result, setResult] = useState<ScoreBreakdown | null>(null);
  const [aiReport, setAiReport] = useState<AIHealthCardReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved" | "local">("idle");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const syncInitiatedRef = useRef(false);

  useEffect(() => {
    const saved = resolveActiveHealthCard(user?.healthCard);
    if (saved) {
      setData(saved);
      setResult(calculateHealthScore(saved));
      if (saved.aiReport) setAiReport(saved.aiReport);
      if (!syncInitiatedRef.current) {
        setSyncState(user?.healthCard ? "saved" : "local");
      }
      setStep(4);
    }
  }, [user?.healthCard]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const update = (field: Partial<HealthCardData>) =>
    setData((d) => ({ ...d, ...field }));

  const addAppliance = () =>
    update({ appliances: [...data.appliances, { ...EMPTY_APPLIANCE }] });
  const removeAppliance = (i: number) =>
    update({ appliances: data.appliances.filter((_, idx) => idx !== i) });
  const updateAppliance = (i: number, field: Partial<ApplianceRecord>) =>
    update({
      appliances: data.appliances.map((a, idx) =>
        idx === i ? { ...a, ...field } : a
      ),
    });

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAnalyzeError("Upload a JPG, PNG, or WebP photo.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAnalyzeError("Photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setAnalyzeError("");
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const persistCompletedCard = async (
    cardToSave: HealthCardData,
    fallbackScore: ScoreBreakdown
  ) => {
    const finalCard: HealthCardData = {
      ...cardToSave,
      safetyScore: fallbackScore.total,
      alerts: fallbackScore.alerts.slice(0, 20),
    };
    saveLocalHealthCard(finalCard);
    if (user && token) {
      syncInitiatedRef.current = true;
      setSyncState("saving");
      setUser({ ...user, healthCard: finalCard }, token, loginMethod ?? "email");
      const synced = await syncHealthCardToProfile(finalCard, token);
      setSyncState(synced ? "saved" : "local");
    } else {
      syncInitiatedRef.current = true;
      setSyncState("local");
    }
  };

  const runAiHealthAudit = async (targetData: HealthCardData, moveStep = true) => {
    const localBreakdown = calculateHealthScore(targetData);
    setResult(localBreakdown);
    setAnalyzing(true);
    setAnalyzeError("");
    if (moveStep) setStep(4);

    try {
      let res: Response;
      if (photoFile) {
        const form = new FormData();
        form.append("healthCard", JSON.stringify(targetData));
        form.append("photo", photoFile);
        res = await fetch("/api/ai/health-card", { method: "POST", body: form });
      } else {
        res = await fetch("/api/ai/health-card", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ healthCard: targetData }),
        });
      }

      const payload = (await res.json().catch(() => null)) as {
        breakdown?: ScoreBreakdown;
        healthCard?: HealthCardData;
        report?: AIHealthCardReport;
        error?: string;
      } | null;

      if (!res.ok || !payload?.healthCard || !payload.report) {
        throw new Error(payload?.error || "Unable to complete AI Health Card analysis.");
      }

      setData(payload.healthCard);
      setResult(payload.breakdown ?? localBreakdown);
      setAiReport(payload.report);
      await persistCompletedCard(
        payload.healthCard,
        payload.breakdown ?? localBreakdown
      );
    } catch (err: unknown) {
      setAnalyzeError(
        err instanceof Error && err.message
          ? err.message
          : "AI diagnostic check failed — showing local safety index."
      );
      await persistCompletedCard(targetData, localBreakdown);
    } finally {
      setAnalyzing(false);
    }
  };

  const applyPreset = (presetData: HealthCardData) => {
    setData(presetData);
    void runAiHealthAudit(presetData, true);
  };

  const handleNext = () => {
    if (step === STEPS.length - 2) {
      void runAiHealthAudit(data, true);
    } else {
      setStep(step + 1);
    }
  };

  const resolveServiceForAction = (action: HealthCardPriorityAction): Service | undefined => {
    if (action.suggestedServiceId) {
      const byId = services.find((s) => s.id === action.suggestedServiceId);
      if (byId) return byId;
    }
    return services.find((s) => s.category === action.suggestedCategory) ?? services[0];
  };

  const handleBookService = (service: Service | undefined) => {
    if (!service) {
      router.push("/services");
      return;
    }
    const alreadyInCart = cartItems.some((c) => c.service.id === service.id);
    if (!alreadyInCart) addItem(service);
    router.push("/booking");
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const SelectRow = ({
    label,
    value,
    onChange,
    options,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
  }) => (
    <div className="space-y-2">
      <label className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
        {label}
      </label>
      <div
        className={clsx(
          "grid gap-2",
          options.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
        )}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={clsx(
              "py-2.5 px-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center text-center min-h-[42px]",
              value === o.value
                ? "border-primary bg-primary-tint text-primary ring-2 ring-primary/20 shadow-xs"
                : "border-line bg-surface text-ink-secondary hover:border-primary/40 hover:text-ink hover:bg-elevated"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Quick Presets Bar */}
      {step === 0 && (
        <div className="bg-gradient-to-r from-[#EDF5F3] via-[#E5F1ED] to-[#DDECE7] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] border border-primary/20 p-4 sm:p-5 rounded-2xl space-y-3 shadow-card">
          <div className="flex items-center gap-2">
            <AutoAwesomeIcon className="text-primary" fontSize="small" />
            <span className="text-xs font-extrabold text-ink uppercase tracking-wider">
              Instant 1-Click AI Health Check
            </span>
          </div>
          <p className="text-xs text-ink-secondary">
            Pick a preset profile to preview your AI Safety Pass immediately, or customize step-by-step below:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p.data)}
                className="text-left p-3.5 bg-surface hover:bg-elevated border border-line hover:border-primary/40 rounded-xl transition-all shadow-xs group block w-full"
              >
                <span className="flex justify-between items-center w-full gap-2">
                  <span className="text-xs font-bold text-ink group-hover:text-primary">
                    {p.name}
                  </span>
                  <ArrowForwardIcon className="text-ink-secondary group-hover:text-primary transition-transform group-hover:translate-x-0.5 text-sm shrink-0" />
                </span>
                <span className="block text-[11px] text-ink-secondary mt-0.5">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Assessment Container */}
      <div className="bg-surface border border-line rounded-3xl overflow-hidden shadow-card">
        {/* Step Indicator Header */}
        <div className="grid grid-cols-5 border-b border-line bg-elevated/70">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => idx <= step && setStep(idx)}
              disabled={idx > step}
              className={clsx(
                "py-3.5 px-2 flex flex-col items-center gap-1 text-center transition-all border-b-2",
                idx === step
                  ? "border-primary bg-surface text-primary font-bold"
                  : idx < step
                  ? "border-status-success text-status-success font-semibold hover:bg-surface/60"
                  : "border-transparent text-ink-secondary/60 cursor-not-allowed"
              )}
            >
              <span className="text-base">{s.icon}</span>
              <span className="text-[11px] hidden sm:block font-bold">{s.label}</span>
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-8">
          {/* ── Step 0: House Details ── */}
          {step === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-ink">1. Property &amp; Structural Details</h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Baseline building age and structure details for your Prayagraj safety rating.
                </p>
              </div>

              <SelectRow
                label="Property Type"
                value={data.houseType}
                onChange={(v) => update({ houseType: v as HealthCardData["houseType"] })}
                options={[
                  { value: "apartment", label: "Apartment" },
                  { value: "villa", label: "Villa" },
                  { value: "independent", label: "Independent" },
                  { value: "studio", label: "Studio / 1RK" },
                ]}
              />

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Floors"
                  type="number"
                  min={1}
                  max={50}
                  value={String(data.floors)}
                  onChange={(e) =>
                    update({ floors: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })
                  }
                />
                <Input
                  label="Rooms (BHK)"
                  type="number"
                  min={1}
                  max={20}
                  value={String(data.rooms)}
                  onChange={(e) =>
                    update({ rooms: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })
                  }
                />
                <Input
                  label="Age (Yrs)"
                  type="number"
                  min={0}
                  max={100}
                  value={String(data.propertyAge)}
                  onChange={(e) =>
                    update({ propertyAge: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                  }
                />
              </div>
            </div>
          )}

          {/* ── Step 1: Electrical ── */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-ink">2. Electrical Safety Check</h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Electrical faults cause over 60% of domestic appliance damage and outage incidents.
                </p>
              </div>

              <SelectRow
                label="Wiring Condition"
                value={data.wiringCondition}
                onChange={(v) => update({ wiringCondition: v as HealthCardData["wiringCondition"] })}
                options={[
                  { value: "good", label: "Good (Recent)" },
                  { value: "average", label: "Average" },
                  { value: "poor", label: "Poor / Old" },
                ]}
              />
              <SelectRow
                label="MCB / Circuit Breaker Status"
                value={data.mcbStatus}
                onChange={(v) => update({ mcbStatus: v as HealthCardData["mcbStatus"] })}
                options={[
                  { value: "functional", label: "Functional" },
                  { value: "tripped", label: "Trips Often" },
                  { value: "absent", label: "No MCB" },
                ]}
              />
              <SelectRow
                label="Earthing Status"
                value={data.earthing}
                onChange={(v) => update({ earthing: v as HealthCardData["earthing"] })}
                options={[
                  { value: "present", label: "Verified" },
                  { value: "absent", label: "No Earthing" },
                  { value: "unknown", label: "Not Sure" },
                ]}
              />
            </div>
          )}

          {/* ── Step 2: Plumbing ── */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-ink">3. Plumbing &amp; Water Systems</h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Evaluate pipeline wear, booster pump load, and water tank cleanliness.
                </p>
              </div>

              <Input
                label="Pipeline Age (years)"
                type="number"
                min={0}
                max={100}
                value={String(data.pipelineAge)}
                onChange={(e) =>
                  update({ pipelineAge: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                }
              />

              <SelectRow
                label="Overhead Water Tank Condition"
                value={data.waterTankCondition}
                onChange={(v) =>
                  update({ waterTankCondition: v as HealthCardData["waterTankCondition"] })
                }
                options={[
                  { value: "good", label: "Clean / Good" },
                  { value: "average", label: "Needs Clean" },
                  { value: "poor", label: "Damaged" },
                  { value: "none", label: "No Tank" },
                ]}
              />

              <div className="flex items-center gap-3 p-4 border border-line rounded-xl bg-elevated/60">
                <button
                  type="button"
                  role="switch"
                  aria-checked={data.waterPump}
                  aria-label="High-Pressure Water Pump Installed"
                  onClick={() => update({ waterPump: !data.waterPump })}
                  className={clsx(
                    "relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0",
                    data.waterPump ? "bg-primary-cta" : "bg-line"
                  )}
                >
                  <span
                    className={clsx(
                      "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200",
                      data.waterPump && "translate-x-6"
                    )}
                  />
                </button>
                <div>
                  <p className="text-xs font-bold text-ink">High-Pressure Water Pump Installed</p>
                  <p className="text-[11px] text-ink-secondary">
                    High line pressure accelerates leaks in pipes older than 15 years.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Appliances & AI Inspection Input ── */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-ink">
                    4. Appliances &amp; AI Photo/Symptom Scan
                  </h2>
                  <p className="text-xs text-ink-secondary mt-1">
                    Add major appliances and optionally attach a photo or symptom note for AI inspection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addAppliance}
                  className="flex items-center gap-1 px-3 py-2 bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold rounded-xl transition-colors shadow-xs shrink-0"
                >
                  <AddIcon fontSize="small" /> Add Appliance
                </button>
              </div>

              {data.appliances.length === 0 ? (
                <div className="text-center py-8 text-ink-secondary text-xs border border-dashed border-line rounded-2xl bg-elevated/40">
                  No appliances added yet. Click &quot;Add Appliance&quot; to include AC, RO, Geyser, or Fridge.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.appliances.map((appliance, i) => (
                    <div
                      key={i}
                      className="border border-line rounded-2xl p-4 space-y-3 bg-elevated/40"
                    >
                      <div className="flex items-center justify-between">
                        <select
                          aria-label={`Appliance ${i + 1} type`}
                          value={appliance.type}
                          onChange={(e) =>
                            updateAppliance(i, {
                              type: e.target.value as ApplianceRecord["type"],
                            })
                          }
                          className="text-xs font-bold text-ink border border-line rounded-lg px-2.5 py-1.5 bg-surface outline-none focus:border-primary"
                        >
                          {["AC", "RO", "Geyser", "Refrigerator", "Washing Machine"].map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Remove appliance ${i + 1}`}
                          onClick={() => removeAppliance(i)}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-accent-red hover:bg-accent-red-light transition-colors"
                        >
                          <DeleteIcon fontSize="small" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="Brand"
                          placeholder="e.g. Daikin, Kent"
                          value={appliance.brand}
                          onChange={(e) => updateAppliance(i, { brand: e.target.value })}
                        />
                        <Input
                          label="Purchase Year"
                          type="number"
                          min={1970}
                          max={new Date().getFullYear()}
                          value={String(appliance.purchaseYear)}
                          onChange={(e) =>
                            updateAppliance(i, {
                              purchaseYear: Number(e.target.value) || new Date().getFullYear(),
                            })
                          }
                        />
                      </div>
                      <Input
                        label="Last Serviced Date (Optional)"
                        type="date"
                        value={appliance.lastServiceDate ?? ""}
                        onChange={(e) =>
                          updateAppliance(i, { lastServiceDate: e.target.value })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Optional AI Symptom Notes & Photo */}
              <div className="border border-line rounded-2xl p-4 space-y-3 bg-primary-tint/30">
                <div className="flex items-center gap-2">
                  <AutoAwesomeIcon className="text-primary" fontSize="small" />
                  <p className="text-xs font-extrabold text-ink">
                    Optional AI Context (Fault Notes or Photo)
                  </p>
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={data.notes ?? ""}
                  onChange={(e) => update({ notes: e.target.value })}
                  placeholder="e.g. Wall dampness near bathroom, AC indoor unit dripping water, MCB heating up..."
                  className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xl text-xs sm:text-sm text-ink placeholder:text-ink-secondary focus:outline-none focus:border-primary resize-none"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                {photoPreview ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreview}
                      alt="Uploaded home inspection area"
                      className="w-full h-36 object-cover rounded-xl border border-line"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (photoPreview) URL.revokeObjectURL(photoPreview);
                        setPhotoPreview(null);
                        setPhotoFile(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      aria-label="Remove uploaded photo"
                      className="absolute top-2 right-2 w-7 h-7 bg-surface border border-line rounded-full text-xs font-bold text-ink shadow"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full py-3 px-4 flex items-center justify-center gap-2 border border-dashed border-line rounded-xl text-xs font-semibold text-ink-secondary hover:border-primary hover:text-primary bg-surface transition-colors"
                  >
                    <CameraAltOutlinedIcon style={{ fontSize: 18 }} />
                    <span>Upload panel, pipe, wall dampness, or AC photo (optional, max 5 MB)</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── Step 4: Result / AI Safety Pass ── */}
          {step === 4 && result && (
            <div className="space-y-6 animate-slide-up">
              {/* Sync & Analysis Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-elevated border border-line text-xs">
                <span className="text-ink-secondary">
                  <strong className="text-ink">AI Self-Audit Estimate:</strong>{" "}
                  Calculated from your home inputs. Book a verified Homies technician for metered checks.
                </span>
                {syncState === "saved" ? (
                  <span className="inline-flex items-center gap-1 text-status-success font-bold shrink-0">
                    <CloudDoneOutlinedIcon style={{ fontSize: 15 }} /> Saved to Profile
                  </span>
                ) : syncState === "saving" ? (
                  <span className="text-primary font-semibold shrink-0">Syncing...</span>
                ) : user ? (
                  <span className="inline-flex items-center gap-2 text-ink-secondary font-semibold shrink-0">
                    Saved on this device
                    {token && (
                      <button
                        type="button"
                        onClick={() => result && void persistCompletedCard(data, result)}
                        className="text-primary font-bold hover:underline"
                      >
                        Retry Sync
                      </button>
                    )}
                  </span>
                ) : (
                  <Link href="/auth?next=/health-card" className="text-primary font-bold hover:underline shrink-0">
                    Sign in to save pass →
                  </Link>
                )}
              </div>

              {analyzeError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-accent-red-light border border-accent-red/30 flex flex-wrap items-center justify-between gap-3 text-xs text-accent-red"
                >
                  <span className="font-semibold">{analyzeError}</span>
                  <button
                    type="button"
                    onClick={() => void runAiHealthAudit(data, false)}
                    className="px-3 py-1.5 rounded-lg bg-accent-red text-white font-bold hover:opacity-90"
                  >
                    Retry AI Check
                  </button>
                </div>
              )}

              <SafetyScoreGauge
                score={result.total}
                breakdown={result}
                holderName={user?.name}
                aiPowered={aiReport?.aiPowered}
                analyzedAt={aiReport?.analyzedAt}
              />

              {/* AI Summary & Prayagraj Seasonal Tip */}
              {analyzing ? (
                <div className="p-5 rounded-2xl border border-line bg-elevated/60 animate-pulse space-y-2">
                  <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                    <AutoAwesomeIcon style={{ fontSize: 16 }} /> Generating AI Home Diagnostic &amp; Matching Services...
                  </p>
                  <div className="h-3 w-3/4 bg-line rounded" />
                  <div className="h-3 w-1/2 bg-line rounded" />
                </div>
              ) : aiReport ? (
                <div className="rounded-2xl border border-primary/25 bg-primary-tint/35 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AutoAwesomeIcon className="text-primary" fontSize="small" />
                      <h3 className="text-sm font-extrabold text-ink">
                        {aiReport.aiPowered ? "AI Diagnostic Summary" : "Smart Safety Diagnosis"}
                      </h3>
                    </div>
                    <Badge
                      variant={
                        aiReport.riskLevel === "critical" || aiReport.riskLevel === "high"
                          ? "danger"
                          : aiReport.riskLevel === "moderate"
                          ? "warning"
                          : "info"
                      }
                      size="sm"
                    >
                      {aiReport.riskLevel.toUpperCase()} RISK
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-ink leading-relaxed">{aiReport.aiSummary}</p>

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-surface border border-line text-xs text-ink-secondary">
                    <WbSunnyOutlinedIcon className="text-[#D99B26] shrink-0 mt-0.5" style={{ fontSize: 16 }} />
                    <span>
                      <strong className="text-ink">Prayagraj Seasonal Tip:</strong>{" "}
                      {aiReport.seasonalTip}
                    </span>
                  </div>

                  {/* AI Priority Actions with 1-Click Matched Live Catalog Service Booking */}
                  {aiReport.priorityActions.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                        Recommended Action Plan ({aiReport.priorityActions.length})
                      </p>
                      <div className="space-y-2">
                        {aiReport.priorityActions.map((act, idx) => {
                          const matchedSvc = resolveServiceForAction(act);
                          const price = matchedSvc
                            ? matchedSvc.discountedPrice ?? matchedSvc.basePrice
                            : act.estimatedPriceMin;
                          return (
                            <div
                              key={`${act.title}_${idx}`}
                              className="bg-surface border border-line rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs sm:text-sm font-bold text-ink">
                                    {act.title}
                                  </span>
                                  <Badge variant={URGENCY_BADGE[act.urgency]} size="sm">
                                    {act.urgency.toUpperCase()}
                                  </Badge>
                                </div>
                                <p className="text-xs text-ink-secondary leading-snug">{act.reason}</p>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                {price !== undefined && (
                                  <span className="text-xs font-extrabold text-primary">
                                    ₹{price}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleBookService(matchedSvc)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold transition-colors min-h-[36px]"
                                >
                                  <ShoppingCartOutlinedIcon style={{ fontSize: 14 }} />
                                  <span>Book Now</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Raw Alerts Checklist (only shown when no AI actions duplicate them or as quick summary) */}
              {result.alerts.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                    <WarningAmberIcon className="text-[#D99B26]" fontSize="small" />
                    Safety Alerts ({result.alerts.length})
                  </h3>
                  <div className="space-y-2">
                    {result.alerts.map((a, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 bg-accent-amber-light border border-[#D99B26]/30 rounded-xl text-xs text-ink font-medium gap-3"
                      >
                        <div className="flex items-start gap-2">
                          <WarningAmberIcon fontSize="small" className="text-[#D99B26] shrink-0 mt-0.5" />
                          <span>{a}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preventive Maintenance Checklist */}
              {result.recommendations.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                    <BuildIcon className="text-primary" fontSize="small" />
                    Preventive Maintenance Checklist ({result.recommendations.length})
                  </h3>
                  <div className="space-y-2">
                    {result.recommendations.map((r, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 p-3 bg-elevated border border-line rounded-xl text-xs text-ink font-medium"
                      >
                        <CheckCircleIcon fontSize="small" className="text-primary shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Smart Care Subscription Promotion */}
              <div className="bg-gradient-to-r from-[#115E59] to-[#101A20] text-white p-6 rounded-3xl space-y-3 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldIcon className="text-[#2DD4BF]" />
                    <h4 className="text-sm font-extrabold text-white">
                      Protect Your Home with Homies Smart Care
                    </h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2DD4BF]/20 text-[#2DD4BF] text-[10px] font-bold shrink-0">
                    Up to 20% Off
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Get annual home safety inspections, member labor discounts, and extended service warranty.
                </p>
                <Link
                  href="/membership"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#0F766E] hover:bg-[#134E4A] text-white font-extrabold text-xs rounded-xl transition-colors shadow-md"
                >
                  Explore Smart Care Plans
                </Link>
              </div>

              {/* Actions: Retake, Re-run AI & Share */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button
                  variant="secondary"
                  onClick={() => setStep(0)}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <RefreshIcon fontSize="small" /> Edit Home Quiz
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void runAiHealthAudit(data, false)}
                  loading={analyzing}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <AutoAwesomeIcon fontSize="small" /> Refresh AI Audit
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleShare}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <ShareIcon fontSize="small" /> {copied ? "Link Copied!" : "Share Pass"}
                </Button>
              </div>
            </div>
          )}

          {/* Wizard Controls */}
          {step < STEPS.length - 1 && (
            <div className="flex justify-between mt-8 pt-5 border-t border-line">
              <Button
                variant="ghost"
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
              >
                Back
              </Button>
              <Button onClick={handleNext} loading={analyzing} className="px-8">
                {step === STEPS.length - 2 ? "Run AI Safety Audit" : "Next Step"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
