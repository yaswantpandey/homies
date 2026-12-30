"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import DashboardIcon from "@mui/icons-material/Dashboard";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import CategoryIcon from "@mui/icons-material/Category";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import PeopleIcon from "@mui/icons-material/People";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SettingsIcon from "@mui/icons-material/Settings";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { adminRequest, adminSupabase, logout } from "@/lib/admin-client";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import HomeIcon from "@mui/icons-material/Home";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import { useTheme } from "@/components/theme/ThemeProvider";

const NAV = [
  {
    section: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
      { href: "/bookings", label: "Bookings", Icon: BookOnlineIcon },
    ],
  },
  {
    section: "Catalog & Pricing",
    items: [
      { href: "/catalog", label: "Products & Services", Icon: Inventory2Icon },
      { href: "/categories", label: "Categories", Icon: CategoryIcon },
      { href: "/pricing", label: "Pricing & Offers", Icon: LocalOfferIcon },
    ],
  },
  {
    section: "People",
    items: [
      { href: "/users", label: "Customers & Users", Icon: PeopleIcon },
      { href: "/workers", label: "Workers & KYC", Icon: VerifiedUserIcon },
    ],
  },
  {
    section: "Operations",
    items: [
      { href: "/finance", label: "Finance", Icon: AccountBalanceIcon },
      { href: "/settings", label: "Settings", Icon: SettingsIcon },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, cycleTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [time, setTime] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // ── Auth Guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let generation = 0;

    const verifyAdminSession = async (email?: string | null, hasSession = false) => {
      const current = ++generation;
      if (!hasSession) {
        setAuthChecked(false);
        setAuthError("");
        router.replace("/auth/admin");
        return;
      }
      try {
        await adminRequest("session");
        if (current !== generation) return;
        setAdminEmail(email || "Administrator");
        setAuthError("");
        setAuthChecked(true);
      } catch (error) {
        if (current !== generation) return;
        setAuthChecked(false);
        setAuthError(
          error instanceof Error ? error.message : "Session verification failed."
        );
      }
    };

    adminSupabase.auth
      .getSession()
      .then(({ data }) =>
        verifyAdminSession(data.session?.user?.email, Boolean(data.session?.access_token))
      )
      .catch(() => verifyAdminSession(null, false));

    const { data: listener } = adminSupabase.auth.onAuthStateChange((_event, session) => {
      void verifyAdminSession(session?.user?.email, Boolean(session?.access_token));
    });

    return () => {
      generation++;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  // Clock
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowSearch(true);
        setTimeout(() => searchRef.current?.focus(), 50);
      }
      if (e.key === "Escape") {
        setShowSearch(false);
        setSearchQuery("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-ink px-4">
        <div className="w-full max-w-md bg-surface border border-line rounded-2xl p-6 shadow-card text-center space-y-4">
          <div className="inline-flex items-center justify-center">
            <HomiesLogo size="sm" darkText={!darkMode} subtitle="Admin Console" />
          </div>

          {authError ? (
            <>
              <div className="flex items-center justify-center gap-2 text-accent-red text-sm font-bold">
                <ErrorOutlineIcon sx={{ fontSize: 20 }} />
                <span>Authorization Check Failed</span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">{authError}</p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    router.replace("/auth/admin");
                  }}
                  className="px-4 py-2 rounded-xl bg-elevated border border-line text-ink text-xs font-bold hover:border-primary/40 transition-colors cursor-pointer"
                >
                  Admin Sign In
                </button>
                <Link
                  href="/"
                  className="px-4 py-2 rounded-xl text-ink-secondary hover:text-ink text-xs font-semibold"
                >
                  Store
                </Link>
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-ink-secondary">
              Verifying administrator session…
            </p>
          )}
        </div>
      </div>
    );
  }

  const currentPage = NAV.flatMap((s) => s.items).find((n) =>
    pathname.startsWith(n.href)
  );

  const QUICK_LINKS = NAV.flatMap((s) => s.items).filter(
    (item) =>
      !searchQuery ||
      item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-canvas text-ink transition-colors duration-300">
      {/* ══ Sidebar ════════════════════════════════════ */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 ease-in-out select-none",
          collapsed ? "w-[70px]" : "w-[240px]",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{
          background: darkMode
            ? "linear-gradient(180deg, #0D161B 0%, #101A20 100%)"
            : "linear-gradient(180deg, #101A20 0%, #13222A 100%)",
          borderRight: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* Logo */}
        <div
          className={clsx(
            "flex items-center border-b border-white/10 transition-all",
            collapsed ? "px-3 py-[18px] justify-center" : "px-4 py-[18px] gap-3"
          )}
        >
          <HomiesLogo size="sm" badgeOnly={collapsed} subtitle="Admin Console" />
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden ml-auto text-white/50 hover:text-white p-0.5"
          >
            <CloseIcon style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden space-y-0.5 px-2">
          {NAV.map((section) => (
            <div key={section.section} className="mb-2">
              {!collapsed && (
                <p className="px-3 pt-3 pb-1.5 text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                  {section.section}
                </p>
              )}
              {collapsed && <div className="my-2 h-px bg-white/10 mx-1" />}
              {section.items.map(({ href, label, Icon }) => {
                const isActive =
                  pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={clsx(
                      "group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 relative mb-0.5",
                      isActive
                        ? "text-white"
                        : "text-white/55 hover:text-white hover:bg-white/10"
                    )}
                    style={
                      isActive
                        ? {
                            background:
                              "linear-gradient(135deg, rgba(15,118,110,0.42) 0%, rgba(45,212,191,0.18) 100%)",
                            boxShadow:
                              "inset 0 0 0 1px rgba(45,212,191,0.35), 0 4px 12px rgba(15,118,110,0.15)",
                          }
                        : {}
                    }
                  >
                    {isActive && (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-[#2DD4BF]"
                        style={{ boxShadow: "0 0 6px rgba(45,212,191,0.7)" }}
                      />
                    )}

                    <Icon
                      style={{ fontSize: 17 }}
                      className={clsx(
                        "flex-shrink-0 transition-colors",
                        isActive
                          ? "text-[#2DD4BF]"
                          : "text-white/45 group-hover:text-white/80"
                      )}
                    />

                    {!collapsed && <span className="flex-1 truncate">{label}</span>}

                    {collapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#19262E] text-white text-xs rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-2xl border border-white/10 z-50">
                        {label}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Back to storefront & collapse toggle */}
        <Link
          href="/"
          title={collapsed ? "Storefront" : undefined}
          className={clsx(
            "flex items-center mx-2 mb-1.5 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-all text-[12px] font-semibold gap-2 border border-white/10",
            collapsed ? "justify-center px-2" : "px-3"
          )}
        >
          <HomeIcon style={{ fontSize: 16 }} />
          {!collapsed && <span>Storefront</span>}
        </Link>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center mx-2 mb-2 py-2 rounded-xl text-white/40 hover:text-white/85 hover:bg-white/10 transition-all text-[11px] gap-1.5 border border-white/10"
        >
          {collapsed ? (
            <ChevronRightIcon style={{ fontSize: 16 }} />
          ) : (
            <>
              <ChevronRightIcon
                style={{ fontSize: 16, transform: "rotate(180deg)" }}
              />
              <span className="font-semibold">Collapse</span>
            </>
          )}
        </button>

        {/* User footer */}
        <div
          className={clsx(
            "border-t border-white/10 p-2",
            collapsed ? "flex flex-col items-center gap-1" : "flex items-center gap-1.5"
          )}
        >
          <Link
            href="/settings"
            onClick={() => setSidebarOpen(false)}
            className={clsx(
              "flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/10 transition-colors",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? `${adminEmail} — Settings` : undefined}
          >
            <div
              className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-black"
              style={{
                background: "linear-gradient(135deg, #0F766E, #115E59)",
              }}
            >
              A
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-bold text-white truncate">Admin User</p>
                <p className="text-[10px] text-white/45 truncate">{adminEmail}</p>
              </div>
            )}
          </Link>
          <button
            type="button"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => void logout()}
            className="p-2 rounded-xl text-white/45 hover:text-red-300 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <LogoutIcon style={{ fontSize: 16 }} />
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ══ Main ════════════════════════════════════════ */}
      <div
        className={clsx(
          "min-w-0 flex-1 flex flex-col min-h-screen transition-all duration-300",
          collapsed ? "lg:ml-[70px]" : "lg:ml-[240px]"
        )}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 sm:px-5 py-3 border-b border-line bg-surface/95 backdrop-blur-xl shadow-navbar">
          <button
            type="button"
            aria-label="Open menu"
            className="lg:hidden p-2 rounded-xl hover:bg-elevated text-ink-secondary transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon style={{ fontSize: 20 }} />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs font-medium text-ink-secondary hidden sm:block">
              Admin
            </span>
            {currentPage && (
              <>
                <ChevronRightIcon
                  className="text-ink-muted hidden sm:block"
                  style={{ fontSize: 14 }}
                />
                <span className="font-display text-sm font-bold text-ink truncate">
                  {currentPage.label}
                </span>
              </>
            )}
          </div>

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => {
              setShowSearch(true);
              setTimeout(() => searchRef.current?.focus(), 50);
            }}
            className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1.5 rounded-xl border border-line bg-elevated text-xs text-ink-secondary hover:border-primary/40 transition-all"
          >
            <SearchIcon style={{ fontSize: 14 }} />
            <span className="font-medium">Search</span>
            <kbd className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold border border-line bg-surface text-ink-muted leading-none">
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-2">
            {/* Clock */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-elevated text-xs font-mono font-semibold text-ink-secondary">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              {time}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={cycleTheme}
              className="w-9 h-9 rounded-xl border border-line bg-elevated hover:border-primary/40 flex items-center justify-center text-ink-secondary hover:text-primary transition-colors"
            >
              {darkMode ? (
                <LightModeIcon
                  style={{ fontSize: 18 }}
                  className="text-[#F4B544]"
                />
              ) : (
                <DarkModeIcon style={{ fontSize: 18 }} />
              )}
            </button>

            {/* Admin Avatar */}
            <div className="relative">
              <button
                type="button"
                aria-label="Account menu"
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-elevated transition-colors"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black"
                  style={{
                    background: "linear-gradient(135deg, #0F766E, #115E59)",
                  }}
                >
                  A
                </div>
                <span className="text-xs font-bold text-ink hidden sm:block">
                  Admin
                </span>
              </button>

              {showProfile && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl border border-line bg-surface z-50 overflow-hidden animate-fade-in">
                  <div className="px-4 py-3 border-b border-line">
                    <p className="text-xs font-bold text-ink">Admin User</p>
                    <p className="text-[11px] text-ink-secondary truncate">
                      {adminEmail}
                    </p>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-elevated transition-colors"
                  >
                    <SettingsIcon style={{ fontSize: 14 }} /> Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-accent-red hover:bg-accent-red-light transition-colors border-t border-line"
                  >
                    <LogoutIcon style={{ fontSize: 14 }} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {showProfile && (
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowProfile(false)}
          />
        )}

        <main className="min-w-0 flex-1 p-4 md:p-7">{children}</main>
      </div>

      {/* ══ Cmd+K Search Modal ════════════════════════ */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => {
              setShowSearch(false);
              setSearchQuery("");
            }}
          />
          <div className="relative w-full max-w-md bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden animate-fade-in">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
              <SearchIcon className="text-ink-secondary" style={{ fontSize: 18 }} />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search pages, actions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && QUICK_LINKS.length > 0) {
                    e.preventDefault();
                    const dest = QUICK_LINKS[0].href;
                    setShowSearch(false);
                    setSearchQuery("");
                    router.push(dest);
                  }
                }}
                className="flex-1 text-sm text-ink placeholder:text-ink-muted outline-none bg-transparent font-medium"
              />
              <kbd className="text-[9px] font-bold text-ink-muted bg-elevated px-1.5 py-0.5 rounded border border-line">
                ESC
              </kbd>
            </div>
            <div className="py-2 max-h-64 overflow-y-auto">
              {QUICK_LINKS.length === 0 ? (
                <p className="text-center text-xs text-ink-secondary py-6">
                  No results found
                </p>
              ) : (
                <>
                  <p className="px-4 py-1.5 text-[9px] font-bold text-ink-muted uppercase tracking-wider">
                    Pages
                  </p>
                  {QUICK_LINKS.map(({ href, label, Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => {
                        setShowSearch(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-primary-tint/50 transition-colors group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-elevated group-hover:bg-primary-tint flex items-center justify-center transition-colors">
                        <Icon
                          style={{ fontSize: 15 }}
                          className="text-ink-secondary group-hover:text-primary"
                        />
                      </div>
                      <span className="text-sm font-semibold text-ink group-hover:text-primary">
                        {label}
                      </span>
                      <ChevronRightIcon
                        className="ml-auto text-ink-muted group-hover:text-primary"
                        style={{ fontSize: 14 }}
                      />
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
