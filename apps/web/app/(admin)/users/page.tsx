"use client";

import React, { useMemo, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import DownloadIcon from "@mui/icons-material/Download";
import CloseIcon from "@mui/icons-material/Close";
import PeopleIcon from "@mui/icons-material/People";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { clsx } from "clsx";

import { adminRequest, useAdminData } from "@/lib/admin-client";
import { useWindowedList } from "@/lib/use-windowed-list";
import { formatCsvCell } from "@/lib/security";

interface CustomerAddressPreview {
  id?: string;
  label?: string;
  line1?: string;
  city?: string;
  pincode?: string;
}

interface AdminUserRecord {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone: string;
  photoURL: string;
  membership: "FREE" | "SMART_CARE" | "FAMILY_CARE_PLUS";
  accountStatus: "ACTIVE" | "SUSPENDED";
  addressesCount: number;
  addresses: CustomerAddressPreview[];
  adminNotes: string;
  bookingCount: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

const MEMBERSHIP_BADGE: Record<string, string> = {
  FREE: "bg-elevated text-ink-secondary border-line",
  SMART_CARE: "bg-primary-tint text-primary border-primary/25",
  FAMILY_CARE_PLUS: "bg-accent-amber-light text-ink border-[#F4B544]/40",
};

export default function AdminUsersPage() {
  const { data, loading, error, reload } = useAdminData<{ users: AdminUserRecord[] }>("users");
  const users = useMemo(() => data?.users ?? [], [data]);

  const [search, setSearch] = useState("");
  const [membershipFilter, setMembershipFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [editing, setEditing] = useState<AdminUserRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    membership: "FREE",
    adminNotes: "",
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (membershipFilter !== "ALL" && u.membership !== membershipFilter) return false;
      if (statusFilter !== "ALL" && u.accountStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, search, membershipFilter, statusFilter]);

  const {
    containerRef: tableRef,
    visibleItems: visibleUsers,
    topPaddingPx: tableTopPx,
    bottomPaddingPx: tableBottomPx,
  } = useWindowedList(filtered, { itemHeight: 64, columns: 1, overscanRows: 5, threshold: 30 });

  const summary = useMemo(() => {
    const paid = users.filter((u) => u.membership !== "FREE").length;
    const active = users.filter((u) => u.accountStatus === "ACTIVE").length;
    const suspended = users.filter((u) => u.accountStatus === "SUSPENDED").length;
    return { total: users.length, paid, active, suspended };
  }, [users]);

  function exportUsersCsv() {
    const header = ["UID", "Name", "Email", "Phone", "Membership", "Status", "Bookings", "Spent (INR)"];
    const rows = filtered.map((u) =>
      [u.uid, u.name, u.email, u.phone, u.membership, u.accountStatus, u.bookingCount, u.totalSpent]
        .map(formatCsvCell)
        .join(",")
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([[header.join(","), ...rows].join("\r\n")], { type: "text/csv" })
    );
    link.download = "homies-customers.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest("users", {
        method: "PATCH",
        body: JSON.stringify({
          uid: editing.uid,
          name: editing.name,
          phone: editing.phone,
          membership: editing.membership,
          accountStatus: editing.accountStatus,
          adminNotes: editing.adminNotes,
        }),
      });
      setFeedback({ ok: true, msg: `Updated customer '${editing.name}'.` });
      setEditing(null);
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Update failed." });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await adminRequest("users", {
        method: "POST",
        body: JSON.stringify(newUser),
      });
      setFeedback({ ok: true, msg: `Added customer '${newUser.name}'.` });
      setCreating(false);
      setNewUser({ name: "", email: "", phone: "", membership: "FREE", adminNotes: "" });
      reload();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : "Create failed." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
            Customers &amp; Users
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Manage customer profiles, Homies Plus memberships, account status &amp; CRM notes
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!filtered.length}
            onClick={exportUsersCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-surface hover:border-primary/40 text-xs font-semibold text-ink disabled:opacity-50 cursor-pointer"
          >
            <DownloadIcon style={{ fontSize: 15 }} className="text-primary" />
            Export CSV
          </button>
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
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            <AddIcon style={{ fontSize: 18 }} />
            Add Customer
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

      {/* Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Users", value: summary.total },
          { label: "Plus Members", value: summary.paid },
          { label: "Active Accounts", value: summary.active },
          { label: "Suspended", value: summary.suspended },
        ].map((card) => (
          <div key={card.label} className="bg-surface border border-line rounded-2xl p-4 shadow-card">
            <p className="font-display text-2xl font-extrabold text-ink">{card.value}</p>
            <p className="text-xs font-semibold text-ink-secondary mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-surface border border-line rounded-2xl p-3.5 shadow-card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            style={{ fontSize: 17 }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, phone or UID..."
            className="w-full pl-9 pr-4 py-2 bg-canvas border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={membershipFilter}
          onChange={(e) => setMembershipFilter(e.target.value)}
          aria-label="Filter by membership"
          className="px-3.5 py-2 bg-canvas border border-line rounded-xl text-xs font-semibold text-ink focus:outline-none focus:border-primary"
        >
          <option value="ALL">All Tiers</option>
          <option value="FREE">Free Tier</option>
          <option value="SMART_CARE">Smart Care</option>
          <option value="FAMILY_CARE_PLUS">Family Care Plus</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by account status"
          className="px-3.5 py-2 bg-canvas border border-line rounded-xl text-xs font-semibold text-ink focus:outline-none focus:border-primary"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Users Table */}
      <div ref={tableRef} className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-elevated/50 text-[10px] font-bold text-ink-secondary uppercase tracking-wider">
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Membership</th>
                <th className="px-4 py-3.5">Bookings &amp; Spend</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 text-xs">
              {loading && users.length === 0 ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-5 bg-elevated rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-ink-secondary">
                    <PeopleIcon style={{ fontSize: 34 }} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-semibold text-ink">No customer accounts match</p>
                  </td>
                </tr>
              ) : (
                <>
                  {tableTopPx > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={6} style={{ height: tableTopPx, padding: 0 }} />
                    </tr>
                  )}
                  {visibleUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-elevated/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-cta text-white font-bold flex items-center justify-center shrink-0">
                          {u.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-ink truncate max-w-[180px]">{u.name}</p>
                          <p className="text-[10px] font-mono text-ink-muted truncate max-w-[180px]">
                            {u.uid}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-ink">{u.email || "—"}</p>
                      <p className="text-[11px] text-ink-secondary">
                        {u.phone || "No phone"} · {u.addressesCount} saved addr
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={clsx(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                          MEMBERSHIP_BADGE[u.membership] || MEMBERSHIP_BADGE.FREE
                        )}
                      >
                        {u.membership.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-bold text-ink">{u.bookingCount} bookings</p>
                      <p className="text-[11px] text-ink-secondary">
                        ₹{u.totalSpent.toLocaleString("en-IN")} spent
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={clsx(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                          u.accountStatus === "ACTIVE"
                            ? "bg-primary-tint text-primary border-primary/25"
                            : "bg-accent-red-light text-accent-red border-accent-red/25"
                        )}
                      >
                        {u.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...u })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-canvas hover:border-primary/40 font-semibold text-ink cursor-pointer"
                      >
                        <EditOutlinedIcon style={{ fontSize: 14 }} />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
                  {tableBottomPx > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={6} style={{ height: tableBottomPx, padding: 0 }} />
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden my-auto"
          >
            <div className="px-5 py-4 border-b border-line bg-elevated/50 flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-ink">
                Manage Customer: {editing.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-elevated text-ink-secondary cursor-pointer"
              >
                <CloseIcon style={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ink mb-1">Full Name</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Phone</label>
                  <input
                    value={editing.phone}
                    onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ink mb-1">Membership Tier</label>
                  <select
                    value={editing.membership}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        membership: e.target.value as AdminUserRecord["membership"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  >
                    <option value="FREE">Free Tier</option>
                    <option value="SMART_CARE">Smart Care</option>
                    <option value="FAMILY_CARE_PLUS">Family Care Plus</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Account Status</label>
                  <select
                    value={editing.accountStatus}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        accountStatus: e.target.value as AdminUserRecord["accountStatus"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-ink mb-1">Admin CRM Notes</label>
                <textarea
                  rows={2}
                  value={editing.adminNotes}
                  onChange={(e) => setEditing({ ...editing, adminNotes: e.target.value })}
                  placeholder="Support context, membership gift notes, or priority notes"
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-xs text-ink"
                />
              </div>

              {editing.addresses.length > 0 && (
                <div className="pt-2 border-t border-line space-y-1.5">
                  <p className="font-bold text-ink">Saved Prayagraj Addresses</p>
                  {editing.addresses.map((addr, idx) => (
                    <p key={addr.id || idx} className="text-[11px] text-ink-secondary">
                      • <strong>{addr.label || "Home"}:</strong> {addr.line1}, {addr.city}{" "}
                      {addr.pincode}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-line bg-elevated/50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-line text-xs font-bold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Customer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Customer Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-line bg-elevated/50 flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-ink">Add Customer Profile</h2>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="p-1.5 rounded-lg hover:bg-elevated text-ink-secondary cursor-pointer"
              >
                <CloseIcon style={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-ink mb-1">Full Name *</label>
                <input
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Customer full name"
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                />
              </div>
              <div>
                <label className="block font-bold text-ink mb-1">Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="customer@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ink mb-1">Phone</label>
                  <input
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    placeholder="+91..."
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ink mb-1">Membership</label>
                  <select
                    value={newUser.membership}
                    onChange={(e) => setNewUser({ ...newUser, membership: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                  >
                    <option value="FREE">Free Tier</option>
                    <option value="SMART_CARE">Smart Care</option>
                    <option value="FAMILY_CARE_PLUS">Family Care Plus</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-ink mb-1">CRM Note</label>
                <input
                  value={newUser.adminNotes}
                  onChange={(e) => setNewUser({ ...newUser, adminNotes: e.target.value })}
                  placeholder="Optional admin notes"
                  className="w-full px-3 py-2 rounded-xl bg-canvas border border-line text-sm text-ink"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-line bg-elevated/50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-4 py-2 rounded-xl border border-line text-xs font-bold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Adding…" : "Create Customer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
