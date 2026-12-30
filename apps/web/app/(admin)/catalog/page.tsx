"use client";

import React, { useMemo, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import StarIcon from "@mui/icons-material/Star";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import { clsx } from "clsx";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import type { AdminCategoryRecord, AdminServiceRecord } from "@/lib/admin-catalog";
import { useWindowedList } from "@/lib/use-windowed-list";
import { CATEGORIES } from "@/lib/constants";
import { invalidateCatalogCache } from "@/lib/use-catalog";

interface ServiceFormState {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  basePrice: string;
  discountedPrice: string;
  duration: string;
  imageUrl: string;
  inclusionsText: string;
  exclusionsText: string;
  isMostBooked: boolean;
  isActive: boolean;
}

const EMPTY_FORM: ServiceFormState = {
  id: "",
  name: "",
  category: "electrical",
  subcategory: "",
  description: "",
  basePrice: "499",
  discountedPrice: "",
  duration: "60",
  imageUrl: "",
  inclusionsText: "",
  exclusionsText: "",
  isMostBooked: false,
  isActive: true,
};

function toFormState(svc: AdminServiceRecord): ServiceFormState {
  return {
    id: svc.id,
    name: svc.name,
    category: svc.category,
    subcategory: svc.subcategory,
    description: svc.description,
    basePrice: String(svc.basePrice),
    discountedPrice: svc.discountedPrice !== undefined ? String(svc.discountedPrice) : "",
    duration: String(svc.duration),
    imageUrl: svc.imageUrl || "",
    inclusionsText: svc.inclusions.join("\n"),
    exclusionsText: svc.exclusions.join("\n"),
    isMostBooked: svc.isMostBooked,
    isActive: svc.isActive,
  };
}

export default function AdminCatalogPage() {
  const { data, loading, error, reload } = useAdminData<{ services: AdminServiceRecord[] }>("catalog");
  const catsQuery = useAdminData<{ categories: AdminCategoryRecord[] }>("categories");

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused" | "featured">("all");
  const [editing, setEditing] = useState<{ mode: "create" | "edit"; form: ServiceFormState } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminServiceRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const services = useMemo(() => data?.services ?? [], [data]);
  const categories = useMemo(() => {
    const live = catsQuery.data?.categories ?? [];
    return live.length > 0
      ? live
      : CATEGORIES.map((c, idx) => ({ ...c, sortOrder: idx, isActive: true }));
  }, [catsQuery.data]);

  const catLabelMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.label])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (catFilter !== "all" && s.category !== catFilter) return false;
      if (statusFilter === "active" && !s.isActive) return false;
      if (statusFilter === "paused" && s.isActive) return false;
      if (statusFilter === "featured" && !s.isMostBooked) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.subcategory.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [services, catFilter, statusFilter, search]);

  const {
    containerRef: tableRef,
    visibleItems: visibleServices,
    topPaddingPx: tableTopPx,
    bottomPaddingPx: tableBottomPx,
  } = useWindowedList(filtered, { itemHeight: 68, columns: 1, overscanRows: 5, threshold: 30 });

  const summary = useMemo(() => {
    const active = services.filter((s) => s.isActive).length;
    const discounted = services.filter(
      (s) => typeof s.discountedPrice === "number" && s.discountedPrice < s.basePrice
    ).length;
    const featured = services.filter((s) => s.isMostBooked).length;
    return { total: services.length, active, discounted, featured };
  }, [services]);

  async function handleQuickToggle(svc: AdminServiceRecord, field: "isActive" | "isMostBooked") {
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest("catalog", {
        method: "PATCH",
        body: JSON.stringify({ id: svc.id, [field]: !svc[field] }),
      });
      setFeedback({ ok: true, msg: `Updated '${svc.name}'.` });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Update failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSyncDefaults() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminRequest<{ addedCategories: number; addedServices: number }>(
        "catalog",
        { method: "POST", body: JSON.stringify({ action: "sync_defaults" }) }
      );
      setFeedback({
        ok: true,
        msg: `Synced defaults: +${res.addedCategories} categories, +${res.addedServices} services.`,
      });
      invalidateCatalogCache();
      reload();
      catsQuery.reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Sync failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || saving) return;
    const f = editing.form;
    const basePrice = Number(f.basePrice);
    const discountedPrice = f.discountedPrice.trim() ? Number(f.discountedPrice) : null;
    const duration = Number(f.duration);
    const inclusions = f.inclusionsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const exclusions = f.exclusionsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (!Number.isFinite(basePrice) || basePrice < 0) {
      setFeedback({ ok: false, msg: "Enter a valid non-negative base price." });
      return;
    }
    if (discountedPrice !== null && (!Number.isFinite(discountedPrice) || discountedPrice > basePrice)) {
      setFeedback({ ok: false, msg: "Discounted price cannot exceed base price." });
      return;
    }
    if (!Number.isInteger(duration) || duration < 5 || duration > 1440) {
      setFeedback({ ok: false, msg: "Duration must be an integer between 5 and 1440 minutes." });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...(f.id.trim() ? { id: f.id.trim() } : {}),
        name: f.name.trim(),
        category: f.category,
        subcategory: f.subcategory.trim() || "General",
        description: f.description.trim(),
        basePrice,
        discountedPrice,
        duration,
        imageUrl: f.imageUrl.trim(),
        inclusions,
        exclusions,
        isMostBooked: f.isMostBooked,
        isActive: f.isActive,
      };
      await adminRequest("catalog", {
        method: editing.mode === "create" ? "POST" : "PATCH",
        body: JSON.stringify(payload),
      });
      setEditing(null);
      setFeedback({
        ok: true,
        msg: editing.mode === "create" ? `Added '${payload.name}'.` : `Saved '${payload.name}'.`,
      });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest(`catalog?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setFeedback({ ok: true, msg: `Deleted '${deleteTarget.name}'.` });
      setDeleteTarget(null);
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Delete failed." });
    } finally {
      setSaving(false);
    }
  }

  const activeCategoryObj = editing
    ? categories.find((c) => c.id === editing.form.category)
    : undefined;

  return (
    <div className="space-y-5 text-ink">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Products &amp; Services Catalog
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Add, edit, reprice, feature, pause, or delete live Prayagraj services
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncDefaults}
            disabled={saving}
            className="px-3.5 py-2 rounded-xl border border-line bg-surface hover:border-primary/40 text-xs font-semibold text-ink transition-colors cursor-pointer disabled:opacity-60"
          >
            Sync Defaults
          </button>
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface hover:border-primary/40 text-xs font-semibold text-ink transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshIcon fontSize="small" className={clsx("text-primary", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({
                mode: "create",
                form: {
                  ...EMPTY_FORM,
                  category: categories[0]?.id || "electrical",
                },
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <AddIcon style={{ fontSize: 18 }} />
            Add Service
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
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

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Services", value: summary.total, filter: "all" as const },
          { label: "Live / Active", value: summary.active, filter: "active" as const },
          { label: "On Discount", value: summary.discounted, filter: "all" as const },
          { label: "Most Booked", value: summary.featured, filter: "featured" as const },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => setStatusFilter(card.filter)}
            className="bg-surface border border-line hover:border-primary/40 rounded-2xl p-4 text-left shadow-card transition-all cursor-pointer"
          >
            <p className="font-display text-2xl font-extrabold text-ink">{card.value}</p>
            <p className="text-xs font-semibold text-ink-secondary mt-0.5">{card.label}</p>
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-surface border border-line rounded-2xl p-3.5 shadow-card space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <SearchIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              style={{ fontSize: 17 }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service name, ID, subcategory..."
              className="w-full pl-9 pr-4 py-2 bg-canvas border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3.5 py-2 bg-canvas border border-line rounded-xl text-xs font-semibold text-ink focus:outline-none focus:border-primary"
          >
            <option value="all">All Categories ({services.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "paused" | "featured")
            }
            aria-label="Filter by status"
            className="px-3.5 py-2 bg-canvas border border-line rounded-xl text-xs font-semibold text-ink focus:outline-none focus:border-primary"
          >
            <option value="all">All States</option>
            <option value="active">Active Only</option>
            <option value="paused">Paused Only</option>
            <option value="featured">Most Booked Only</option>
          </select>
        </div>
      </div>

      {/* Catalog Table */}
      <div ref={tableRef} className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-elevated/50 text-[10px] font-bold text-ink-secondary uppercase tracking-wider">
                <th className="px-4 py-3.5">Product / Service</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Pricing</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 text-xs">
              {loading && services.length === 0 ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-5 bg-elevated rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-ink-secondary">
                    <Inventory2Icon style={{ fontSize: 34 }} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-semibold text-ink">No services match your filter</p>
                    <p className="text-xs mt-1">
                      Click Add Service or Sync Defaults to populate the catalog.
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {tableTopPx > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={7} style={{ height: tableTopPx, padding: 0 }} />
                    </tr>
                  )}
                  {visibleServices.map((svc) => {
                  const effPrice = svc.discountedPrice ?? svc.basePrice;
                  const pctOff =
                    svc.discountedPrice !== undefined && svc.basePrice > 0 && svc.discountedPrice < svc.basePrice
                      ? Math.round(((svc.basePrice - svc.discountedPrice) / svc.basePrice) * 100)
                      : 0;
                  return (
                    <tr key={svc.id} className="hover:bg-elevated/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-11 h-11 rounded-xl bg-elevated border border-line overflow-hidden shrink-0 flex items-center justify-center">
                            {svc.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={svc.imageUrl}
                                alt={svc.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Inventory2Icon className="text-ink-muted" style={{ fontSize: 18 }} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-ink truncate max-w-[220px]">{svc.name}</p>
                            <p className="text-[11px] text-ink-secondary truncate max-w-[220px]">
                              {svc.subcategory} · <span className="font-mono">{svc.id}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-elevated border border-line font-semibold text-ink">
                          {catLabelMap.get(svc.category) || svc.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-ink">
                            ₹{effPrice.toLocaleString("en-IN")}
                          </span>
                          {pctOff > 0 && (
                            <>
                              <span className="text-[11px] text-ink-muted line-through">
                                ₹{svc.basePrice.toLocaleString("en-IN")}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-primary-tint text-primary text-[10px] font-bold">
                                -{pctOff}%
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-ink-secondary font-medium">
                        {svc.duration} min
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickToggle(svc, "isMostBooked")}
                          className={clsx(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                            svc.isMostBooked
                              ? "bg-accent-amber-light border-[#F4B544]/40 text-ink"
                              : "bg-elevated border-line text-ink-muted hover:text-ink"
                          )}
                        >
                          <StarIcon style={{ fontSize: 13 }} className={svc.isMostBooked ? "text-[#D99B26]" : ""} />
                          {svc.isMostBooked ? "Popular" : "Standard"}
                        </button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickToggle(svc, "isActive")}
                          className={clsx(
                            "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                            svc.isActive
                              ? "bg-primary-tint text-primary border-primary/25"
                              : "bg-accent-red-light text-accent-red border-accent-red/25"
                          )}
                        >
                          {svc.isActive ? "Active" : "Paused"}
                        </button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ mode: "edit", form: toFormState(svc) })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-canvas hover:border-primary/40 font-semibold text-ink cursor-pointer"
                          >
                            <EditOutlinedIcon style={{ fontSize: 14 }} />
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${svc.name}`}
                            onClick={() => setDeleteTarget(svc)}
                            className="p-1.5 rounded-lg border border-line bg-canvas hover:border-accent-red/40 text-ink-secondary hover:text-accent-red cursor-pointer"
                          >
                            <DeleteOutlineIcon style={{ fontSize: 15 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                  {tableBottomPx > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={7} style={{ height: tableBottomPx, padding: 0 }} />
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden my-auto"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-elevated/50">
              <h2 className="font-display text-base font-extrabold text-ink">
                {editing.mode === "create" ? "Add New Product / Service" : `Edit: ${editing.form.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-elevated text-ink-secondary cursor-pointer"
              >
                <CloseIcon style={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Service Name *</label>
                  <input
                    required
                    value={editing.form.name}
                    onChange={(e) =>
                      setEditing({ ...editing, form: { ...editing.form, name: e.target.value } })
                    }
                    placeholder="e.g. Split AC Jet Servicing"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">
                    Service ID {editing.mode === "create" ? "(optional slug)" : "(locked)"}
                  </label>
                  <input
                    disabled={editing.mode === "edit"}
                    value={editing.form.id}
                    onChange={(e) =>
                      setEditing({ ...editing, form: { ...editing.form, id: e.target.value } })
                    }
                    placeholder="Auto-generated if blank"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm font-mono text-ink disabled:opacity-60 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Category *</label>
                  <select
                    value={editing.form.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, category: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Subcategory *</label>
                  <input
                    required
                    list="catalog-subcategories"
                    value={editing.form.subcategory}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, subcategory: e.target.value },
                      })
                    }
                    placeholder="e.g. AC Service & Repair"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                  <datalist id="catalog-subcategories">
                    {(activeCategoryObj?.subcategories ?? []).map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={editing.form.description}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      form: { ...editing.form, description: e.target.value },
                    })
                  }
                  placeholder="Scope, tools used, and warranty summary"
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Base Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={1000000}
                    value={editing.form.basePrice}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, basePrice: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Offer Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={editing.form.discountedPrice}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, discountedPrice: e.target.value },
                      })
                    }
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Duration (min) *</label>
                  <input
                    required
                    type="number"
                    min={5}
                    max={1440}
                    value={editing.form.duration}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, duration: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Image URL (HTTPS)</label>
                <input
                  value={editing.form.imageUrl}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      form: { ...editing.form, imageUrl: e.target.value },
                    })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Inclusions (one per line)</label>
                  <textarea
                    rows={3}
                    value={editing.form.inclusionsText}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, inclusionsText: e.target.value },
                      })
                    }
                    placeholder={"Filter wash\nPressure check"}
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Exclusions (one per line)</label>
                  <textarea
                    rows={3}
                    value={editing.form.exclusionsText}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, exclusionsText: e.target.value },
                      })
                    }
                    placeholder={"Spare parts billed separately"}
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs text-ink focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.form.isActive}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, isActive: e.target.checked },
                      })
                    }
                    className="accent-[#0F766E] w-4 h-4"
                  />
                  Active on Storefront
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.form.isMostBooked}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, isMostBooked: e.target.checked },
                      })
                    }
                    className="accent-[#0F766E] w-4 h-4"
                  />
                  Feature in Popular / Most Booked
                </label>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line bg-elevated/50 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-line bg-surface text-xs font-bold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving…" : editing.mode === "create" ? "Create Service" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface border border-line rounded-2xl p-5 shadow-2xl space-y-4">
            <h2 className="font-display text-base font-extrabold text-ink">Delete Service?</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              This will permanently remove <strong>{deleteTarget.name}</strong> ({deleteTarget.id}) from the
              live Supabase catalog. Existing historical bookings remain untouched.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-line text-xs font-bold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-accent-red text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Deleting…" : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
