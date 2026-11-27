
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import useAssets from "@/API/useAssets";

import {
  Layers,
  Plus,
  Search,
  Users,
  GraduationCap,
  BookOpen,
  User,
  CalendarDays,
  Clock,
  Filter,
  X,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

// ============================================================
// HELPERS
// ============================================================

const getData = (asset) => asset?.data || {};

const getId = (asset) =>
  String(asset?.id || asset?._id || "");

const normalize = (value) =>
  String(value ?? "").trim();

const getYear = (batch) => {
  const data = getData(batch);

  if (data.academicYear) {
    return String(data.academicYear);
  }

  if (data.startDate) {
    const date = new Date(data.startDate);

    if (!Number.isNaN(date.getTime())) {
      return String(date.getFullYear());
    }
  }

  return "";
};

const getBatchStatus = (batch) =>
  normalize(getData(batch).status).toLowerCase() || "unknown";

const getBatchClass = (batch) => {
  const data = getData(batch);

  return (
    data.className ||
    data.classTitle ||
    "Unassigned class"
  );
};

const getTeacherName = (batch, staffById) => {
  const data = getData(batch);

  if (data.instructorName || data.instructor) {
    return data.instructorName || data.instructor;
  }

  if (data.instructorId) {
    const staff = staffById.get(
      String(data.instructorId)
    );

    if (staff) {
      return getData(staff).fullName || "Unknown teacher";
    }
  }

  return "";
};

const getCapacity = (batch) => {
  const value = Number(getData(batch).capacity);

  return Number.isFinite(value) && value > 0
    ? value
    : null;
};

const getDateLabel = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isCurrentEnrollment = (enrollment) => {
  const status = normalize(
    getData(enrollment).status
  ).toLowerCase();

  const inactiveStatuses = [
    "withdrawn",
    "completed",
    "transferred",
    "promoted",
    "inactive",
    "cancelled",
    "canceled",
    "rejected",
  ];

  return !inactiveStatuses.includes(status);
};

const getStatusStyle = (status) => {
  switch (status) {
    case "running":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "open":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "completed":
      return "bg-violet-50 text-violet-700 ring-violet-200";

    case "closed":
      return "bg-zinc-100 text-zinc-600 ring-zinc-200";

    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
};

const uniqueOptions = (values) =>
  [...new Set(values.map(normalize).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));

// ============================================================
// SMALL COMPONENTS
// ============================================================

const FilterSelect = ({
  label,
  value,
  onChange,
  options,
}) => (
  <div className="min-w-0 space-y-1.5">
    <label className="text-[11px] font-semibold text-zinc-500">
      {label}
    </label>

    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const StatCard = ({
  label,
  value,
  icon: Icon,
  description,
}) => (
  <div className="rounded-xl border border-zinc-200 bg-white p-4">
    <div className="flex items-center justify-between">
      <p className="text-xs font-medium text-zinc-500">
        {label}
      </p>

      <div className="rounded-lg bg-zinc-100 p-2 text-zinc-600">
        <Icon size={16} />
      </div>
    </div>

    <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-950">
      {value}
    </p>

    {description && (
      <p className="mt-1 text-[11px] text-zinc-400">
        {description}
      </p>
    )}
  </div>
);

// ============================================================
// PAGE COMPONENT
// ============================================================

const Admissions = () => {
  const router = useRouter();

  // ----------------------------------------------------------
  // DATA
  // ----------------------------------------------------------

  const {
    assets: batches,
    loading: batchesLoading,
    error: batchesError,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    sort: { createdAt: -1 },
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: admissions,
    loading: admissionsLoading,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: staff,
    loading: staffLoading,
  } = useAssets({
    type: "staff",
    pagination: { page: 1, limit: 100 },
  });

  // ----------------------------------------------------------
  // FILTER STATE
  // ----------------------------------------------------------

  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [scheduleFilter, setScheduleFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");

  // ----------------------------------------------------------
  // STAFF LOOKUP
  // ----------------------------------------------------------

  const staffById = useMemo(() => {
    const map = new Map();

    staff.forEach((person) => {
      map.set(getId(person), person);
    });

    return map;
  }, [staff]);

  // ----------------------------------------------------------
  // ENROLLMENT COUNTS
  // ----------------------------------------------------------

  const enrollmentCounts = useMemo(() => {
    const counts = new Map();

    admissions.forEach((enrollment) => {
      const data = getData(enrollment);
      const batchId = String(data.batchId || "");

      if (!batchId || !isCurrentEnrollment(enrollment)) {
        return;
      }

      counts.set(
        batchId,
        (counts.get(batchId) || 0) + 1
      );
    });

    return counts;
  }, [admissions]);

  // ----------------------------------------------------------
  // FILTER OPTIONS
  // ----------------------------------------------------------

  const filterOptions = useMemo(() => {
    const years = uniqueOptions(
      batches.map(getYear)
    );

    const classes = uniqueOptions(
      batches.map(getBatchClass)
    );

    const teachers = uniqueOptions(
      batches.map((batch) =>
        getTeacherName(batch, staffById)
      )
    );

    const statuses = uniqueOptions(
      batches.map(getBatchStatus)
    );

    const modes = uniqueOptions(
      batches.map((batch) =>
        getData(batch).batchMode
      )
    );

    const schedules = uniqueOptions(
      batches.map((batch) =>
        getData(batch).schedule
      )
    );

    return {
      years,
      classes,
      teachers,
      statuses,
      modes,
      schedules,
    };
  }, [batches, staffById]);

  // ----------------------------------------------------------
  // ENRICH BATCH DATA
  // ----------------------------------------------------------

  const enrichedBatches = useMemo(() => {
    return batches.map((batch) => {
      const data = getData(batch);
      const id = getId(batch);

      const enrolled = enrollmentCounts.get(id) || 0;
      const capacity = getCapacity(batch);

      const teacher = getTeacherName(
        batch,
        staffById
      );

      return {
        ...batch,
        _view: {
          id,
          batchName: data.batchName || "Unnamed batch",
          batchCode: data.batchCode || "—",
          className: getBatchClass(batch),
          teacher: teacher || "Not assigned",
          year: getYear(batch) || "Not specified",
          status: getBatchStatus(batch),
          startDate: data.startDate,
          endDate: data.endDate,
          schedule: data.schedule || "—",
          batchMode: data.batchMode || "regular",
          capacity,
          enrolled,
          available:
            capacity !== null
              ? Math.max(capacity - enrolled, 0)
              : null,
          isFull:
            capacity !== null && enrolled >= capacity,
          searchText: [
            data.batchName,
            data.batchCode,
            data.className,
            data.classCode,
            data.instructorName,
            data.instructor,
            teacher,
            getYear(batch),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        },
      };
    });
  }, [
    batches,
    enrollmentCounts,
    staffById,
  ]);

  // ----------------------------------------------------------
  // APPLY FILTERS
  // ----------------------------------------------------------

  const filteredBatches = useMemo(() => {
    return enrichedBatches.filter((batch) => {
      const item = batch._view;

      if (
        search.trim() &&
        !item.searchText.includes(search.trim().toLowerCase())
      ) {
        return false;
      }

      if (
        yearFilter !== "all" &&
        item.year !== yearFilter
      ) {
        return false;
      }

      if (
        classFilter !== "all" &&
        item.className !== classFilter
      ) {
        return false;
      }

      if (
        teacherFilter === "__unassigned__" &&
        item.teacher !== "Not assigned"
      ) {
        return false;
      }

      if (
        teacherFilter !== "all" &&
        teacherFilter !== "__unassigned__" &&
        item.teacher !== teacherFilter
      ) {
        return false;
      }

      if (
        statusFilter !== "all" &&
        item.status !== statusFilter
      ) {
        return false;
      }

      if (
        modeFilter !== "all" &&
        item.batchMode !== modeFilter
      ) {
        return false;
      }

      if (
        scheduleFilter !== "all" &&
        item.schedule !== scheduleFilter
      ) {
        return false;
      }

      if (
        capacityFilter === "available" &&
        (item.capacity === null || item.isFull)
      ) {
        return false;
      }

      if (
        capacityFilter === "full" &&
        !item.isFull
      ) {
        return false;
      }

      if (
        capacityFilter === "unknown" &&
        item.capacity !== null
      ) {
        return false;
      }

      return true;
    });
  }, [
    enrichedBatches,
    search,
    yearFilter,
    classFilter,
    teacherFilter,
    statusFilter,
    modeFilter,
    scheduleFilter,
    capacityFilter,
  ]);

  // ----------------------------------------------------------
  // FILTERED STATISTICS
  // ----------------------------------------------------------

  const stats = useMemo(() => {
    const total = filteredBatches.length;

    const running = filteredBatches.filter(
      (batch) => batch._view.status === "running"
    ).length;

    const open = filteredBatches.filter(
      (batch) => batch._view.status === "open"
    ).length;

    const enrolled = filteredBatches.reduce(
      (sum, batch) => sum + batch._view.enrolled,
      0
    );

    return {
      total,
      running,
      open,
      enrolled,
    };
  }, [filteredBatches]);

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------

  const handleCreateBatch = () => {
    router.push(
      "/dashboard/2.institutemanagement/admissions/create"
    );
  };

  const handleManageStudents = (batchId) => {
    if (!batchId) return;

    router.push(
      `/dashboard/2.institutemanagement/admissions/${batchId}`
    );
  };

  const clearFilters = () => {
    setSearch("");
    setYearFilter("all");
    setClassFilter("all");
    setTeacherFilter("all");
    setStatusFilter("all");
    setModeFilter("all");
    setScheduleFilter("all");
    setCapacityFilter("all");
  };

  const hasActiveFilters =
    search ||
    yearFilter !== "all" ||
    classFilter !== "all" ||
    teacherFilter !== "all" ||
    statusFilter !== "all" ||
    modeFilter !== "all" ||
    scheduleFilter !== "all" ||
    capacityFilter !== "all";

  // ----------------------------------------------------------
  // LOADING / ERROR
  // ----------------------------------------------------------

  const loading =
    batchesLoading ||
    admissionsLoading ||
    staffLoading;

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-4 sm:p-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <Layers size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Class Admission
            </h1>

            <p className="mt-1 text-xs text-zinc-500">
              Manage batches, assigned teachers and enrolled students.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => refreshBatches()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleCreateBatch}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
          >
            <Plus size={15} />
            Create New Batch
          </button>
        </div>
      </div>

      {/* ERROR */}

      {batchesError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Could not load batches
            </p>

            <p className="mt-1 text-xs">
              Please refresh the page or try again.
            </p>
          </div>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Batches"
          value={stats.total}
          icon={Layers}
          description="Matching current filters"
        />

        <StatCard
          label="Running"
          value={stats.running}
          icon={BookOpen}
          description="Currently running batches"
        />

        <StatCard
          label="Open for Admission"
          value={stats.open}
          icon={GraduationCap}
          description="Accepting new students"
        />

        <StatCard
          label="Enrolled Students"
          value={stats.enrolled}
          icon={Users}
          description="Across matching batches"
        />
      </div>

      {/* FILTER PANEL */}

      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-zinc-500" />

            <h2 className="text-sm font-bold text-zinc-900">
              Filters
            </h2>

            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
              {filteredBatches.length} results
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 transition hover:text-red-600"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>

        {/* SEARCH */}

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search batch name, code, class or teacher..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
          />
        </div>

        {/* FILTER GRID */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

          <FilterSelect
            label="Academic Year"
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { label: "All years", value: "all" },
              ...filterOptions.years.map((year) => ({
                label: year,
                value: year,
              })),
            ]}
          />

          <FilterSelect
            label="Class"
            value={classFilter}
            onChange={setClassFilter}
            options={[
              { label: "All classes", value: "all" },
              ...filterOptions.classes.map((name) => ({
                label: name,
                value: name,
              })),
            ]}
          />

          <FilterSelect
            label="Assigned Teacher"
            value={teacherFilter}
            onChange={setTeacherFilter}
            options={[
              { label: "All teachers", value: "all" },
              {
                label: "Unassigned teachers",
                value: "__unassigned__",
              },
              ...filterOptions.teachers.map((name) => ({
                label: name,
                value: name,
              })),
            ]}
          />

          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All statuses", value: "all" },
              ...filterOptions.statuses.map((status) => ({
                label:
                  status.charAt(0).toUpperCase() +
                  status.slice(1),
                value: status,
              })),
            ]}
          />

          <FilterSelect
            label="Batch Type"
            value={modeFilter}
            onChange={setModeFilter}
            options={[
              { label: "All types", value: "all" },
              ...filterOptions.modes.map((mode) => ({
                label:
                  mode.charAt(0).toUpperCase() +
                  mode.slice(1),
                value: mode,
              })),
            ]}
          />

          <FilterSelect
            label="Class Schedule"
            value={scheduleFilter}
            onChange={setScheduleFilter}
            options={[
              { label: "All schedules", value: "all" },
              ...filterOptions.schedules.map((schedule) => ({
                label: schedule,
                value: schedule,
              })),
            ]}
          />

          <FilterSelect
            label="Capacity"
            value={capacityFilter}
            onChange={setCapacityFilter}
            options={[
              { label: "All capacities", value: "all" },
              { label: "Has available seats", value: "available" },
              { label: "Full batches", value: "full" },
              { label: "Capacity not specified", value: "unknown" },
            ]}
          />

        </div>
      </div>

      {/* BATCH TABLE */}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Class Batches
            </h2>

            <p className="mt-1 text-[11px] text-zinc-500">
              Showing {filteredBatches.length} of {batches.length} loaded batches
            </p>
          </div>
        </div>

        {loading && batches.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-zinc-500">
            <RefreshCw size={16} className="animate-spin" />
            Loading batch information...
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="mb-3 rounded-xl bg-zinc-100 p-3 text-zinc-500">
              <Layers size={24} />
            </div>

            <h3 className="text-sm font-bold text-zinc-800">
              No batches found
            </h3>

            <p className="mt-1 max-w-sm text-xs text-zinc-500">
              {batches.length === 0
                ? "You haven't created any batches yet."
                : "Try changing your filters or search terms."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreateBatch}
                className="mt-4 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Create your first batch
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-zinc-50">
                <tr className="border-b border-zinc-200">
                  {[
                    "Batch",
                    "Class",
                    "Academic Year",
                    "Teacher",
                    "Students",
                    "Schedule",
                    "Start Date",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-zinc-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredBatches.map((batch) => {
                  const item = batch._view;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-zinc-50/70"
                    >
                      {/* BATCH */}

                      <td className="px-4 py-4">
                        <p className="text-xs font-bold text-zinc-900">
                          {item.batchName}
                        </p>

                        <p className="mt-1 text-[10px] text-zinc-400">
                          {item.batchCode}
                        </p>
                      </td>

                      {/* CLASS */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <GraduationCap
                            size={15}
                            className="text-zinc-400"
                          />

                          <span className="text-xs font-medium text-zinc-700">
                            {item.className}
                          </span>
                        </div>
                      </td>

                      {/* YEAR */}

                      <td className="px-4 py-4">
                        <span className="text-xs text-zinc-700">
                          {item.year}
                        </span>
                      </td>

                      {/* TEACHER */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <User
                            size={14}
                            className="text-zinc-400"
                          />

                          <span
                            className={`text-xs ${
                              item.teacher === "Not assigned"
                                ? "italic text-zinc-400"
                                : "font-medium text-zinc-700"
                            }`}
                          >
                            {item.teacher}
                          </span>
                        </div>
                      </td>

                      {/* STUDENTS */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Users
                            size={14}
                            className="text-zinc-400"
                          />

                          <div>
                            <p className="text-xs font-semibold text-zinc-800">
                              {item.enrolled}
                              {item.capacity !== null
                                ? ` / ${item.capacity}`
                                : ""}
                            </p>

                            {item.capacity !== null && (
                              <p className="mt-0.5 text-[10px] text-zinc-400">
                                {item.available} seats left
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* SCHEDULE */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Clock
                            size={14}
                            className="text-zinc-400"
                          />

                          <span className="max-w-[150px] text-xs text-zinc-600">
                            {item.schedule}
                          </span>
                        </div>
                      </td>

                      {/* START DATE */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={14}
                            className="text-zinc-400"
                          />

                          <span className="whitespace-nowrap text-xs text-zinc-600">
                            {getDateLabel(item.startDate)}
                          </span>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ring-1 ring-inset ${getStatusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      {/* ACTION */}

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleManageStudents(item.id)
                          }
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-zinc-700"
                        >
                          Manage Students
                          <ChevronRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* FOOTNOTE */}

      <p className="text-[10px] text-zinc-400">
        Filters and statistics are calculated from the records currently loaded.
        Enrollment totals exclude historical enrollment statuses such as promoted,
        transferred, completed and withdrawn.
      </p>

    </div>
  );
};

export default Admissions;
