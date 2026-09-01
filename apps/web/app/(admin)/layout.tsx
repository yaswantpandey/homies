"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import DashboardIcon from "@mui/icons-material/Dashboard";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SettingsIcon from "@mui/icons-material/Settings";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsIcon from "@mui/icons-material/Notifications";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import KeyboardCommandKeyIcon from "@mui/icons-material/KeyboardCommandKey";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const NAV = [
  {
    section: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard",    Icon: DashboardIcon,       badge: null },
      { href: "/bookings",  label: "Bookings",     Icon: BookOnlineIcon,      badge: "1.8K" },
    ],
  },
  {
    section: "Management",
    items: [
      { href: "/workers",   label: "Workers & KYC", Icon: VerifiedUserIcon,   badge: "47" },
      { href: "/finance",   label: "Finance",        Icon: AccountBalanceIcon, badge: null },
    ],
  },
  {
    section: "Config",
    items: [
      { href: "/settings",  label: "Settings",      Icon: SettingsIcon,       badge: null },
    ],
  },
];

const NOTIFICATIONS = [
  { id: 1, title: "KYC Submissions",       body: "3 new workers pending review",       time: "2m",   unread: true,  dot: "bg-amber-400" },
  { id: 2, title: "Booking Escalation",   body: "BKG-009 raised by Deepa R.",          time: "15m",  unread: true,  dot: "bg-red-400" },
  { id: 3, title: "Payout Processed",     body: "Daily batch ₹2.4L settled",           time: "1h",   unread: false, dot: "bg-emerald-400" },
  { id: 4, title: "New 5★ Review",        body: "Priya Sharma rated Ramesh Kumar",     time: "2h",   unread: false, dot: "bg-yellow-400" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [collapsed, setCollapsed]       = useState(false);
  const [darkMode, setDarkMode]         = useState(false);
  const [showNotifs, setShowNotifs]     = useState(false);
  const [showSearch, setShowSearch]     = useState(false);
  const [showProfile, setShowProfile]   = useState(false);
  const [time, setTime]                 = useState("");
  const [searchQuery, setSearchQuery]   = useState("");
  const [adminEmail, setAdminEmail]     = useState("admin@homiesapp.in");
  const [authChecked, setAuthChecked]   = useState(false);
  const searchRef                       = useRef<HTMLInputElement>(null);

  // ── Auth Guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const token = sessionStorage.getItem("admin_token");
    const email = sessionStorage.getItem("admin_email");
    if (!token) {
      router.replace("/auth/admin");
    } else {
      if (email) setAdminEmail(email);
      setAuthChecked(true);
    }
  }, [router]);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-white/40 font-medium">Checking authorization...</p>
        </div>
      </div>
    );
  }


  // Clock
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Global ⌘K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowSearch(true);
        setTimeout(() => searchRef.current?.focus(), 50);
      }
      if (e.key === "Escape") { setShowSearch(false); setSearchQuery(""); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const unread = NOTIFICATIONS.filter((n) => n.unread).length;
  const currentPage = NAV.flatMap((s) => s.items).find((n) => pathname.startsWith(n.href));

  const QUICK_LINKS = NAV.flatMap((s) => s.items).filter((item) =>
    !searchQuery || item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={clsx("min-h-screen flex transition-colors duration-300", darkMode ? "bg-gray-950" : "bg-slate-50")}>

      {/* ══ Sidebar ════════════════════════════════════ */}
      <aside className={clsx(
        "fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 ease-in-out select-none",
        collapsed ? "w-[70px]" : "w-[240px]",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
        style={{
          background: darkMode
            ? "linear-gradient(180deg, #0a0f1c 0%, #0d1424 100%)"
            : "linear-gradient(180deg, #0F172A 0%, #111827 100%)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Logo */}
        <div className={clsx("flex items-center border-b border-white/8 transition-all", collapsed ? "px-3 py-[18px] justify-center" : "px-4 py-[18px] gap-3")}>
          <div className="w-8 h-8 rounded-[10px] flex-shrink-0 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", boxShadow: "0 0 16px rgba(99,102,241,0.5)" }}>
            <span className="text-white font-black text-sm">H</span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-white text-sm leading-none truncate">HomiesApp</p>
              <p className="text-[9px] text-white/35 font-semibold uppercase tracking-[0.18em] mt-0.5">Admin Console</p>
            </div>
          )}
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto text-white/40 hover:text-white p-0.5">
            <CloseIcon style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden space-y-0.5 px-2">
          {NAV.map((section) => (
            <div key={section.section} className="mb-2">
              {!collapsed && (
                <p className="px-3 pt-3 pb-1.5 text-[9px] font-bold text-white/20 uppercase tracking-[0.2em]">
                  {section.section}
                </p>
              )}
              {collapsed && <div className="my-2 h-px bg-white/6 mx-1" />}
              {section.items.map(({ href, label, Icon, badge }) => {
                const isActive = pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link key={href} href={href}
                    title={collapsed ? label : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={clsx(
                      "group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 relative mb-0.5",
                      isActive
                        ? "text-white"
                        : "text-white/45 hover:text-white/90 hover:bg-white/7"
                    )}
                    style={isActive ? {
                      background: "linear-gradient(135deg, rgba(99,102,241,0.22) 0%, rgba(139,92,246,0.12) 100%)",
                      boxShadow: "inset 0 0 0 1px rgba(99,102,241,0.28), 0 4px 12px rgba(99,102,241,0.08)"
                    } : {}}
                  >
                    {/* Active bar */}
                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-indigo-400" style={{ boxShadow: "0 0 6px rgba(129,140,248,0.7)" }} />}

                    <Icon style={{ fontSize: 17 }} className={clsx("flex-shrink-0 transition-colors", isActive ? "text-indigo-300" : "text-white/35 group-hover:text-white/70")} />

                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{label}</span>
                        {badge && (
                          <span className={clsx("text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none", isActive ? "bg-indigo-500/40 text-indigo-200" : "bg-white/10 text-white/50")}>
                            {badge}
                          </span>
                        )}
                      </>
                    )}

                    {/* Tooltip for collapsed */}
                    {collapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-2xl border border-white/10 z-50">
                        {label}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-900" />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center mx-2 mb-2 py-2 rounded-xl text-white/25 hover:text-white/70 hover:bg-white/6 transition-all text-[11px] gap-1.5 border border-white/6"
        >
          {collapsed
            ? <ChevronRightIcon style={{ fontSize: 16 }} />
            : <><ChevronRightIcon style={{ fontSize: 16, transform: "rotate(180deg)" }} /><span className="font-semibold">Collapse</span></>
          }
        </button>

        {/* User footer */}
        <div className={clsx("border-t border-white/8 p-2", collapsed && "flex justify-center")}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className={clsx("w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/7 transition-colors group", collapsed && "justify-center")}
          >
            <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-black"
              style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}>A</div>
            {!collapsed && (
              <>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-xs font-bold text-white truncate">Admin User</p>
                  <p className="text-[9px] text-white/30 truncate">admin@homiesapp.in</p>
                </div>
                <LogoutIcon className="text-white/20 group-hover:text-white/60 transition-colors" style={{ fontSize: 14 }} />
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ══ Main ════════════════════════════════════════ */}
      <div className={clsx("flex-1 flex flex-col min-h-screen transition-all duration-300", collapsed ? "lg:ml-[70px]" : "lg:ml-[240px]")}>

        {/* Topbar */}
        <header className={clsx(
          "sticky top-0 z-20 flex items-center gap-3 px-5 py-3 border-b backdrop-blur-xl",
          darkMode ? "bg-gray-950/90 border-white/8" : "bg-white/90 border-gray-200/80"
        )} style={{ boxShadow: darkMode ? "0 1px 0 rgba(255,255,255,0.04)" : "0 1px 0 rgba(0,0,0,0.05)" }}>

          <button className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-500 transition-colors" onClick={() => setSidebarOpen(true)}>
            <MenuIcon style={{ fontSize: 20 }} />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={clsx("text-xs font-medium hidden sm:block", darkMode ? "text-white/30" : "text-gray-400")}>Admin</span>
            {currentPage && (
              <>
                <ChevronRightIcon className={darkMode ? "text-white/20" : "text-gray-300"} style={{ fontSize: 14 }} />
                <span className={clsx("text-sm font-bold truncate", darkMode ? "text-white" : "text-gray-900")}>{currentPage.label}</span>
              </>
            )}
          </div>

          {/* ⌘K search trigger */}
          <button
            onClick={() => { setShowSearch(true); setTimeout(() => searchRef.current?.focus(), 50); }}
            className={clsx(
              "hidden sm:flex items-center gap-2 ml-4 px-3 py-1.5 rounded-xl border text-xs transition-all",
              darkMode ? "bg-white/5 border-white/10 text-white/40 hover:border-white/20" : "bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300"
            )}
          >
            <SearchIcon style={{ fontSize: 14 }} />
            <span className="font-medium">Search</span>
            <kbd className={clsx("ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold border leading-none", darkMode ? "bg-white/10 border-white/15 text-white/40" : "bg-gray-100 border-gray-300 text-gray-400")}>
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-1.5">
            {/* Clock */}
            <div className={clsx("hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold", darkMode ? "bg-white/5 border-white/8 text-white/40" : "bg-gray-50 border-gray-200 text-gray-500")}>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {time}
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={clsx("p-2 rounded-xl transition-colors", darkMode ? "hover:bg-white/8 text-yellow-400" : "hover:bg-gray-100 text-gray-500")}
            >
              {darkMode ? <LightModeIcon style={{ fontSize: 18 }} /> : <DarkModeIcon style={{ fontSize: 18 }} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setShowNotifs(!showNotifs); setShowProfile(false); }}
                className={clsx("p-2 rounded-xl relative transition-colors", showNotifs ? "bg-indigo-50 text-indigo-600" : darkMode ? "hover:bg-white/8 text-white/50" : "hover:bg-gray-100 text-gray-500")}
              >
                <NotificationsIcon style={{ fontSize: 18 }} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[8px] font-black text-white">
                    {unread}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-2xl border z-50 overflow-hidden animate-fade-in"
                  style={{ background: darkMode ? "#111827" : "#fff", borderColor: darkMode ? "rgba(255,255,255,0.1)" : "#E5E7EB" }}>
                  <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: darkMode ? "rgba(255,255,255,0.08)" : "#F3F4F6" }}>
                    <p className={clsx("text-sm font-bold", darkMode ? "text-white" : "text-gray-900")}>Notifications</p>
                    <span className="text-[9px] font-black bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">{unread} new</span>
                  </div>
                  {NOTIFICATIONS.map((n) => (
                    <div key={n.id} className={clsx("px-4 py-3 border-b last:border-0 cursor-pointer transition-colors", n.unread ? darkMode ? "bg-white/4" : "bg-indigo-50/60" : "")}
                      style={{ borderColor: darkMode ? "rgba(255,255,255,0.04)" : "#F9FAFB" }}>
                      <div className="flex gap-2.5 items-start">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.dot} ${n.unread ? "" : "opacity-30"}`} />
                        <div className="flex-1 min-w-0">
                          <p className={clsx("text-xs font-bold", darkMode ? "text-white/80" : "text-gray-800")}>{n.title}</p>
                          <p className={clsx("text-[10px] mt-0.5", darkMode ? "text-white/40" : "text-gray-500")}>{n.body}</p>
                          <p className={clsx("text-[9px] mt-1 font-medium", darkMode ? "text-white/25" : "text-gray-400")}>{n.time} ago</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className={clsx("text-center py-2.5 border-t", darkMode ? "bg-white/3 border-white/6" : "bg-gray-50 border-gray-100")}>
                    <button className="text-xs font-semibold text-indigo-500 hover:underline">Mark all as read</button>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div className="relative">
              <button
                onClick={() => { setShowProfile(!showProfile); setShowNotifs(false); }}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 transition-colors"
              >
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black"
                  style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}>A</div>
                <span className={clsx("text-xs font-bold hidden sm:block", darkMode ? "text-white/80" : "text-gray-700")}>Admin</span>
              </button>

              {showProfile && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl shadow-2xl border z-50 overflow-hidden animate-fade-in"
                  style={{ background: darkMode ? "#111827" : "#fff", borderColor: darkMode ? "rgba(255,255,255,0.1)" : "#E5E7EB" }}>
                  <div className="px-4 py-3 border-b" style={{ borderColor: darkMode ? "rgba(255,255,255,0.06)" : "#F3F4F6" }}>
                    <p className={clsx("text-xs font-bold", darkMode ? "text-white" : "text-gray-900")}>Admin User</p>
                    <p className={clsx("text-[10px]", darkMode ? "text-white/40" : "text-gray-400")}>admin@homiesapp.in</p>
                  </div>
                  <Link href="/settings" onClick={() => setShowProfile(false)}
                    className={clsx("flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold transition-colors", darkMode ? "text-white/60 hover:bg-white/6" : "text-gray-600 hover:bg-gray-50")}>
                    <SettingsIcon style={{ fontSize: 14 }} /> Settings
                  </Link>
                  <button className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors border-t" style={{ borderColor: darkMode ? "rgba(255,255,255,0.06)" : "#F3F4F6" }}>
                    <LogoutIcon style={{ fontSize: 14 }} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Click-away overlay */}
        {(showNotifs || showProfile) && (
          <div className="fixed inset-0 z-10" onClick={() => { setShowNotifs(false); setShowProfile(false); }} />
        )}

        {/* Page */}
        <main className={clsx("flex-1 p-5 md:p-7", darkMode ? "text-white" : "")}>
          {children}
        </main>
      </div>

      {/* ══ ⌘K Search Modal ════════════════════════════ */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => { setShowSearch(false); setSearchQuery(""); }} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-fade-in">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
              <SearchIcon className="text-gray-400" style={{ fontSize: 18 }} />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search pages, actions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-sm text-gray-900 placeholder-gray-400 outline-none bg-transparent font-medium"
              />
              <kbd className="text-[9px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-300">ESC</kbd>
            </div>
            <div className="py-2 max-h-64 overflow-y-auto">
              {QUICK_LINKS.length === 0 ? (
                <p className="text-center text-xs text-gray-400 py-6">No results found</p>
              ) : (
                <>
                  <p className="px-4 py-1.5 text-[9px] font-bold text-gray-400 uppercase tracking-wider">Pages</p>
                  {QUICK_LINKS.map(({ href, label, Icon }) => (
                    <Link key={href} href={href}
                      onClick={() => { setShowSearch(false); setSearchQuery(""); }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50 transition-colors group">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
                        <Icon style={{ fontSize: 15 }} className="text-gray-500 group-hover:text-indigo-600" />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-700">{label}</span>
                      <ChevronRightIcon className="ml-auto text-gray-300 group-hover:text-indigo-400" style={{ fontSize: 14 }} />
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
