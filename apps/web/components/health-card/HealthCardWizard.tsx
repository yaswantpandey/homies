"use client";

import React, { useState, useEffect } from "react";
import { calculateHealthScore } from "@/lib/health-score";
import type { HealthCardData, ApplianceRecord } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
import { clsx } from "clsx";
import { SafetyScoreGauge } from "./SafetyScoreGauge";
import Link from "next/link";

const STEPS = [
  { id: "house",      label: "Home Profile",   icon: <HomeIcon fontSize="small" /> },
  { id: "electrical", label: "Electrical",     icon: <ElectricalServicesIcon fontSize="small" /> },
  { id: "plumbing",   label: "Plumbing",       icon: <PlumbingIcon fontSize="small" /> },
  { id: "appliances", label: "Appliances",     icon: <KitchenIcon fontSize="small" /> },
  { id: "result",     label: "Safety Pass",    icon: <CheckCircleIcon fontSize="small" /> },
];

const EMPTY_APPLIANCE: ApplianceRecord = { type: "AC", brand: "", purchaseYear: new Date().getFullYear(), lastServiceDate: "" };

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
    { type: "AC", brand: "Daikin", purchaseYear: 2022, lastServiceDate: "2023-05-10" },
    { type: "RO", brand: "Kent", purchaseYear: 2021, lastServiceDate: "2023-01-15" },
  ],
};

const PRESETS = [
  {
    name: "Modern 2BHK Apartment",
    desc: "Good condition, updated electricals",
    data: {
      houseType: "apartment" as const, floors: 1, rooms: 2, propertyAge: 4,
      wiringCondition: "good" as const, mcbStatus: "functional" as const, earthing: "present" as const,
      pipelineAge: 4, waterPump: false, waterTankCondition: "good" as const,
      appliances: [
        { type: "AC" as const, brand: "Voltas", purchaseYear: 2022, lastServiceDate: "2025-04-10" },
        { type: "RO" as const, brand: "Kent", purchaseYear: 2023, lastServiceDate: "2025-06-01" },
      ]
    }
  },
  {
    name: "Older Family House (15+ yrs)",
    desc: "Needs wiring check & pipe inspection",
    data: {
      houseType: "independent" as const, floors: 2, rooms: 4, propertyAge: 18,
      wiringCondition: "average" as const, mcbStatus: "tripped" as const, earthing: "unknown" as const,
      pipelineAge: 18, waterPump: true, waterTankCondition: "average" as const,
      appliances: [
        { type: "AC" as const, brand: "LG", purchaseYear: 2017, lastServiceDate: "2022-04-10" },
        { type: "RO" as const, brand: "Aquaguard", purchaseYear: 2018, lastServiceDate: "2022-01-01" },
        { type: "Geyser" as const, brand: "AO Smith", purchaseYear: 2016, lastServiceDate: "" }
      ]
    }
  }
];

export function HealthCardWizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<HealthCardData>(DEFAULT_DATA);
  const [result, setResult] = useState<ReturnType<typeof calculateHealthScore> | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore saved assessment from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("homies_health_card_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        setData(parsed);
        setResult(calculateHealthScore(parsed));
        setStep(4);
      }
    } catch (e) {
      // Ignore parsing errors
    }
  }, []);

  const update = (field: Partial<HealthCardData>) => setData((d: HealthCardData) => ({ ...d, ...field }));

  const addAppliance = () => update({ appliances: [...data.appliances, { ...EMPTY_APPLIANCE }] });
  const removeAppliance = (i: number) => update({ appliances: data.appliances.filter((_: ApplianceRecord, idx: number) => idx !== i) });
  const updateAppliance = (i: number, field: Partial<ApplianceRecord>) =>
    update({ appliances: data.appliances.map((a: ApplianceRecord, idx: number) => idx === i ? { ...a, ...field } : a) });

  const applyPreset = (presetData: HealthCardData) => {
    setData(presetData);
    const score = calculateHealthScore(presetData);
    setResult(score);
    try { localStorage.setItem("homies_health_card_data", JSON.stringify(presetData)); } catch (e) {}
    setStep(4);
  };

  const handleNext = () => {
    if (step === STEPS.length - 2) {
      const score = calculateHealthScore(data);
      setResult(score);
      try { localStorage.setItem("homies_health_card_data", JSON.stringify(data)); } catch (e) {}
      setStep(step + 1);
    } else {
      setStep(step + 1);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const SelectRow = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) => (
    <div className="space-y-2">
      <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">{label}</label>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={clsx(
              "py-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center",
              value === o.value
                ? "border-accent-indigo bg-accent-indigo/10 text-accent-indigo ring-2 ring-accent-indigo/20 shadow-sm"
                : "border-gray-200 text-text-secondary hover:border-gray-300 hover:bg-gray-50"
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
        <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-emerald-50 border border-indigo-100 p-4 rounded-2xl space-y-3">
          <div className="flex items-center gap-2">
            <AutoAwesomeIcon className="text-accent-indigo" fontSize="small" />
            <span className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">Instant Quick Assessment</span>
          </div>
          <p className="text-xs text-indigo-900/80">Select a pre-filled profile to test your Home Safety Score in 1 click:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p.data)}
                className="text-left p-3 bg-white hover:bg-indigo-50/50 border border-indigo-100 rounded-xl transition-all shadow-sm hover:shadow group block w-full"
              >
                <span className="flex justify-between items-center w-full">
                  <span className="text-xs font-bold text-slate-900 group-hover:text-accent-indigo">{p.name}</span>
                  <ArrowForwardIcon className="text-slate-400 group-hover:text-accent-indigo transition-transform group-hover:translate-x-1 text-sm" />
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Assessment Container */}
      <div className="bg-white border border-brand-border rounded-3xl overflow-hidden shadow-lg">
        {/* Step Indicator Header */}
        <div className="grid grid-cols-5 border-b border-brand-border bg-slate-50/80">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => idx <= step && setStep(idx)}
              className={clsx(
                "py-3.5 px-2 flex flex-col items-center gap-1 text-center transition-all border-b-2",
                idx === step
                  ? "border-accent-indigo bg-white text-accent-indigo font-bold shadow-sm"
                  : idx < step
                  ? "border-emerald-500 text-emerald-600 font-semibold"
                  : "border-transparent text-slate-400 cursor-not-allowed"
              )}
            >
              <span className="text-base">{s.icon}</span>
              <span className="text-[11px] hidden sm:block font-bold">{s.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {/* ── Step 0: House Details ── */}
          {step === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-text-primary">1. Property & Structural Details</h2>
                <p className="text-xs text-text-muted mt-1">Specify your building type and property age for baseline structural safety rating.</p>
              </div>

              <SelectRow label="Property Type" value={data.houseType} onChange={(v) => update({ houseType: v as HealthCardData["houseType"] })} options={[
                { value: "apartment",   label: "Apartment" },
                { value: "villa",       label: "Villa" },
                { value: "independent", label: "Independent House" },
              ]} />

              <div className="grid grid-cols-3 gap-3">
                <Input label="Floors" type="number" min={1} max={50} value={String(data.floors)} onChange={(e) => update({ floors: Math.max(1, Number(e.target.value)) })} />
                <Input label="Rooms (BHK)" type="number" min={1} max={20} value={String(data.rooms)} onChange={(e) => update({ rooms: Math.max(1, Number(e.target.value)) })} />
                <Input label="Property Age (Yrs)" type="number" min={0} max={100} value={String(data.propertyAge)} onChange={(e) => update({ propertyAge: Math.max(0, Number(e.target.value)) })} />
              </div>
            </div>
          )}

          {/* ── Step 1: Electrical ── */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-text-primary">2. Electrical Safety Check</h2>
                <p className="text-xs text-text-muted mt-1">Electrical faults cause over 60% of domestic home hazard incidents.</p>
              </div>

              <SelectRow label="Wiring Condition" value={data.wiringCondition} onChange={(v) => update({ wiringCondition: v as HealthCardData["wiringCondition"] })} options={[
                { value: "good", label: "Good (Recent)" }, { value: "average", label: "Average" }, { value: "poor", label: "Poor / Old" },
              ]} />
              <SelectRow label="MCB / Circuit Breaker Status" value={data.mcbStatus} onChange={(v) => update({ mcbStatus: v as HealthCardData["mcbStatus"] })} options={[
                { value: "functional", label: "Functional" }, { value: "tripped", label: "Tripped Often" }, { value: "absent", label: "No MCB" },
              ]} />
              <SelectRow label="Earthing Status" value={data.earthing} onChange={(v) => update({ earthing: v as HealthCardData["earthing"] })} options={[
                { value: "present", label: "Verified Earthing" }, { value: "absent", label: "No Earthing" }, { value: "unknown", label: "Not Sure" },
              ]} />
            </div>
          )}

          {/* ── Step 2: Plumbing ── */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-extrabold text-text-primary">3. Plumbing & Water Systems</h2>
                <p className="text-xs text-text-muted mt-1">Assess pipe age and water storage hygiene.</p>
              </div>

              <Input label="Pipeline Age (years)" type="number" min={0} max={100} value={String(data.pipelineAge)} onChange={(e) => update({ pipelineAge: Math.max(0, Number(e.target.value)) })} />
              
              <SelectRow label="Overhead Water Tank Condition" value={data.waterTankCondition as string} onChange={(v) => update({ waterTankCondition: v as HealthCardData["waterTankCondition"] })} options={[
                { value: "good", label: "Clean / Good" }, { value: "average", label: "Needs Clean" }, { value: "poor", label: "Damaged" },
              ]} />

              <div className="flex items-center gap-3 p-4 border border-brand-border rounded-xl bg-gray-50/50">
                <button
                  type="button"
                  onClick={() => update({ waterPump: !data.waterPump })}
                  className={clsx(
                    "relative w-12 h-6 rounded-full transition-all duration-200 flex-shrink-0",
                    data.waterPump ? "bg-accent-indigo" : "bg-gray-300"
                  )}
                >
                  <span className={clsx("absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200", data.waterPump && "translate-x-6")} />
                </button>
                <div>
                  <p className="text-xs font-bold text-text-primary">High-Pressure Water Pump Installed</p>
                  <p className="text-[11px] text-text-muted">High water pressure can accelerate aging in pipes over 15 years old.</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Appliances ── */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-text-primary">4. Major Appliances Inventory</h2>
                  <p className="text-xs text-text-muted mt-1">Add your high-power appliances for overdue service checks.</p>
                </div>
                <button
                  type="button"
                  onClick={addAppliance}
                  className="flex items-center gap-1 px-3 py-1.5 bg-accent-indigo text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-sm"
                >
                  <AddIcon fontSize="small" /> Add Appliance
                </button>
              </div>

              {data.appliances.length === 0 ? (
                <div className="text-center py-10 text-text-muted text-xs border border-dashed border-brand-border rounded-2xl bg-gray-50">
                  No appliances added yet. Click &quot;Add Appliance&quot; above to include AC, RO, or Geysers.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.appliances.map((appliance: ApplianceRecord, i: number) => (
                    <div key={i} className="border border-brand-border rounded-2xl p-4 space-y-3 bg-gray-50/50 hover:bg-white transition-all">
                      <div className="flex items-center justify-between">
                        <select
                          value={appliance.type}
                          onChange={(e) => updateAppliance(i, { type: e.target.value as ApplianceRecord["type"] })}
                          className="text-xs font-extrabold text-text-primary border border-brand-border rounded-lg px-2.5 py-1.5 bg-white outline-none focus:border-accent-indigo"
                        >
                          {["AC", "RO", "Geyser", "Refrigerator", "Washing Machine"].map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <button type="button" onClick={() => removeAppliance(i)} className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <DeleteIcon fontSize="small" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Brand" placeholder="e.g. Daikin, Kent" value={appliance.brand} onChange={(e) => updateAppliance(i, { brand: e.target.value })} />
                        <Input label="Purchase Year" type="number" min={1990} max={new Date().getFullYear()} value={String(appliance.purchaseYear)} onChange={(e) => updateAppliance(i, { purchaseYear: Number(e.target.value) })} />
                      </div>
                      <Input label="Last Serviced Date (Optional)" type="date" value={appliance.lastServiceDate ?? ""} onChange={(e) => updateAppliance(i, { lastServiceDate: e.target.value })} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Step 4: Result / Self-Audit Summary ── */}
          {step === 4 && result && (
            <div className="space-y-8 animate-slide-up">
              <div className="p-3.5 rounded-xl bg-primary-tint/50 border border-primary/20 text-xs text-ink-secondary">
                <strong className="text-ink">Self-Audit Questionnaire Estimate:</strong>{" "}
                Generated from the home details you entered. Schedule an on-site Homies technician visit for metered electrical/plumbing verification.
              </div>
              <SafetyScoreGauge score={result.total} breakdown={result} />

              {/* Identified Risks & Direct 1-Click Fixes */}
              {result.alerts.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-text-primary flex items-center gap-2">
                    <WarningAmberIcon className="text-amber-500" fontSize="small" />
                    Critical Hazards Identified ({result.alerts.length})
                  </h3>
                  <div className="space-y-2">
                    {result.alerts.map((a, i) => (
                      <div key={i} className="flex items-center justify-between p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 font-semibold gap-3">
                        <div className="flex items-start gap-2">
                          <WarningAmberIcon fontSize="small" className="text-amber-600 flex-shrink-0 mt-0.5" />
                          <span>{a}</span>
                        </div>
                        <Link
                          href="/booking"
                          className="flex-shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-[11px] transition-all"
                        >
                          Book Fix
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Maintenance Recommendations */}
              {result.recommendations.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-text-primary flex items-center gap-2">
                    <BuildIcon className="text-accent-indigo" fontSize="small" />
                    Actionable Preventive Maintenance ({result.recommendations.length})
                  </h3>
                  <div className="space-y-2">
                    {result.recommendations.map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-xs text-indigo-950 font-medium gap-3">
                        <div className="flex items-start gap-2">
                          <CheckCircleIcon fontSize="small" className="text-accent-indigo flex-shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </div>
                        <Link
                          href="/booking"
                          className="flex-shrink-0 px-3 py-1.5 bg-accent-indigo hover:bg-indigo-700 text-white font-bold rounded-xl text-[11px] transition-all"
                        >
                          Schedule
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Smart Care Subscription Promotion */}
              <div className="bg-gradient-to-r from-[#115E59] to-[#101A20] text-white p-6 rounded-3xl space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldIcon className="text-[#2DD4BF]" />
                    <h4 className="text-sm font-extrabold text-white">Protect Your Home with Homies Smart Care</h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2DD4BF]/20 text-[#2DD4BF] text-[10px] font-bold">Up to 20% Off</span>
                </div>
                <p className="text-xs text-slate-300">Get annual home safety inspections, member labor discounts, and extended service warranty.</p>
                <Link
                  href="/membership"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#0F766E] hover:bg-[#134E4A] text-white font-extrabold text-xs rounded-xl transition-all shadow-md"
                >
                  Explore Smart Care Plans
                </Link>
              </div>

              {/* Actions: Retake & Share */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button variant="secondary" onClick={() => setStep(0)} className="flex-1 flex items-center justify-center gap-2">
                  <RefreshIcon fontSize="small" /> Retake Quiz
                </Button>
                <Button variant="secondary" onClick={handleShare} className="flex-1 flex items-center justify-center gap-2">
                  <ShareIcon fontSize="small" /> {copied ? "Link Copied!" : "Share Health Card"}
                </Button>
              </div>
            </div>
          )}

          {/* Wizard Controls */}
          {step < STEPS.length - 1 && (
            <div className="flex justify-between mt-8 pt-5 border-t border-brand-border">
              <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
                Back
              </Button>
              <Button onClick={handleNext} className="px-8">
                {step === STEPS.length - 2 ? "Generate Safety Pass" : "Next Step"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
