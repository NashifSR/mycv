"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserPlus,
  ClipboardList,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Plus,
  School,
  Activity,
  Phone,
  Mail,
  UserRound,
  CalendarDays,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";
import useAssets from "@/API/useAssets";

/* ============================================================
   HELPERS
============================================================ */

const getData = (asset) => asset?.data || asset || {};

const getId = (asset) => asset?.id || asset?._id || getData(asset)?.id;

const getStatus = (asset) => String(getData(asset)?.status || "").toLowerCase();

const getImageUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return getImageUrl(value[0]);
  }

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.src ||
      getImageUrl(value.data) ||
      ""
    );
  }

  return "";
};

const formatNumber = (value) => Number(value || 0).toLocaleString();

const formatDate = (value) => {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "";

  return String(value)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getAddress = (address) => {
  if (!address) return "";

  if (typeof address === "string") return address;

  return [
    address.village,
    address.postOffice,
    address.upazila,
    address.district,
    address.division,
  ]
    .filter(Boolean)
    .join(", ");
};

const getTimestamp = (asset) => {
  const data = getData(asset);
  const value =
    data.createdAt || asset?.createdAt || data.admissionDate || data.time;

  const timestamp = new Date(value || 0).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

/* ============================================================
   DASHBOARD
============================================================ */

const DashboardPage = () => {
  const { user } = useAuth();
  const [logoError, setLogoError] = useState(false);

  /* ----------------------------------------------------------
     INSTITUTE PROFILE
  ---------------------------------------------------------- */

  const {
    assets: instituteProfiles = [],
    loading: loadingInstitute,
    error: instituteError,
  } = useAssets({ type: "institute_profile" });

  /* ----------------------------------------------------------
     STUDENT PROFILES
  ---------------------------------------------------------- */

  const {
    assets: students = [],
    loading: loadingStudents,
    error: studentsError,
  } = useAssets({ type: "student" });

  /* ----------------------------------------------------------
     CLASSES
  ---------------------------------------------------------- */

  const {
    assets: classes = [],
    loading: loadingClasses,
    error: classesError,
  } = useAssets({ type: "class" });

  /* ----------------------------------------------------------
     BATCHES
  ---------------------------------------------------------- */

  const {
    assets: batches = [],
    loading: loadingBatches,
    error: batchesError,
  } = useAssets({ type: "batches" });

  /* ----------------------------------------------------------
     ENROLLMENTS
  ---------------------------------------------------------- */

  const {
    assets: admissions = [],
    loading: loadingAdmissions,
    error: admissionsError,
  } = useAssets({ type: "admissions" });

  /* ----------------------------------------------------------
     ACTIVITY LOGS
  ---------------------------------------------------------- */

  const { assets: activities = [], loading: loadingActivities } = useAssets({
    type: "activity_log",
  });

  /* ----------------------------------------------------------
     LOADING AND ERRORS
  ---------------------------------------------------------- */

  const isLoading =
    loadingInstitute ||
    loadingStudents ||
    loadingClasses ||
    loadingBatches ||
    loadingAdmissions ||
    loadingActivities;

  const hasError =
    instituteError ||
    studentsError ||
    classesError ||
    batchesError ||
    admissionsError;

  /* ----------------------------------------------------------
     FIND CURRENT USER'S INSTITUTE
  ---------------------------------------------------------- */

  const instituteProfile = useMemo(() => {
    if (!user) return null;

    return (
      instituteProfiles.find((asset) => {
        const data = getData(asset);

        return (
          asset?.ownerId === user.uid ||
          data.ownerId === user.uid ||
          asset?.email === user.email ||
          data.email === user.email
        );
      }) || null
    );
  }, [instituteProfiles, user]);

  const institute = getData(instituteProfile);

  const instituteLogo = getImageUrl(institute?.logo);

  useEffect(() => {
    setLogoError(false);
  }, [instituteLogo]);

  const instituteName = institute.name || "Institute Profile Not Set Up";

  const instituteAddress = getAddress(institute.address);

  const academicYear =
    institute.academicSettings?.currentAcademicYear || "Not configured";

  const programmes = Array.isArray(institute.programmes)
    ? institute.programmes
    : [];

  /* ----------------------------------------------------------
     STUDENT COUNTS
  ---------------------------------------------------------- */

  const activeStudents = useMemo(() => {
    return students.filter((student) => {
      const status = getStatus(student);

      return status === "active" || status === "enrolled";
    });
  }, [students]);

  /* ----------------------------------------------------------
     CLASS COUNTS
  ---------------------------------------------------------- */

  const activeClasses = useMemo(() => {
    return classes.filter((item) => {
      const status = getStatus(item);

      // Classes without an explicit status are treated as active.
      return !status || status === "active";
    });
  }, [classes]);

  /* ----------------------------------------------------------
     BATCH COUNTS
  ---------------------------------------------------------- */

  const activeBatches = useMemo(() => {
    return batches.filter((item) => {
      const status = getStatus(item);

      return status === "active" || status === "ongoing";
    });
  }, [batches]);

  /* ----------------------------------------------------------
     ENROLLMENT COUNTS
  ---------------------------------------------------------- */

  const activeEnrollments = useMemo(() => {
    return admissions.filter((item) => {
      const status = getStatus(item);

      return status === "enrolled" || status === "active";
    });
  }, [admissions]);

  /* ----------------------------------------------------------
     RECENT STUDENTS
  ---------------------------------------------------------- */

  const recentStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => getTimestamp(b) - getTimestamp(a))
      .slice(0, 5);
  }, [students]);

  /* ----------------------------------------------------------
     RECENT ACTIVITY
  ---------------------------------------------------------- */

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => getTimestamp(b) - getTimestamp(a))
      .slice(0, 6);
  }, [activities]);

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen bg-zinc-100">
      {/* ======================================================
          INSTITUTE HEADER
      ====================================================== */}

      <header className="border-b border-zinc-200 bg-white">
        <div className="px-6 py-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              {instituteLogo && !logoError ? (
                <img
                  key={instituteLogo}
                  src={instituteLogo}
                  alt={`${instituteName} logo`}
                  onError={() => setLogoError(true)}
                  className="h-16 w-16 shrink-0 rounded-xl border border-zinc-200 bg-white object-contain p-1"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
                  <School size={30} />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  {formatLabel(institute.instituteType) ||
                    "Institute Dashboard"}
                </p>

                <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {instituteName}
                </h1>

                <p className="mt-1 text-sm text-zinc-500">
                  {institute.shortName ? `${institute.shortName} · ` : ""}
                  {instituteAddress || "Institute address not configured"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <div className="rounded-lg bg-zinc-100 px-4 py-2">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <CalendarDays size={13} />
                  Academic Year
                </div>

                <p className="mt-1 text-sm font-semibold text-zinc-900">
                  {academicYear}
                </p>
              </div>

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Syncing institute data...
                </div>
              )}
            </div>
          </div>

          {/* CONTACT INFORMATION */}

          {(institute.phone || institute.email || institute.headName) && (
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-zinc-100 pt-4">
              {institute.phone && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Phone size={14} className="text-zinc-400" />
                  {institute.phone}
                </div>
              )}

              {institute.email && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Mail size={14} className="text-zinc-400" />
                  {institute.email}
                </div>
              )}

              {institute.headName && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <UserRound size={14} className="text-zinc-400" />
                  {institute.headDesignation || "Head"}: {institute.headName}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="space-y-6 px-6 py-6 lg:px-8">
        {/* ERRORS */}

        {hasError && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            Some dashboard information could not be loaded.
          </div>
        )}

        {/* PROFILE NOTICE */}

        {!loadingInstitute && !instituteProfile && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-700" />

            <div>
              <p className="text-sm font-semibold text-amber-950">
                Institute profile not found
              </p>
              <p className="mt-1 text-xs text-amber-800">
                The institute information could not be matched to your account.
                Check the profile ownership and user UID.
              </p>
            </div>
          </div>
        )}

        {/* ==================================================
            ACADEMIC PROGRAMMES
        ================================================== */}

        {programmes.length > 0 && (
          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-zinc-950">
                Academic Programmes
              </h2>

              <p className="mt-0.5 text-xs text-zinc-500">
                Programmes offered by this institute.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {programmes.map((programme, index) => {
                const value =
                  typeof programme === "object"
                    ? programme.name || programme.label || programme.value
                    : programme;

                return (
                  <span
                    key={`${value}-${index}`}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium capitalize text-zinc-700"
                  >
                    {formatLabel(value)}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================================================
            INSTITUTE OVERVIEW
        ================================================== */}

        <section>
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-950">
              Institute Overview
            </h2>

            <p className="mt-0.5 text-xs text-zinc-500">
              Current records across your institute.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Students"
              value={formatNumber(students.length)}
              description="Registered student profiles"
              icon={Users}
              href="/dashboard/2.institutemanagement/managestudents"
            />

            <StatCard
              title="Active Classes"
              value={formatNumber(activeClasses.length)}
              description="Available class definitions"
              icon={BookOpen}
              href="/dashboard/2.institutemanagement/classmanager"
            />

            <StatCard
              title="Active Batches"
              value={formatNumber(activeBatches.length)}
              description="Currently running batches"
              icon={GraduationCap}
              href="/dashboard/2.institutemanagement/admissions"
            />

            <StatCard
              title="Active Enrollments"
              value={formatNumber(activeEnrollments.length)}
              description="Current batch enrollments"
              icon={UserPlus}
              href="/dashboard/2.institutemanagement/admissions"
            />
          </div>
        </section>

        {/* ==================================================
            QUICK ACTIONS
        ================================================== */}

        <section className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-950">
              Quick Actions
            </h2>

            <p className="mt-0.5 text-xs text-zinc-500">
              Common institute management tasks.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              icon={Plus}
              label="Add Student"
              description="Create a student profile"
              href="/dashboard/2.institutemanagement/managestudents/create"
            />

            <QuickAction
              icon={UserPlus}
              label="Pre-enrollment"
              description="Register prospective students"
              href="/dashboard/2.institutemanagement/preenrollment"
            />

            <QuickAction
              icon={BookOpen}
              label="Create Class"
              description="Add a class or grade"
              href="/dashboard/2.institutemanagement/classmanager/create"
            />

            <QuickAction
              icon={GraduationCap}
              label="Create Batch"
              description="Start a new batch"
              href="/dashboard/2.institutemanagement/admissions/create"
            />
          </div>
        </section>

        {/* ==================================================
            RECENT STUDENTS AND SUMMARY
        ================================================== */}

        <div className="grid gap-6 xl:grid-cols-3">
          {/* RECENT STUDENTS */}

          <section className="rounded-xl border border-zinc-200 bg-white xl:col-span-2">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">
                  Recently Registered Students
                </h2>

                <p className="mt-0.5 text-xs text-zinc-500">
                  Latest student profiles added to the institute.
                </p>
              </div>

              <Link
                href="/dashboard/2.institutemanagement/managestudents"
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 hover:text-zinc-950"
              >
                View all
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="divide-y divide-zinc-100">
              {recentStudents.length > 0 ? (
                recentStudents.map((student, index) => {
                  const data = getData(student);

                  return (
                    <div
                      key={getId(student) || index}
                      className="flex items-center gap-3 px-5 py-4 transition hover:bg-zinc-50/60"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600">
                        <Users size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {data.name || "Unnamed Student"}
                        </p>

                        <p className="mt-0.5 text-xs text-zinc-500">
                          {data.studentId || "No student ID"}
                          {data.className ? ` · ${data.className}` : ""}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-medium capitalize text-zinc-600">
                          {data.status || "Registered"}
                        </p>

                        <p className="mt-0.5 text-xs text-zinc-400">
                          {formatDate(
                            data.createdAt ||
                              student.createdAt ||
                              data.admissionDate,
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState message="No student profiles found yet." />
              )}
            </div>
          </section>

          {/* OPERATIONAL SUMMARY */}

          <section className="rounded-xl border border-zinc-200 bg-white">
            <div className="border-b border-zinc-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-zinc-950">
                Operational Summary
              </h2>

              <p className="mt-0.5 text-xs text-zinc-500">
                Current institute records.
              </p>
            </div>

            <div className="divide-y divide-zinc-100">
              <SummaryItem
                label="Registered Students"
                value={students.length}
                icon={Users}
              />

              <SummaryItem
                label="Active Students"
                value={activeStudents.length}
                icon={UserPlus}
              />

              <SummaryItem
                label="Active Enrollments"
                value={activeEnrollments.length}
                icon={ClipboardList}
              />

              <SummaryItem
                label="Active Classes"
                value={activeClasses.length}
                icon={BookOpen}
              />

              <SummaryItem
                label="Active Batches"
                value={activeBatches.length}
                icon={GraduationCap}
              />
            </div>
          </section>
        </div>

        {/* ==================================================
            RECENT ACTIVITY
        ================================================== */}

        <section className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">
                Recent Activity
              </h2>

              <p className="mt-0.5 text-xs text-zinc-500">
                Recent recorded institute operations.
              </p>
            </div>

            <Activity size={17} className="text-zinc-400" />
          </div>

          <div className="divide-y divide-zinc-100">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => {
                const data = getData(activity);

                return (
                  <ActivityItem
                    key={getId(activity) || index}
                    title={data.title || "Institute Update"}
                    description={
                      data.description || "An operation was recorded."
                    }
                    time={formatDate(
                      data.createdAt || activity.createdAt || data.time,
                    )}
                  />
                );
              })
            ) : (
              <EmptyState message="No activity has been recorded yet." />
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

/* ============================================================
   REUSABLE COMPONENTS
============================================================ */

const StatCard = ({ title, value, description, icon: Icon, href }) => (
  <Link
    href={href}
    className="group rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 hover:shadow-sm"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-zinc-500">{title}</p>

        <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
          {value}
        </p>

        <p className="mt-1 text-xs text-zinc-400">{description}</p>
      </div>

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 transition group-hover:bg-zinc-950 group-hover:text-white">
        <Icon size={18} />
      </div>
    </div>
  </Link>
);

const QuickAction = ({ icon: Icon, label, description, href }) => (
  <Link
    href={href}
    className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3 transition hover:border-zinc-400 hover:bg-zinc-50"
  >
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
      <Icon size={17} />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-semibold text-zinc-900">{label}</p>

      <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
    </div>
  </Link>
);

const SummaryItem = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-3 px-5 py-4">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
      <Icon size={16} />
    </div>

    <p className="flex-1 text-sm font-medium text-zinc-700">{label}</p>

    <p className="text-sm font-semibold text-zinc-950">{formatNumber(value)}</p>
  </div>
);

const ActivityItem = ({ title, description, time }) => (
  <div className="flex items-start gap-4 px-5 py-4">
    <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-zinc-400" />

    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium text-zinc-900">{title}</p>

      <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
    </div>

    <p className="shrink-0 text-xs text-zinc-400">{time}</p>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="p-8 text-center text-xs text-zinc-500">{message}</div>
);

export default DashboardPage;