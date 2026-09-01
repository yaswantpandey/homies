"use client";

import React, { useState } from "react";
import SaveIcon from "@mui/icons-material/Save";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import WifiIcon from "@mui/icons-material/Wifi";
import PaymentIcon from "@mui/icons-material/Payment";
import MapIcon from "@mui/icons-material/Map";
import GavelIcon from "@mui/icons-material/Gavel";
import StorageIcon from "@mui/icons-material/Storage";
import SecurityIcon from "@mui/icons-material/Security";
import NotificationsIcon from "@mui/icons-material/Notifications";
import BusinessIcon from "@mui/icons-material/Business";
import TuneIcon from "@mui/icons-material/Tune";
import PeopleIcon from "@mui/icons-material/People";
import ApiIcon from "@mui/icons-material/Api";
import { clsx } from "clsx";

const TABS = [
  { id: "platform",  label: "Platform",      Icon: TuneIcon },
  { id: "admins",    label: "Admin Users",   Icon: PeopleIcon },
  { id: "notifs",    label: "Notifications", Icon: NotificationsIcon },
  { id: "api",       label: "API & Health",  Icon: ApiIcon },
  { id: "security",  label: "Security",      Icon: SecurityIcon },
];

type TabId = "platform" | "admins" | "notifs" | "api" | "security";

// Toggle component
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative w-10 h-5.5 rounded-full transition-all duration-300 flex-shrink-0",
        checked ? "bg-indigo-600" : "bg-gray-200"
      )}
      style={{ width: 40, height: 22 }}
    >
      <div className={clsx(
        "absolute top-[3px] w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300",
        checked ? "left-[20px]" : "left-[3px]"
      )} />
    </button>
  );
}

// Section wrapper
function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
      <div className="px-6 py-4 border-b border-gray-50">
        <p className="text-sm font-bold text-gray-900">{title}</p>
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// Field row
function FieldRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 py-3.5 border-b border-gray-50 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

const ADMINS = [
  { id: "a1", name: "Aryan Srivastava", email: "aryan@homiesapp.in",   role: "Super Admin", last: "Now",       avatar: "AS", g: "from-indigo-400 to-violet-500" },
  { id: "a2", name: "Priya Mishra",     email: "priya.m@homiesapp.in", role: "Ops Admin",   last: "2h ago",    avatar: "PM", g: "from-rose-400 to-pink-500" },
  { id: "a3", name: "Rahul Khanna",     email: "rahul@homiesapp.in",   role: "Finance",     last: "Yesterday", avatar: "RK", g: "from-teal-400 to-emerald-500" },
];

const API_SERVICES = [
  { label: "API Gateway",     status: "healthy",  latency: "42ms",   Icon: WifiIcon },
  { label: "Payment Bridge",  status: "healthy",  latency: "128ms",  Icon: PaymentIcon },
  { label: "Maps Service",    status: "healthy",  latency: "89ms",   Icon: MapIcon },
  { label: "Dispute Queue",   status: "degraded", latency: "—",      Icon: GavelIcon },
  { label: "Cloud Storage",   status: "healthy",  latency: "15ms",   Icon: StorageIcon },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("platform");
  const [saved, setSaved] = useState(false);

  // Platform settings state
  const [commission, setCommission]         = useState("25");
  const [serviceRadius, setServiceRadius]   = useState("10");
  const [minPayout, setMinPayout]           = useState("500");
  const [maxDiscount, setMaxDiscount]       = useState("30");
  const [platformName, setPlatformName]     = useState("HomiesApp");
  const [city, setCity]                     = useState("Prayagraj");
  const [autoAssign, setAutoAssign]         = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Notification toggles
  const [notifs, setNotifs] = useState({
    newBooking:     true,
    kycSubmission:  true,
    disputeRaised:  true,
    payoutProcessed: false,
    systemAlert:    true,
    dailyReport:    false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Settings</h1>
          <p className="text-sm text-gray-400 mt-0.5">Platform configuration & administration</p>
        </div>
        <button
          onClick={handleSave}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
            saved
              ? "bg-emerald-500 text-white"
              : "bg-indigo-600 hover:bg-indigo-700 text-white"
          )}
        >
          {saved ? <CheckCircleIcon style={{ fontSize: 16 }} /> : <SaveIcon style={{ fontSize: 16 }} />}
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 overflow-x-auto">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as TabId)}
            className={clsx(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex-1 justify-center transition-all",
              activeTab === id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Icon style={{ fontSize: 15 }} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* ── Platform Tab ──────────────────────── */}
      {activeTab === "platform" && (
        <div className="space-y-4 animate-fade-in">
          <Section title="Brand & Region" desc="Core platform identity">
            <FieldRow label="Platform Name">
              <input value={platformName} onChange={(e) => setPlatformName(e.target.value)}
                className="w-48 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </FieldRow>
            <FieldRow label="Primary City" desc="Main operational city">
              <input value={city} onChange={(e) => setCity(e.target.value)}
                className="w-48 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </FieldRow>
            <FieldRow label="Business Icon">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                  <span className="text-white font-black text-sm">H</span>
                </div>
                <button className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:border-gray-400 transition-all">
                  Change Icon
                </button>
              </div>
            </FieldRow>
          </Section>

          <Section title="Commission & Payout" desc="Financial parameters">
            <FieldRow label="Platform Commission (%)" desc="Cut taken from each booking">
              <div className="flex items-center gap-2">
                <input type="number" value={commission} onChange={(e) => setCommission(e.target.value)} min={0} max={50}
                  className="w-20 px-3 py-2 border border-gray-200 rounded-xl text-sm text-center font-bold focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                <span className="text-sm text-gray-400 font-semibold">%</span>
              </div>
            </FieldRow>
            <FieldRow label="Minimum Payout (₹)" desc="Minimum balance before payout">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400 font-semibold">₹</span>
                <input type="number" value={minPayout} onChange={(e) => setMinPayout(e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-sm text-center font-bold focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
              </div>
            </FieldRow>
            <FieldRow label="Max Discount (%)" desc="Maximum coupon discount allowed">
              <div className="flex items-center gap-2">
                <input type="number" value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} min={0} max={80}
                  className="w-20 px-3 py-2 border border-gray-200 rounded-xl text-sm text-center font-bold focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                <span className="text-sm text-gray-400 font-semibold">%</span>
              </div>
            </FieldRow>
          </Section>

          <Section title="Operations" desc="Booking & dispatch settings">
            <FieldRow label="Service Radius (km)" desc="Max distance for worker assignment">
              <div className="flex items-center gap-2">
                <input type="range" min={1} max={50} value={serviceRadius} onChange={(e) => setServiceRadius(e.target.value)}
                  className="w-32 accent-indigo-600" />
                <span className="w-10 text-sm font-bold text-gray-900">{serviceRadius}km</span>
              </div>
            </FieldRow>
            <FieldRow label="Auto-assign Workers" desc="Automatically assign nearest available worker">
              <Toggle checked={autoAssign} onChange={setAutoAssign} />
            </FieldRow>
            <FieldRow label="Maintenance Mode" desc="Pause all new bookings">
              <div className="flex items-center gap-2">
                <Toggle checked={maintenanceMode} onChange={setMaintenanceMode} />
                {maintenanceMode && (
                  <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full border border-red-200 animate-pulse">ACTIVE</span>
                )}
              </div>
            </FieldRow>
          </Section>
        </div>
      )}

      {/* ── Admin Users Tab ──────────────────── */}
      {activeTab === "admins" && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{ADMINS.length} admin users</p>
            <button className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors">
              <AddIcon style={{ fontSize: 15 }} /> Invite Admin
            </button>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            {ADMINS.map((admin, i) => (
              <div key={admin.id} className={clsx("flex items-center gap-4 px-5 py-4 hover:bg-gray-50/60 transition-colors", i > 0 && "border-t border-gray-50")}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${admin.g} flex items-center justify-center text-white text-xs font-black flex-shrink-0`}>
                  {admin.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900">{admin.name}</p>
                  <p className="text-xs text-gray-400">{admin.email}</p>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className={clsx(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                    admin.role === "Super Admin" ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                      : admin.role === "Finance" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                  )}>
                    {admin.role}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">Active {admin.last}</span>
                </div>
                <div className="flex items-center gap-1 ml-2">
                  <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                    <EditIcon style={{ fontSize: 15 }} />
                  </button>
                  {admin.role !== "Super Admin" && (
                    <button className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <DeleteOutlineIcon style={{ fontSize: 15 }} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Section title="Role Permissions" desc="What each role can access">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2.5 pr-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Permission</th>
                    {["Super Admin", "Ops Admin", "Finance"].map((r) => (
                      <th key={r} className="text-center py-2.5 px-3 font-bold text-gray-400 uppercase tracking-wider text-[10px]">{r}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {[
                    { perm: "View Dashboard",      sa: true,  ops: true,  fin: true },
                    { perm: "Manage Bookings",      sa: true,  ops: true,  fin: false },
                    { perm: "Approve KYC",          sa: true,  ops: true,  fin: false },
                    { perm: "Finance Reports",      sa: true,  ops: false, fin: true },
                    { perm: "Platform Settings",    sa: true,  ops: false, fin: false },
                    { perm: "Manage Admin Users",   sa: true,  ops: false, fin: false },
                  ].map((row) => (
                    <tr key={row.perm}>
                      <td className="py-3 pr-4 font-semibold text-gray-700">{row.perm}</td>
                      {[row.sa, row.ops, row.fin].map((v, i) => (
                        <td key={i} className="py-3 px-3 text-center">
                          {v ? <CheckCircleIcon className="text-emerald-500 mx-auto" style={{ fontSize: 16 }} />
                             : <span className="text-gray-200 text-base">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>
      )}

      {/* ── Notifications Tab ────────────────── */}
      {activeTab === "notifs" && (
        <div className="space-y-4 animate-fade-in">
          <Section title="Admin Notifications" desc="Choose what alerts you receive in the console">
            {(Object.entries(notifs) as [keyof typeof notifs, boolean][]).map(([key, val]) => {
              const labels: Record<keyof typeof notifs, { label: string; desc: string }> = {
                newBooking:     { label: "New Booking Placed",     desc: "Alert when a customer books a service" },
                kycSubmission:  { label: "KYC Submission",         desc: "When a worker uploads KYC documents" },
                disputeRaised:  { label: "Dispute Raised",         desc: "When a customer raises a dispute" },
                payoutProcessed:{ label: "Payout Processed",       desc: "When daily worker payouts are settled" },
                systemAlert:    { label: "System Alerts",          desc: "Service degradation, outages, errors" },
                dailyReport:    { label: "Daily Summary Report",   desc: "End-of-day operations email digest" },
              };
              const meta = labels[key];
              return (
                <FieldRow key={key} label={meta.label} desc={meta.desc}>
                  <Toggle checked={val} onChange={(v) => setNotifs({ ...notifs, [key]: v })} />
                </FieldRow>
              );
            })}
          </Section>

          <Section title="Notification Channels" desc="Where to send alerts">
            <FieldRow label="Email" desc="admin@homiesapp.in">
              <Toggle checked={true} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Push Notifications" desc="Browser desktop notifications">
              <Toggle checked={false} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Slack Webhook" desc="Send alerts to a Slack channel">
              <div className="flex items-center gap-2">
                <input placeholder="https://hooks.slack.com/..." className="w-56 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-indigo-400 transition-all" />
                <button className="px-3 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:border-gray-400 transition-all">Test</button>
              </div>
            </FieldRow>
          </Section>
        </div>
      )}

      {/* ── API & Health Tab ─────────────────── */}
      {activeTab === "api" && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {API_SERVICES.map((svc) => {
              const SIcon = svc.Icon;
              const isOk = svc.status === "healthy";
              return (
                <div key={svc.label} className={clsx(
                  "bg-white border rounded-2xl p-4",
                  isOk ? "border-gray-100" : "border-red-200 bg-red-50/30"
                )} style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isOk ? "bg-emerald-50" : "bg-red-50"}`}>
                      <SIcon style={{ fontSize: 17 }} className={isOk ? "text-emerald-600" : "text-red-500"} />
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${isOk ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isOk ? "bg-emerald-400" : "bg-red-400 animate-pulse"}`} />
                      {isOk ? "Healthy" : "Degraded"}
                    </div>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{svc.label}</p>
                  <p className="text-xs text-gray-400 mt-1">Latency: <span className="font-bold text-gray-700">{svc.latency}</span></p>
                </div>
              );
            })}
          </div>

          <Section title="API Keys" desc="Manage integration credentials">
            {[
              { label: "Firebase Service Account", key: "sk_live_••••••••••••••••••••••••••••••••", active: true },
              { label: "Razorpay API Key",          key: "rzp_live_••••••••••••••••••",              active: true },
              { label: "Google Maps Key",            key: "AIza••••••••••••••••••••••••••••••••",    active: true },
            ].map((k) => (
              <FieldRow key={k.label} label={k.label}>
                <div className="flex items-center gap-2">
                  <code className="text-xs text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg font-mono border border-gray-200">{k.key}</code>
                  <button className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-500 hover:border-gray-400 transition-all">Rotate</button>
                </div>
              </FieldRow>
            ))}
          </Section>
        </div>
      )}

      {/* ── Security Tab ─────────────────────── */}
      {activeTab === "security" && (
        <div className="space-y-4 animate-fade-in">
          <Section title="Authentication" desc="Admin access security settings">
            <FieldRow label="Two-Factor Authentication" desc="Required for all admin logins">
              <Toggle checked={true} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Session Timeout" desc="Auto-logout after inactivity">
              <select className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-all bg-white">
                <option>30 minutes</option>
                <option>1 hour</option>
                <option>4 hours</option>
                <option>8 hours</option>
              </select>
            </FieldRow>
            <FieldRow label="IP Allowlist" desc="Restrict admin access to specific IPs">
              <Toggle checked={false} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Login Audit Logs" desc="Track all admin sign-in activity">
              <Toggle checked={true} onChange={() => {}} />
            </FieldRow>
          </Section>

          <Section title="Data & Privacy" desc="Platform data handling">
            <FieldRow label="Auto-delete Old Bookings" desc="Remove bookings older than 2 years">
              <Toggle checked={false} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Customer Data Masking" desc="Mask PII in exports and logs">
              <Toggle checked={true} onChange={() => {}} />
            </FieldRow>
            <FieldRow label="Export Audit Trail" desc="Download all data access logs">
              <button className="px-3 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:border-gray-400 transition-all">
                Download CSV
              </button>
            </FieldRow>
          </Section>

          <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
            <p className="text-sm font-bold text-red-700 mb-1">Danger Zone</p>
            <p className="text-xs text-red-500 mb-4">These actions are irreversible. Proceed with extreme caution.</p>
            <div className="flex flex-wrap gap-2">
              <button className="px-3 py-2 bg-white border border-red-200 hover:border-red-400 text-red-600 rounded-xl text-xs font-bold transition-all">
                Clear All Cache
              </button>
              <button className="px-3 py-2 bg-white border border-red-200 hover:border-red-400 text-red-600 rounded-xl text-xs font-bold transition-all">
                Reset All Settings
              </button>
              <button className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all">
                Enable Maintenance Mode
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
