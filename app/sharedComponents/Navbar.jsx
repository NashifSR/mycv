"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Home as HomeIcon,
  BookOpen,
  LayoutDashboard,
  Sparkles,
  ChevronDown,
  LogOut,
  User,
  FileText,
  LogIn,
  Menu,
  X,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";

const navItems = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "CV Directory", href: "/directory", icon: BookOpen },
  { label: "Plans", href: "/packages", icon: Sparkles },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Close menus on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsMobileNavOpen(false);
  }, [pathname]);

  // Handle logout with useCallback to avoid re-creating the function
  const handleLogout = useCallback(async () => {
    try {
      await logout();
      setIsMenuOpen(false);
      setIsMobileNavOpen(false);
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }, [logout, router]);

  // Toggle menu with useCallback
  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const toggleMobileNav = useCallback(() => {
    setIsMobileNavOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const closeMobileNav = useCallback(() => {
    setIsMobileNavOpen(false);
  }, []);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";

  // Helper to check if a nav item is active
  const isNavActive = useCallback(
    (href) => {
      return href === "/" ? pathname === "/" : pathname.startsWith(href);
    },
    [pathname]
  );

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-brand-border bg-brand-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMobileNav}
              aria-label="Toggle navigation"
              className="rounded-lg p-2 text-brand-muted transition hover:bg-brand-bg hover:text-brand-dark md:hidden"
            >
              {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-dark text-white shadow-sm">
                <FileText size={18} />
              </div>
              <span className="text-lg font-bold tracking-tight text-brand-dark">
                CheckMyCV
              </span>
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map(({ label, href, icon: Icon }) => {
              const isActive = isNavActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-primary/10 text-brand-primary font-semibold"
                      : "text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right: My Portfolios & Auth */}
          <div className="flex items-center gap-3">
            {/* Quick access to My Portfolios (visible when logged in) */}
            {user && (
              <Link
                href="/dashboard/myportfolios"
                className="relative hidden items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3.5 py-2 text-sm font-medium text-brand-dark shadow-sm transition hover:border-brand-muted/40 hover:bg-brand-card sm:flex"
              >
                <FileText size={16} className="text-brand-muted" />
                <span className="hidden sm:inline">My Portfolios</span>
              </Link>
            )}

            {/* Auth Dropdown or Sign In */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleMenu}
                  className="flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 transition hover:border-brand-border hover:bg-brand-bg"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary/15 text-xs font-bold uppercase text-brand-primary sm:hidden">
                    {displayName.charAt(0)}
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="max-w-32 truncate text-sm font-semibold text-brand-dark">
                      {displayName}
                    </p>
                    <p className="max-w-32 truncate text-xs text-brand-muted">
                      {user.email}
                    </p>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`hidden text-brand-muted transition sm:block ${
                      isMenuOpen ? "rotate-180 text-brand-primary" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {isMenuOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={closeMenu}
                    />
                    <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-xl">
                      <div className="border-b border-brand-border bg-brand-bg/50 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-brand-dark">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          {user.email}
                        </p>
                      </div>

                      <div className="p-1.5">
                        <Link
                          href="/dashboard"
                          onClick={closeMenu}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-dark transition hover:bg-brand-bg hover:text-brand-primary"
                        >
                          <LayoutDashboard size={16} />
                          Dashboard
                        </Link>
                        <Link
                          href="/dashboard/myportfolios"
                          onClick={closeMenu}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-dark transition hover:bg-brand-bg hover:text-brand-primary"
                        >
                          <FileText size={16} />
                          My Portfolios
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          onClick={closeMenu}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-dark transition hover:bg-brand-bg hover:text-brand-primary"
                        >
                          <User size={16} />
                          Profile & Settings
                        </Link>
                      </div>

                      <div className="border-t border-brand-border p-1.5">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-accent transition hover:bg-brand-accent/10"
                        >
                          <LogOut size={16} />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl bg-brand-dark px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-brand-primary"
              >
                <LogIn size={16} />
                Sign in
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {isMobileNavOpen && (
          <div className="border-t border-brand-border bg-brand-card px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map(({ label, href, icon: Icon }) => {
                const isActive = isNavActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeMobileNav}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-primary/10 text-brand-primary font-semibold"
                        : "text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}