"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  Wallet,
  Settings,
  Sliders,
  CreditCard,
  LogOut,
  ChevronRight,
  GraduationCap,
  FileText,
  ClipboardList,
  Layers,
  ShoppingBag,
  Building2,
  BookMarked,
  Award,
  BarChart3,
  School,
  Menu,
  X,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";

/* ============================================================
   ROLES
============================================================ */

const ROLES = {
  SUPER_ADMIN: "super_admin",
  INSTITUTE_ADMIN: "institute_admin",
  INSTRUCTOR: "instructor",
  STUDENT: "student",
  GUEST: "guest",
};

const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN];

/* ============================================================
   NAVIGATION
   active: false hides the item/section without deleting it.
============================================================ */

const sidebarSections = [
  // ----------------------------------------------------------
  // COMMON
  // ----------------------------------------------------------

  {
    label: "Overview",
    active: true,
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        active: true,
        access: Object.values(ROLES),
      },
      {
        label: "All Courses",
        href: "/dashboard/admin/courses",
        icon: BookOpen,
        active: false,
        access: Object.values(ROLES),
      },
    ],
  },

  // ----------------------------------------------------------
  // STUDENT
  // ----------------------------------------------------------

  {
    label: "My Learning",
    active: false,
    items: [
      {
        label: "Study Materials",
        href: "/dashboard/admin/courses",
        icon: BookMarked,
        active: false,
        access: [ROLES.STUDENT],
      },
      {
        label: "Practice & Assessments",
        href: "/dashboard/assessments/mcq",
        icon: ClipboardList,
        active: false,
        access: [ROLES.STUDENT],
      },
      {
        label: "My Submissions",
        href: "/dashboard/assessments/submissions",
        icon: FileText,
        active: false,
        access: [ROLES.STUDENT],
      },
      {
        label: "My Results",
        href: "/dashboard/assessments/submissions",
        icon: BarChart3,
        active: false,
        access: [ROLES.STUDENT],
      },
      {
        label: "My Certificates",
        href: "/dashboard/assessments/submissions",
        icon: Award,
        active: false,
        access: [ROLES.STUDENT],
      },
    ],
  },

  // ----------------------------------------------------------
  // TEACHER
  // ----------------------------------------------------------

  {
    label: "Teaching",
    active: true,
    items: [
      {
        label: "My Students",
        href: "/dashboard/clients/manageclients",
        icon: Users,
        active: false,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
      {
        label: "Class Manager",
        href: "/dashboard/1.teaching/classmanager",
        icon: Layers,
        active: true,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
      {
        label: "Learning Resources",
        href: "/dashboard/assetviewer",
        icon: FileText,
        active: true,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
      {
        label: "MCQ Question Bank",
        href: "/dashboard/assessments/mcq",
        icon: ClipboardList,
        active: false,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
      {
        label: "Short Questions",
        href: "/dashboard/assessments/short",
        icon: ClipboardList,
        active: false,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
      {
        label: "Submissions & Evaluation",
        href: "/dashboard/assessments/submissions",
        icon: FileText,
        active: false,
        access: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN, ROLES.INSTRUCTOR],
      },
    ],
  },

  // ----------------------------------------------------------
  // INSTITUTE MANAGEMENT
  // ----------------------------------------------------------

  {
    label: "Student Management",
    active: true,
    items: [
      {
        label: "Pre-Enroll Students",
        href: "/dashboard/2.institutemanagement/preenroll/",
        icon: Users,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Admissions & Batches",
        href: "/dashboard/2.institutemanagement/admissions/",
        icon: Users,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Student Profiles",
        href: "/dashboard/2.institutemanagement/studentprofiles/",
        icon: Users,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Alumni / Left Students",
        href: "/dashboard/clients/left",
        icon: GraduationCap,
        active: false,
        access: ADMIN_ROLES,
      },
      {
        label: "Packages & Store",
        href: "/dashboard/checkoutpage",
        icon: ShoppingBag,
        active: false,
        access: ADMIN_ROLES,
      },
    ],
  },

  // ----------------------------------------------------------
  // EXAMINATIONS & CERTIFICATES
  // ----------------------------------------------------------

  {
    label: "Examinations",
    active: false,
    items: [
      {
        label: "Examination Management",
        href: "/dashboard/assessments/mcq",
        icon: ClipboardList,
        active: false,
        access: ADMIN_ROLES,
      },
      {
        label: "Results & Reports",
        href: "/dashboard/assessments/submissions",
        icon: BarChart3,
        active: false,
        access: ADMIN_ROLES,
      },
      {
        label: "Certificates",
        href: "/dashboard/assessments/submissions",
        icon: Award,
        active: false,
        access: ADMIN_ROLES,
      },
    ],
  },

  // ----------------------------------------------------------
  // FINANCE
  // ----------------------------------------------------------

  {
    label: "Finance & Billing",
    active: true,
    items: [
      {
        label: "My Purchases",
        href: "/dashboard/purchases",
        icon: ShoppingBag,
        active: false,
        access: Object.values(ROLES),
      },
      {
        label: "Institute Dashboard",
        href: "/dashboard/3.billingandrevenue/institutebilling",
        icon: Wallet,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Revenue Collection",
        href: "/dashboard/3.billingandrevenue/revenuecollection",
        icon: Wallet,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Financial Reports",
        href: "/dashboard/3.billingandrevenue/revenueprofit-loss",
        icon: BarChart3,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Payment Gateways",
        href: "/dashboard/payments",
        icon: CreditCard,
        active: false,
        access: [ROLES.SUPER_ADMIN],
      },
    ],
  },

  // ----------------------------------------------------------
  // ADMINISTRATION
  // ----------------------------------------------------------

  {
    label: "Administration",
    active: true,
    items: [
      {
        label: "Institute Profile",
        href: "/dashboard/4.administration/instituteProfile",
        icon: Building2,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Staff Management",
        href: "/dashboard/4.administration/staffmanagement",
        icon: Settings,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Audit Logs",
        href: "/dashboard/settings/audit-logs",
        icon: Sliders,
        active: false,
        access: ADMIN_ROLES,
      },
    ],
  },

  // ----------------------------------------------------------
  // PLATFORM OWNER ONLY
  // ----------------------------------------------------------

  {
    label: "Platform Management",
    active: true,
    items: [
      {
        label: "Institute Directory",
        href: "/dashboard/institutes",
        icon: School,
        active: true,
        access: [ROLES.SUPER_ADMIN],
      },
      {
        label: "Platform Settings",
        href: "/dashboard/settings",
        icon: Settings,
        active: true,
        access: [ROLES.SUPER_ADMIN],
      },
    ],
  },
];

/* ============================================================
   ROLE LABELS
============================================================ */

const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: "Platform Owner",
  [ROLES.INSTITUTE_ADMIN]: "Institute Admin",
  [ROLES.INSTRUCTOR]: "Teacher",
  [ROLES.STUDENT]: "Student",
  [ROLES.GUEST]: "Guest",
};

/* ============================================================
   ACTIVE LINK HELPER
============================================================ */

const isLinkActive = (pathname, href) => {
  const clean = href.replace(/\/+$/, "") || "/";

  // Dashboard home should only match exactly.
  if (clean === "/dashboard") return pathname === clean;

  return pathname === clean || pathname.startsWith(`${clean}/`);
};

/* ============================================================
   SIDEBAR
============================================================ */

const Sidebar = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Temporary default. Replace before production.
  // NOTE: users without a role currently see EVERYTHING.
  const userRole = user?.activeRole || user?.role || ROLES.SUPER_ADMIN;

  const isSuperAdmin = userRole === ROLES.SUPER_ADMIN;

  // Close the mobile drawer after navigating.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close the mobile drawer with the Escape key.
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Apply section status, item status and role permissions.
  const visibleSections = sidebarSections
    .filter((section) => section.active !== false)
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.active !== false &&
          (isSuperAdmin || item.access.includes(userRole)),
      ),
    }))
    .filter((section) => section.items.length > 0);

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

  // ----------------------------------------------------------
  // SHARED CONTENT (used by desktop and mobile)
  // ----------------------------------------------------------

  const content = (
    <>
      {/* BRANDING */}

      <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200/70 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white shadow-sm">
            <GraduationCap size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-zinc-900">
              TVET LMS
            </p>
            <p className="truncate text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              Learning Management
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
        className="min-h-0 flex-1 overflow-y-auto px-3 py-4 [scrollbar-color:transparent_transparent] hover:[scrollbar-color:#d4d4d8_transparent]"
      >
        {visibleSections.map((section) => (
          <div key={section.label} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
              {section.label}
            </p>

            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isLinkActive(pathname, item.href);

                return (
                  <li key={`${section.label}-${item.label}`}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-zinc-100 text-zinc-950"
                          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                      }`}
                    >
                      {/* Active indicator */}
                      <span
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-zinc-900 transition-opacity ${
                          active ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      <Icon
                        size={17}
                        strokeWidth={active ? 2.2 : 1.8}
                        className={
                          active
                            ? "text-zinc-900"
                            : "text-zinc-400 group-hover:text-zinc-700"
                        }
                      />

                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* USER PROFILE */}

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
              {ROLE_LABELS[userRole] || "User"}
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
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </div>
    </>
  );

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <>
      {/* DESKTOP: pinned to the viewport, does not scroll with the page */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col self-start border-r border-zinc-200/70 bg-white lg:flex">
        {content}
      </aside>

      {/* MOBILE: menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="fixed left-3 top-3 z-40 rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 shadow-sm lg:hidden"
      >
        <Menu size={18} />
      </button>

      {/* MOBILE: backdrop */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* MOBILE: drawer */}
      <aside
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
