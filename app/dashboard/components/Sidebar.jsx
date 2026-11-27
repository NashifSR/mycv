
"use client";

import Link from "next/link";
import Image from "next/image";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  Wallet,
  Settings,
  Sliders,
  CreditCard,
  LogOut,
  User,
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

const ADMIN_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.INSTITUTE_ADMIN,
];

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
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
      },
      {
        label: "Class Manager",
        href: "/dashboard/1.teaching/classmanager",
        icon: Layers,
        active: true,
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
      },
      {
        label: "Learning Resources",
        href: "/dashboard/assetviewer",
        icon: FileText,
        active: true,
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
      },
      {
        label: "MCQ Question Bank",
        href: "/dashboard/assessments/mcq",
        icon: ClipboardList,
        active: false,
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
      },
      {
        label: "Short Questions",
        href: "/dashboard/assessments/short",
        icon: ClipboardList,
        active: false,
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
      },
      {
        label: "Submissions & Evaluation",
        href: "/dashboard/assessments/submissions",
        icon: FileText,
        active: false,
        access: [
          ROLES.SUPER_ADMIN,
          ROLES.INSTITUTE_ADMIN,
          ROLES.INSTRUCTOR,
        ],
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
        label: "Institute Billing",
        href: "/dashboard/accounts/billing",
        icon: Wallet,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Revenue Collection",
        href: "/dashboard/accounts/collection",
        icon: Wallet,
        active: true,
        access: ADMIN_ROLES,
      },
      {
        label: "Financial Reports",
        href: "/dashboard/accounts/profit-loss",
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
   SIDEBAR
============================================================ */

const Sidebar = () => {
  const { user, logout } = useAuth();

  // Temporary default. Replace before production.
  const userRole =
    user?.activeRole ||
    user?.role ||
    ROLES.SUPER_ADMIN;

  const isSuperAdmin = userRole === ROLES.SUPER_ADMIN;

  // Apply section status, item status and role permissions.
  const visibleSections = sidebarSections
    .filter((section) => section.active !== false)
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.active !== false &&
          (isSuperAdmin || item.access.includes(userRole))
      ),
    }))
    .filter((section) => section.items.length > 0);

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName =
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Guest";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-zinc-200 bg-white">

      {/* BRANDING */}

      <Link
        href="/"
        className="flex items-center gap-3 border-b border-zinc-100 p-4 transition hover:bg-zinc-50"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white">
          <GraduationCap size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-zinc-900">
            TVET LMS Portal
          </p>

          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Learning Management
          </p>
        </div>
      </Link>

      {/* NAVIGATION */}

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        {visibleSections.map((section) => (
          <div key={section.label} className="mb-6 last:mb-0">

            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {section.label}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={`${section.label}-${item.label}`}
                    href={item.href}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* USER PROFILE */}

      <div className="shrink-0 border-t border-zinc-100 p-3">

        <Link
          href="/dashboard/profile"
          className="flex items-center gap-3 rounded-lg p-2.5 transition hover:bg-zinc-100"
        >
          {user?.photoURL ? (
            <Image
              src={user.photoURL}
              alt={displayName}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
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

          <User size={16} className="shrink-0 text-zinc-400" />
        </Link>

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={17} />
            Sign out
          </button>
        )}

      </div>
    </aside>
  );
};

export default Sidebar;
