"use client";

import React, { useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import CloseIcon from "@mui/icons-material/Close";
import CategoryIcon from "@mui/icons-material/Category";
import { clsx } from "clsx";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import type { AdminCategoryRecord } from "@/lib/admin-catalog";
import { invalidateCatalogCache } from "@/lib/use-catalog";

const COLOR_PRESETS = [
  { color: "#0F766E", bgColor: "#E7F5F2", name: "Teal" },
  { color: "#F59E0B", bgColor: "#FEF3C7", name: "Amber" },
  { color: "#3B82F6", bgColor: "#DBEAFE", name: "Blue" },
  { color: "#10B981", bgColor: "#D1FAE5", name: "Emerald" },
  { color: "#6366F1", bgColor: "#EEF2FF", name: "Indigo" },
  { color: "#EC4899", bgColor: "#FCE7F3", name: "Rose" },
  { color: "#EF4444", bgColor: "#FEE2E2", name: "Red" },
];

interface CategoryFormState {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  sortOrder: string;
  isActive: boolean;
  subcategories: string[];
}

export default function AdminCategoriesPage() {
  const { data, loading, error, reload } = useAdminData<{ categories: AdminCategoryRecord[] }>(
    "categories"
  );
  const categories = useMemo(() => data?.categories ?? [], [data]);

  const [editing, setEditing] = useState<{ mode: "create" | "edit"; form: CategoryFormState } | null>(
    null
  );
  const [newSubInput, setNewSubInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  function openCreate() {
    setNewSubInput("");
    setEditing({
      mode: "create",
      form: {
        id: "",
        label: "",
        color: "#0F766E",
        bgColor: "#E7F5F2",
        sortOrder: String(categories.length),
        isActive: true,
        subcategories: [],
      },
    });
  }

  function openEdit(cat: AdminCategoryRecord) {
    setNewSubInput("");
    setEditing({
      mode: "edit",
      form: {
        id: cat.id,
        label: cat.label,
        color: cat.color,
        bgColor: cat.bgColor,
        sortOrder: String(cat.sortOrder),
        isActive: cat.isActive,
        subcategories: [...cat.subcategories],
      },
    });
  }

  function addSubcategoryChip() {
    if (!editing) return;
    const trimmed = newSubInput.trim();
    if (!trimmed) return;
    if (!editing.form.subcategories.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setEditing({
        ...editing,
        form: {
          ...editing.form,
          subcategories: [...editing.form.subcategories, trimmed],
        },
      });
    }
    setNewSubInput("");
  }

  async function handleToggleActive(cat: AdminCategoryRecord) {
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest("categories", {
        method: "PATCH",
        body: JSON.stringify({ id: cat.id, isActive: !cat.isActive }),
      });
      setFeedback({ ok: true, msg: `${cat.label} is now ${!cat.isActive ? "active" : "hidden"}.` });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Update failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const sortOrder = Number(editing.form.sortOrder);
      const payload = {
        ...(editing.form.id.trim() ? { id: editing.form.id.trim().toLowerCase() } : {}),
        label: editing.form.label.trim(),
        color: editing.form.color,
        bgColor: editing.form.bgColor,
        sortOrder: Number.isInteger(sortOrder) && sortOrder >= 0 ? sortOrder : 0,
        isActive: editing.form.isActive,
        subcategories: editing.form.subcategories,
      };
      await adminRequest("categories", {
        method: editing.mode === "create" ? "POST" : "PATCH",
        body: JSON.stringify(payload),
      });
      setEditing(null);
      setFeedback({
        ok: true,
        msg:
          editing.mode === "create"
            ? `Created category '${payload.label}'.`
            : `Updated category '${payload.label}'.`,
      });
      invalidateCatalogCache();
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat: AdminCategoryRecord) {
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest(`categories?id=${encodeURIComponent(cat.id)}`, {
        method: "DELETE",
      });
      setFeedback({ ok: true, msg: `Deleted category '${cat.label}'.` });
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Delete failed." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Categories &amp; Subcategories
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Organize trade categories, storefront sort order, accent colors, and subcategories
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface hover:border-primary/40 text-xs font-semibold text-ink cursor-pointer"
          >
            <RefreshIcon fontSize="small" className={clsx("text-primary", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            <AddIcon style={{ fontSize: 18 }} />
            New Category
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

      {loading && categories.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl border border-line bg-surface animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl p-12 text-center shadow-card">
          <CategoryIcon style={{ fontSize: 36 }} className="mx-auto mb-2 text-ink-muted" />
          <p className="text-sm font-bold text-ink">No categories found in database</p>
          <p className="text-xs text-ink-secondary mt-1">
            Create your first category or use Sync Defaults in Products &amp; Services.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-surface border border-line rounded-2xl p-5 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-black shrink-0 border border-black/5"
                      style={{ backgroundColor: cat.bgColor, color: cat.color }}
                    >
                      {cat.label.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-extrabold text-ink truncate">
                        {cat.label}
                      </h2>
                      <p className="text-[11px] text-ink-secondary font-mono truncate">
                        /{cat.id} · #{cat.sortOrder} · {cat.serviceCount ?? 0} services
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat)}
                    disabled={saving}
                    className={clsx(
                      "px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 cursor-pointer",
                      cat.isActive
                        ? "bg-primary-tint text-primary border-primary/25"
                        : "bg-accent-red-light text-accent-red border-accent-red/25"
                    )}
                  >
                    {cat.isActive ? "Active" : "Hidden"}
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-ink-muted uppercase tracking-wider mb-1.5">
                    Subcategories ({cat.subcategories.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subcategories.length === 0 ? (
                      <span className="text-[11px] text-ink-muted">No subcategories defined</span>
                    ) : (
                      cat.subcategories.slice(0, 6).map((sub) => (
                        <span
                          key={sub}
                          className="px-2 py-0.5 rounded-lg bg-elevated border border-line text-[11px] font-medium text-ink"
                        >
                          {sub}
                        </span>
                      ))
                    )}
                    {cat.subcategories.length > 6 && (
                      <span className="px-2 py-0.5 text-[11px] text-primary font-bold">
                        +{cat.subcategories.length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line bg-canvas hover:border-primary/40 text-xs font-semibold text-ink cursor-pointer"
                >
                  <EditOutlinedIcon style={{ fontSize: 14 }} />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-line bg-canvas hover:border-accent-red/40 text-xs font-semibold text-ink-secondary hover:text-accent-red cursor-pointer disabled:opacity-50"
                >
                  <DeleteOutlineIcon style={{ fontSize: 14 }} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden my-auto"
          >
            <div className="px-5 py-4 border-b border-line bg-elevated/50 flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-ink">
                {editing.mode === "create" ? "Create Category" : `Edit: ${editing.form.label}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-elevated text-ink-secondary cursor-pointer"
              >
                <CloseIcon style={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Display Name *</label>
                  <input
                    required
                    value={editing.form.label}
                    onChange={(e) =>
                      setEditing({ ...editing, form: { ...editing.form, label: e.target.value } })
                    }
                    placeholder="e.g. Solar & EV"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">
                    Category Slug {editing.mode === "edit" ? "(locked)" : "(optional)"}
                  </label>
                  <input
                    disabled={editing.mode === "edit"}
                    value={editing.form.id}
                    onChange={(e) =>
                      setEditing({ ...editing, form: { ...editing.form, id: e.target.value } })
                    }
                    placeholder="e.g. solar-ev"
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm font-mono text-ink disabled:opacity-60 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-ink mb-1">Sort Order</label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={editing.form.sortOrder}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, sortOrder: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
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
                    Visible on Storefront
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1.5">Color Theme</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          form: { ...editing.form, color: p.color, bgColor: p.bgColor },
                        })
                      }
                      className={clsx(
                        "px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer",
                        editing.form.color === p.color
                          ? "border-primary ring-2 ring-primary/25"
                          : "border-line"
                      )}
                      style={{ backgroundColor: p.bgColor, color: p.color }}
                    >
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1.5">Subcategories</label>
                <div className="flex gap-2 mb-2.5">
                  <input
                    value={newSubInput}
                    onChange={(e) => setNewSubInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubcategoryChip();
                      }
                    }}
                    placeholder="Type subcategory and press Add"
                    className="flex-1 px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={addSubcategoryChip}
                    className="px-3.5 py-2 rounded-xl bg-primary-tint text-primary font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {editing.form.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-elevated border border-line font-semibold text-ink"
                    >
                      <span>{sub}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            form: {
                              ...editing.form,
                              subcategories: editing.form.subcategories.filter((s) => s !== sub),
                            },
                          })
                        }
                        className="text-ink-muted hover:text-accent-red cursor-pointer"
                      >
                        <CloseIcon style={{ fontSize: 13 }} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line bg-elevated/50 flex justify-end gap-2">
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
                {saving ? "Saving…" : editing.mode === "create" ? "Create Category" : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
