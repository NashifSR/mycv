"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  UserRound,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";

/* ============================================================
   NAVIGATION
============================================================ */

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Portfolios",
    href: "/dashboard/myportfolios",
    icon: FileText,
  },
  {
    label: "Create Portfolio",
    href: "/dashboard/createportfolio",
    icon: PlusCircle,
  },
  {
    label: "My Account",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

/* ============================================================
   ACTIVE LINK
============================================================ */

const isLinkActive = (pathname, href) => {
  const clean = href.replace(/\/+$/, "") || "/";
  if (clean === "/dashboard") {
    return pathname === clean;
  }
  return pathname === clean || pathname.startsWith(`${clean}/`);
};

/* ============================================================
   SIDEBAR
============================================================ */

const Sidebar = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer after navigation.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close drawer with Escape.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    try {
      if (logout) await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Guest";

  const initial = displayName.charAt(0).toUpperCase();

  /* ============================================================
     SHARED CONTENT
  ============================================================ */

  const content = (
    <>
      {/* BRAND */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200/70 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white shadow-sm">
            <FileText size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-zinc-900">
              CheckMyCV
            </p>
            <p className="truncate text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              Your CV, Online
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav
        aria-label="Main navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-5"
      >
        <ul className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(pathname, item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                  }`}
                >
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.2 : 1.8}
                    className={
                      active
                        ? "text-zinc-900"
                        : "text-zinc-400 group-hover:text-zinc-700"
                    }
                  />

                  <span className="flex-1">{item.label}</span>

                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* USER ACCOUNT */}
      <div className="shrink-0 border-t border-zinc-200/70 p-3">
        <Link
          href="/dashboard/profile"
          className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-50"
        >
          {user?.photoURL ? (
            <Image
              src={user.photoURL}
              alt={displayName}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-zinc-200"
              unoptimized
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-zinc-500">
              {user?.email || "Guest account"}
            </p>
          </div>

          <ChevronRight
            size={15}
            className="shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500"
          />
        </Link>

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={17} />
            Sign out
          </button>
        )}
      </div>
    </>
  );

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col self-start border-r border-zinc-200/70 bg-white lg:flex">
        {content}
      </aside>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        aria-expanded={mobileOpen}
        className="fixed left-3 top-3 z-40 rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 shadow-sm lg:hidden"
      >
        <Menu size={18} />
      </button>

      {/* MOBILE BACKDROP */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* MOBILE DRAWER */}
      <aside
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {content}
      </aside>
    </>
  );
};

export default Sidebar;