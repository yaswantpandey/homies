"use client";

import React, { useEffect, useState } from "react";
import SaveIcon from "@mui/icons-material/Save";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import UndoIcon from "@mui/icons-material/Undo";
import { adminRequest, adminSupabase, useAdminData } from "@/lib/admin-client";
import type { PlatformSettings } from "@/lib/admin-settings";
import { isServerAuthReady } from "@/lib/server-health";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StorageIcon from "@mui/icons-material/Storage";
import TuneIcon from "@mui/icons-material/Tune";
import { clsx } from "clsx";

const TABS = [
  { id: "platform", label: "Platform", Icon: TuneIcon },
  { id: "notifs", label: "Notifications", Icon: NotificationsIcon },
  { id: "connection", label: "Connection", Icon: StorageIcon },
] as const;
type TabId = (typeof TABS)[number]["id"];

function validateSettingsForm(s: PlatformSettings): string | null {
  if (!s.platformName.trim() || s.platformName.trim().length > 100) {
    return "Platform name must be 1 to 100 characters.";
  }
  if (!s.city.trim() || s.city.trim().length > 100) {
    return "Primary city must be 1 to 100 characters.";
  }
  const intInRange = (raw: string, min: number, max: number) =>
    /^\d+$/.test(raw) && Number(raw) >= min && Number(raw) <= max;
  if (!intInRange(s.commission, 0, 50)) {
    return "Platform commission must be an integer between 0 and 50%.";
  }
  if (!intInRange(s.minPayout, 0, 1000000)) {
    return "Minimum payout must be a non-negative integer.";
  }
  if (!intInRange(s.maxDiscount, 0, 80)) {
    return "Max discount must be an integer between 0 and 80%.";
  }
  if (!intInRange(s.serviceRadius, 1, 50)) {
    return "Service radius must be an integer between 1 and 50 km.";
  }
  return null;
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative rounded-full transition-all duration-300 flex-shrink-0 cursor-pointer",
        checked ? "bg-primary-cta" : "bg-line"
      )}
      style={{ width: 40, height: 22 }}
    >
      <div
        className={clsx(
          "absolute top-[3px] w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300",
          checked ? "left-[20px]" : "left-[3px]"
        )}
      />
    </button>
  );
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
      <div className="px-5 sm:px-6 py-4 border-b border-line bg-elevated/50">
        <p className="text-sm font-bold text-ink">{title}</p>
        {desc && <p className="text-xs text-ink-secondary mt-0.5">{desc}</p>}
      </div>
      <div className="px-5 sm:px-6 py-3">{children}</div>
    </div>
  );
}

function FieldRow({
  label,
  desc,
  children,
}: {
  label: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 py-3.5 border-b border-line/60 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink">{label}</p>
        {desc && <p className="text-xs text-ink-secondary mt-0.5">{desc}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { data, error, reload } = useAdminData<{ settings: PlatformSettings }>("settings");
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red flex items-center justify-between gap-3"
      >
        <span>{error}</span>
        <button type="button" onClick={reload} className="underline font-bold cursor-pointer">
          Retry
        </button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 rounded-xl bg-surface border border-line animate-pulse" />
        <div className="h-64 rounded-2xl bg-surface border border-line animate-pulse" />
      </div>
    );
  }
  return <SettingsForm initial={data.settings} />;
}

function SettingsForm({ initial }: { initial: PlatformSettings }) {
  const [activeTab, setActiveTab] = useState<TabId>("platform");
  const [baseline, setBaseline] = useState(initial);
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [serverReady, setServerReady] = useState<boolean | null>(null);
  const [adminEmail, setAdminEmail] = useState("");

  useEffect(() => {
    isServerAuthReady().then(setServerReady);
    adminSupabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setAdminEmail(data.user.email);
    }).catch(() => {});
  }, []);

  const {
    platformName,
    city,
    commission,
    minPayout,
    maxDiscount,
    serviceRadius,
    autoAssign,
    maintenanceMode,
    notifs,
  } = settings;

  const isDirty = JSON.stringify(settings) !== JSON.stringify(baseline);

  function update(change: Partial<PlatformSettings>) {
    setSettings((previous) => ({ ...previous, ...change }));
    setSaved(false);
    setError("");
  }

  async function handleSave() {
    const validationError = validateSettingsForm(settings);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await adminRequest<{ settings: PlatformSettings }>("settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      setBaseline(response.settings);
      setSettings(response.settings);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <fieldset className="space-y-5 min-w-0 text-ink" disabled={saving}>
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-accent-red-light border border-accent-red/25 px-4 py-3 text-xs font-semibold text-accent-red"
        >
          {error}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
              Settings
            </h1>
            {isDirty && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-amber-light text-ink border border-[#F4B544]/40">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            Platform configuration
          </p>
        </div>
        {activeTab !== "connection" && (
          <div className="flex items-center gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={() => {
                  setSettings(baseline);
                  setError("");
                  setSaved(false);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-line bg-surface text-xs font-semibold text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              >
                <UndoIcon style={{ fontSize: 15 }} />
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer",
                saved
                  ? "bg-emerald-600 text-white"
                  : "bg-primary-cta hover:bg-primary-deep text-white"
              )}
            >
              {saved ? (
                <CheckCircleIcon style={{ fontSize: 16 }} />
              ) : (
                <SaveIcon style={{ fontSize: 16 }} />
              )}
              {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-elevated border border-line rounded-2xl p-1 overflow-x-auto">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex-1 justify-center transition-all cursor-pointer",
              activeTab === id
                ? "bg-surface text-primary shadow-xs"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <Icon style={{ fontSize: 15 }} />
            <span className="inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Platform Tab */}
      {activeTab === "platform" && (
        <div className="space-y-4 animate-fade-in">
          <Section title="Brand & Region" desc="Core platform identity">
            <FieldRow label="Platform Name">
              <input
                value={platformName}
                onChange={(e) => update({ platformName: e.target.value })}
                className="w-full sm:w-48 px-3 py-2 bg-canvas border border-line rounded-xl text-sm text-ink focus:outline-none focus:border-primary transition-all"
              />
            </FieldRow>
            <FieldRow label="Primary City" desc="Main operational city">
              <input
                value={city}
                onChange={(e) => update({ city: e.target.value })}
                className="w-full sm:w-48 px-3 py-2 bg-canvas border border-line rounded-xl text-sm text-ink focus:outline-none focus:border-primary transition-all"
              />
            </FieldRow>
          </Section>

          <Section title="Commission & Payout" desc="Financial parameters">
            <FieldRow label="Platform Commission (%)" desc="Cut taken from each booking (0–50%)">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={commission}
                  onChange={(e) => update({ commission: e.target.value })}
                  min={0}
                  max={50}
                  className="w-20 px-3 py-2 bg-canvas border border-line rounded-xl text-sm text-center font-bold text-ink focus:outline-none focus:border-primary transition-all"
                />
                <span className="text-sm text-ink-secondary font-semibold">%</span>
              </div>
            </FieldRow>
            <FieldRow label="Minimum Payout (₹)" desc="Minimum balance before payout">
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink-secondary font-semibold">₹</span>
                <input
                  type="number"
                  min={0}
                  value={minPayout}
                  onChange={(e) => update({ minPayout: e.target.value })}
                  className="w-24 px-3 py-2 bg-canvas border border-line rounded-xl text-sm text-center font-bold text-ink focus:outline-none focus:border-primary transition-all"
                />
              </div>
            </FieldRow>
            <FieldRow label="Max Discount (%)" desc="Maximum coupon discount allowed (0–80%)">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={maxDiscount}
                  onChange={(e) => update({ maxDiscount: e.target.value })}
                  min={0}
                  max={80}
                  className="w-20 px-3 py-2 bg-canvas border border-line rounded-xl text-sm text-center font-bold text-ink focus:outline-none focus:border-primary transition-all"
                />
                <span className="text-sm text-ink-secondary font-semibold">%</span>
              </div>
            </FieldRow>
          </Section>

          <Section title="Operations" desc="Booking & dispatch settings">
            <FieldRow label="Service Radius (km)" desc="Max distance for worker assignment (1–50 km)">
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={serviceRadius}
                  onChange={(e) => update({ serviceRadius: e.target.value })}
                  className="w-32 accent-[#0F766E]"
                />
                <span className="w-10 text-sm font-bold text-ink">
                  {serviceRadius}km
                </span>
              </div>
            </FieldRow>
            <FieldRow label="Auto-assign Workers" desc="Assign an available verified worker">
              <Toggle
                checked={autoAssign}
                onChange={(v) => update({ autoAssign: v })}
              />
            </FieldRow>
            <FieldRow label="Maintenance Mode" desc="Pause all new bookings">
              <div className="flex items-center gap-2">
                <Toggle
                  checked={maintenanceMode}
                  onChange={(v) => update({ maintenanceMode: v })}
                />
                {maintenanceMode && (
                  <span className="text-xs font-bold text-accent-red bg-accent-red-light px-2 py-0.5 rounded-full border border-accent-red/25 animate-pulse">
                    ACTIVE
                  </span>
                )}
              </div>
            </FieldRow>
          </Section>
        </div>
      )}

      {activeTab === "connection" && (
        <Section title="Supabase connection" desc="Verified when this page loaded">
          <FieldRow label="Supabase URL">
            <span className="font-mono text-xs font-semibold text-ink break-all">
              {process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xgloqphymcxpqilvflat.supabase.co"}
            </span>
          </FieldRow>
          <FieldRow label="Signed-in administrator">
            <span className="break-all text-xs font-semibold text-ink">
              {adminEmail || "Administrator"}
            </span>
          </FieldRow>
          <FieldRow label="Server Secret Key">
            <span
              className={clsx(
                "text-xs font-bold",
                serverReady ? "text-primary" : "text-[#D99B26]"
              )}
            >
              {serverReady === null
                ? "Checking…"
                : serverReady
                ? "Configured"
                : "Pending SUPABASE_SECRET_KEY"}
            </span>
          </FieldRow>
          <FieldRow label="Postgres Database">
            <span className="text-xs font-bold text-primary">
              Settings read succeeded
            </span>
          </FieldRow>
          <FieldRow label="Authentication">
            <span className="text-xs font-semibold text-ink">
              Supabase Auth
            </span>
          </FieldRow>
        </Section>
      )}

      {activeTab === "notifs" && (
        <div className="space-y-4 animate-fade-in">
          <Section
            title="Admin Notifications"
            desc="Saved preferences for platform alerts"
          >
            {(Object.entries(notifs) as [keyof typeof notifs, boolean][]).map(
              ([key, val]) => {
                const labels: Record<
                  keyof typeof notifs,
                  { label: string; desc: string }
                > = {
                  newBooking: {
                    label: "New Booking Placed",
                    desc: "Alert when a customer books a service",
                  },
                  kycSubmission: {
                    label: "KYC Submission",
                    desc: "When a worker uploads KYC documents",
                  },
                  disputeRaised: {
                    label: "Dispute Raised",
                    desc: "When a customer raises a dispute",
                  },
                  payoutProcessed: {
                    label: "Payout Processed",
                    desc: "When daily worker payouts are settled",
                  },
                  systemAlert: {
                    label: "System Alerts",
                    desc: "Service degradation, outages, errors",
                  },
                  dailyReport: {
                    label: "Daily Summary Report",
                    desc: "End-of-day operations email digest",
                  },
                };
                const meta = labels[key];
                return (
                  <FieldRow key={key} label={meta.label} desc={meta.desc}>
                    <Toggle
                      checked={val}
                      onChange={(v) =>
                        update({ notifs: { ...notifs, [key]: v } })
                      }
                    />
                  </FieldRow>
                );
              }
            )}
          </Section>
        </div>
      )}
    </fieldset>
  );
}
