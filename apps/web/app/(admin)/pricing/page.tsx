"use client";

import React, { useEffect, useState } from "react";
import SaveIcon from "@mui/icons-material/Save";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import BoltIcon from "@mui/icons-material/Bolt";
import { clsx } from "clsx";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import type {
  AdminCouponRule,
  AdminMembershipPlan,
  AdminPricingConfig,
} from "@/lib/admin-catalog";
import { invalidateCatalogCache } from "@/lib/use-catalog";

interface PricingResponse {
  pricing: AdminPricingConfig;
  summary: {
    serviceCount: number;
    discountedCount: number;
    averageEffectivePrice: number;
  };
  categories: Array<{ id: string; label: string }>;
}

export default function AdminPricingPage() {
  const { data, loading, error, reload } = useAdminData<PricingResponse>("pricing");

  const [plans, setPlans] = useState<AdminMembershipPlan[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponRule[]>([]);
  const [dirty, setDirty] = useState(false);

  const [bulkCategory, setBulkCategory] = useState("all");
  const [bulkAction, setBulkAction] = useState<"apply_discount" | "adjust_base" | "clear_discounts">(
    "apply_discount"
  );
  const [bulkPercent, setBulkPercent] = useState("15");

  const [saving, setSaving] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (!data?.pricing) return;
    setPlans(data.pricing.membershipPlans);
    setCoupons(data.pricing.coupons);
    setDirty(false);
  }, [data]);

  async function handleSaveConfig() {
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest("pricing", {
        method: "PUT",
        body: JSON.stringify({ membershipPlans: plans, coupons }),
      });
      setDirty(false);
      setFeedback({ ok: true, msg: "Membership pricing & promo coupons saved live." });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkApply() {
    if (bulkBusy) return;
    const pct = Number(bulkPercent);
    if (bulkAction !== "clear_discounts" && !Number.isFinite(pct)) {
      setFeedback({ ok: false, msg: "Enter a valid numeric percentage." });
      return;
    }
    setBulkBusy(true);
    setFeedback(null);
    try {
      const res = await adminRequest<{ updated: number }>("pricing", {
        method: "PATCH",
        body: JSON.stringify({
          action: bulkAction,
          category: bulkCategory,
          ...(bulkAction !== "clear_discounts" ? { percent: pct } : {}),
        }),
      });
      setFeedback({
        ok: true,
        msg: `Bulk pricing applied across ${res.updated} service${res.updated === 1 ? "" : "s"}.`,
      });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Bulk update failed." });
    } finally {
      setBulkBusy(false);
    }
  }

  function addCoupon() {
    setCoupons([
      ...coupons,
      {
        code: `HOMIES${coupons.length + 20}`,
        description: "Festival discount on home services",
        discountPercent: 10,
        maxDiscount: 250,
        minOrder: 499,
        isActive: true,
      },
    ]);
    setDirty(true);
  }

  return (
    <div className="space-y-6 text-ink max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Pricing, Plans &amp; Coupons
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Adjust category pricing in bulk, manage Homies Plus plans, and control promo codes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface text-xs font-semibold text-ink cursor-pointer"
          >
            <RefreshIcon fontSize="small" className={clsx("text-primary", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={handleSaveConfig}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer disabled:opacity-50"
          >
            <SaveIcon style={{ fontSize: 16 }} />
            {saving ? "Saving…" : "Save Plans & Coupons"}
          </button>
        </div>
      </div>

      {(error || feedback) && (
        <div
          role={error || !feedback?.ok ? "alert" : "status"}
          className={clsx(
            "rounded-xl px-4 py-3 text-xs font-semibold border flex items-center justify-between gap-3",
            error || (feedback && !feedback.ok)
              ? "bg-accent-red-light border-accent-red/25 text-accent-red"
              : "bg-primary-tint border-primary/25 text-primary"
          )}
        >
          <span>{error || feedback?.msg}</span>
          {feedback && (
            <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
              <CloseIcon style={{ fontSize: 15 }} />
            </button>
          )}
        </div>
      )}

      {/* Catalog Pricing Summary */}
      {data?.summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-surface border border-line rounded-2xl p-4 shadow-card">
            <p className="text-xs text-ink-secondary font-medium">Priced Services</p>
            <p className="font-display text-2xl font-extrabold text-ink mt-1">
              {data.summary.serviceCount}
            </p>
          </div>
          <div className="bg-surface border border-line rounded-2xl p-4 shadow-card">
            <p className="text-xs text-ink-secondary font-medium">Active Offer Prices</p>
            <p className="font-display text-2xl font-extrabold text-primary mt-1">
              {data.summary.discountedCount}
            </p>
          </div>
          <div className="bg-surface border border-line rounded-2xl p-4 shadow-card">
            <p className="text-xs text-ink-secondary font-medium">Avg Effective Ticket</p>
            <p className="font-display text-2xl font-extrabold text-ink mt-1">
              ₹{data.summary.averageEffectivePrice.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      )}

      {/* Bulk Service Price Controller */}
      <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
        <div className="flex items-center gap-2">
          <BoltIcon className="text-primary" fontSize="small" />
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Bulk Service Pricing Tool
            </h2>
            <p className="text-xs text-ink-secondary">
              Apply a festive discount or adjust base rate cards across an entire category in Supabase
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-ink mb-1">Target Category</label>
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs font-semibold text-ink focus:outline-none focus:border-primary"
            >
              <option value="all">All Services</option>
              {(data?.categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1">Action</label>
            <select
              value={bulkAction}
              onChange={(e) =>
                setBulkAction(
                  e.target.value as "apply_discount" | "adjust_base" | "clear_discounts"
                )
              }
              className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs font-semibold text-ink focus:outline-none focus:border-primary"
            >
              <option value="apply_discount">Set % Promotional Discount</option>
              <option value="adjust_base">Adjust Base Rate (+/- %)</option>
              <option value="clear_discounts">Clear Offer Discounts</option>
            </select>
          </div>

          {bulkAction !== "clear_discounts" ? (
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                {bulkAction === "apply_discount" ? "Discount % (1 to 80)" : "Adjustment % (-50 to +100)"}
              </label>
              <input
                type="number"
                value={bulkPercent}
                onChange={(e) => setBulkPercent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs font-bold text-ink focus:outline-none focus:border-primary"
              />
            </div>
          ) : (
            <div className="text-xs text-ink-secondary py-2">
              Resets services in target scope to full Base Price.
            </div>
          )}

          <button
            type="button"
            disabled={bulkBusy}
            onClick={handleBulkApply}
            className="px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60"
          >
            {bulkBusy ? "Applying…" : "Apply to Catalog"}
          </button>
        </div>
      </section>

      {/* Membership Plan Pricing */}
      <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-ink">
            Homies Plus Membership Plans
          </h2>
          <p className="text-xs text-ink-secondary">
            Edit annual subscription pricing, member labor discount %, and perks synced to storefront offers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan, idx) => (
            <div
              key={plan.id}
              className="rounded-2xl border border-line bg-elevated/40 p-4 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-primary">{plan.id}</span>
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plan.isActive}
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, isActive: e.target.checked };
                      setPlans(next);
                      setDirty(true);
                    }}
                    className="accent-[#0F766E]"
                  />
                  Active
                </label>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Plan Name</label>
                <input
                  value={plan.name}
                  onChange={(e) => {
                    const next = [...plans];
                    next[idx] = { ...plan, name: e.target.value };
                    setPlans(next);
                    setDirty(true);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-semibold text-ink"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-ink mb-1">Annual Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={plan.price}
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, price: Number(e.target.value) || 0 };
                      setPlans(next);
                      setDirty(true);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-bold text-ink"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Member Off %</label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={plan.discountPercent}
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, discountPercent: Number(e.target.value) || 0 };
                      setPlans(next);
                      setDirty(true);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-bold text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Badge &amp; CTA</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={plan.badge || ""}
                    placeholder="Badge"
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, badge: e.target.value };
                      setPlans(next);
                      setDirty(true);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-ink"
                  />
                  <input
                    value={plan.cta}
                    placeholder="CTA Label"
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, cta: e.target.value };
                      setPlans(next);
                      setDirty(true);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Perks (one per line)</label>
                <textarea
                  rows={4}
                  value={plan.features.join("\n")}
                  onChange={(e) => {
                    const next = [...plans];
                    next[idx] = {
                      ...plan,
                      features: e.target.value
                        .split("\n")
                        .map((f) => f.trim())
                        .filter(Boolean),
                    };
                    setPlans(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line text-[11px] text-ink"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promo Coupons */}
      <section className="bg-surface border border-line rounded-2xl p-5 shadow-card space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-ink">Promo &amp; Discount Codes</h2>
            <p className="text-xs text-ink-secondary">
              Manage active customer promo codes exposed via /api/offers
            </p>
          </div>
          <button
            type="button"
            onClick={addCoupon}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary-tint text-primary text-xs font-bold cursor-pointer"
          >
            <AddIcon style={{ fontSize: 16 }} />
            Add Coupon
          </button>
        </div>

        <div className="space-y-3">
          {coupons.map((c, idx) => (
            <div
              key={`${c.code}-${idx}`}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-3.5 rounded-xl bg-elevated/40 border border-line text-xs"
            >
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-ink-secondary mb-0.5">Code</label>
                <input
                  value={c.code}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, code: e.target.value.toUpperCase() };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono font-bold text-ink"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-ink-secondary mb-0.5">Off %</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={c.discountPercent}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, discountPercent: Number(e.target.value) || 1 };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-bold text-ink"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-ink-secondary mb-0.5">
                  Max Cap (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50000}
                  value={c.maxDiscount}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, maxDiscount: Number(e.target.value) || 0 };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-bold text-ink"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-ink-secondary mb-0.5">
                  Min Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={c.minOrder}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, minOrder: Number(e.target.value) || 0 };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-bold text-ink"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[10px] font-bold text-ink-secondary mb-0.5">
                  Description
                </label>
                <input
                  value={c.description}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, description: e.target.value };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line text-ink"
                />
              </div>
              <div className="md:col-span-1 flex items-center justify-end gap-2 pt-3 md:pt-4">
                <input
                  type="checkbox"
                  aria-label={`Toggle ${c.code}`}
                  checked={c.isActive}
                  onChange={(e) => {
                    const next = [...coupons];
                    next[idx] = { ...c, isActive: e.target.checked };
                    setCoupons(next);
                    setDirty(true);
                  }}
                  className="accent-[#0F766E] w-4 h-4"
                />
                <button
                  type="button"
                  aria-label={`Remove ${c.code}`}
                  onClick={() => {
                    setCoupons(coupons.filter((_, i) => i !== idx));
                    setDirty(true);
                  }}
                  className="p-1 text-ink-muted hover:text-accent-red cursor-pointer"
                >
                  <DeleteOutlineIcon style={{ fontSize: 16 }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
