
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  User,
  Phone,
  CalendarDays,
  GraduationCap,
  Users,
  BookOpen,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Clock,
  FileText,
  Pencil,
  X,
  Save,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const StudentProfileDetails = () => {
  const router = useRouter();
  const params = useParams();

  const studentId = String(params.studentId || "");

  // ============================================================
  // DATA
  // ============================================================

  const {
    assets: studentProfiles = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
    updateAsset,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: enrollments = [],
    loading: enrollmentLoading,
    error: enrollmentError,
    getAssets: refreshEnrollments,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: batches = [],
    loading: batchesLoading,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 100 },
  });

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [editForm, setEditForm] = useState({
    name: "",
    studentId: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    guardianName: "",
    guardianPhone: "",
    admissionDate: "",
    status: "active",
    notes: "",
  });

  const loading =
    studentsLoading || enrollmentLoading || batchesLoading;

  const error = studentsError || enrollmentError;

  // ============================================================
  // HELPERS
  // ============================================================

  const getId = (item) =>
    String(item?.id || item?._id || "");

  const normalizeStatus = (status) =>
    String(status || "unknown").toLowerCase().trim();

  const isCurrentEnrollment = (status) =>
    ["active", "enrolled", "running"].includes(
      normalizeStatus(status)
    );

  const getTimestamp = (date) => {
    if (!date) return 0;

    const timestamp = new Date(date).getTime();

    return Number.isNaN(timestamp) ? 0 : timestamp;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return String(date);

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const toInputDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatAddress = (address) => {
    if (!address) return "—";

    if (typeof address === "string") return address;

    if (typeof address === "object") {
      return Object.values(address)
        .filter(Boolean)
        .join(", ") || "—";
    }

    return "—";
  };

  const getStatusStyle = (status) => {
    const normalized = normalizeStatus(status);

    if (["active", "enrolled"].includes(normalized)) {
      return "bg-green-50 text-green-700";
    }

    if (normalized === "promoted") {
      return "bg-blue-50 text-blue-700";
    }

    if (normalized === "transferred") {
      return "bg-purple-50 text-purple-700";
    }

    if (normalized === "completed") {
      return "bg-gray-100 text-gray-700";
    }

    if (["withdrawn", "cancelled", "canceled"].includes(normalized)) {
      return "bg-red-50 text-red-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  // ============================================================
  // LOOKUP MAPS
  // ============================================================

  const student = useMemo(() => {
    return (
      studentProfiles.find(
        (item) => getId(item) === studentId
      ) || null
    );
  }, [studentProfiles, studentId]);

  const batchMap = useMemo(() => {
    return new Map(
      batches.map((batch) => [getId(batch), batch])
    );
  }, [batches]);

  const studentData = student?.data || {};

  // ============================================================
  // EDIT FORM
  // ============================================================

  useEffect(() => {
    if (!student) return;

    const data = student.data || {};

    setEditForm({
      name: data.name || "",
      studentId: data.studentId || "",
      dateOfBirth: toInputDate(data.dateOfBirth),
      gender: data.gender || "",
      address: formatAddress(data.address) === "—"
        ? ""
        : formatAddress(data.address),
      guardianName: data.guardianName || "",
      guardianPhone: data.guardianPhone || "",
      admissionDate: toInputDate(data.admissionDate),
      status: data.status || "active",
      notes: data.notes || "",
    });
  }, [student]);

  const handleFormChange = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openEditModal = () => {
    setSaveError("");
    setEditOpen(true);
  };

  const closeEditModal = () => {
    if (saving) return;

    setEditOpen(false);
    setSaveError("");
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    if (!student) return;

    if (!editForm.name.trim()) {
      setSaveError("Student name is required.");
      return;
    }

    try {
      setSaving(true);
      setSaveError("");

      // Preserve existing fields that are not part of this form.
      const updatedData = {
        ...studentData,
        name: editForm.name.trim(),
        studentId: editForm.studentId.trim(),
        dateOfBirth: editForm.dateOfBirth,
        gender: editForm.gender,
        address: editForm.address.trim(),
        guardianName: editForm.guardianName.trim(),
        guardianPhone: editForm.guardianPhone.trim(),
        admissionDate: editForm.admissionDate,
        status: editForm.status,
        notes: editForm.notes.trim(),
      };

      await updateAsset(studentId, {
        type: "student",
        data: updatedData,
      });

      await refreshStudents();

      setEditOpen(false);
    } catch (err) {
      console.error("Failed to update student profile:", err);

      setSaveError(
        err?.message || "Could not save the student profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // STUDENT ENROLLMENTS
  // ============================================================

  const studentEnrollments = useMemo(() => {
    return enrollments
      .filter(
        (enrollment) =>
          String(enrollment?.data?.studentId || "") === studentId
      )
      .map((enrollment) => {
        const data = enrollment?.data || {};
        const batchId = String(data.batchId || "");
        const batch = batchMap.get(batchId);

        return {
          id: getId(enrollment),
          batchId,

          batchName:
            batch?.data?.batchName ||
            data.batchName ||
            "Unknown Batch",

          batchCode:
            batch?.data?.batchCode ||
            data.batchCode ||
            "—",

          className:
            batch?.data?.className ||
            data.className ||
            "—",

          classCode:
            batch?.data?.classCode ||
            data.classCode ||
            "—",

          admissionDate: data.admissionDate || "",
          status: normalizeStatus(data.status),
          notes: data.notes || "",
          exitDate: data.exitDate || "",
          exitReason: data.exitReason || "",
        };
      })
      .sort(
        (a, b) =>
          getTimestamp(b.admissionDate) -
          getTimestamp(a.admissionDate)
      );
  }, [enrollments, batchMap, studentId]);

  const currentEnrollment =
    studentEnrollments.find((item) =>
      isCurrentEnrollment(item.status)
    ) ||
    studentEnrollments[0] ||
    null;

  // ============================================================
  // ACTIONS
  // ============================================================

  const handleRefresh = async () => {
    try {
      await Promise.all([
        refreshStudents(),
        refreshEnrollments(),
        refreshBatches(),
      ]);
    } catch (err) {
      console.error("Failed to refresh student profile:", err);
    }
  };

  const openBatch = (batchId) => {
    if (!batchId) return;

    router.push(
      `/dashboard/2.institutemanagement/admissions/${batchId}`
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-gray-500">
        <RefreshCw size={20} className="animate-spin" />
        Loading student profile...
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          Could not load student information.
        </div>

        <button
          onClick={handleRefresh}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
        >
          Try Again
        </button>
      </div>
    );
  }

  // ============================================================
  // NOT FOUND
  // ============================================================

  if (!student) {
    return (
      <div className="space-y-4 p-6">
        <button
          onClick={() =>
            router.push(
              "/dashboard/2.institutemanagement/studentprofiles"
            )
          }
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to Student Profiles
        </button>

        <div className="rounded-xl border bg-white p-12 text-center">
          <User size={40} className="mx-auto mb-3 text-gray-300" />

          <h2 className="font-semibold text-gray-800">
            Student Not Found
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            This student profile could not be found.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={() =>
              router.push(
                "/dashboard/2.institutemanagement/studentprofiles"
              )
            }
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft size={17} />
            Back to Student Profiles
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Student Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Student information and enrollment history.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openEditModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        </div>
      </div>

      {/* STUDENT HEADER CARD */}

      <div className="rounded-xl border bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <User size={30} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-gray-900">
              {studentData.name || "Unnamed Student"}
            </h2>

            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
              <span>
                Student ID: {studentData.studentId || "—"}
              </span>

              <span className="capitalize">
                {studentData.gender || "Gender not specified"}
              </span>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyle(
                currentEnrollment?.status || studentData.status
              )}`}
            >
              {currentEnrollment
                ? isCurrentEnrollment(currentEnrollment.status)
                  ? "Currently Enrolled"
                  : currentEnrollment.status
                : studentData.status || "No Enrollment"}
            </span>
          </div>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <BookOpen size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Total Enrollments
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {studentEnrollments.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <GraduationCap size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Current / Latest Class
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {currentEnrollment?.className || "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <CalendarDays size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                First Admission
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {formatDate(
                  [...studentEnrollments].sort(
                    (a, b) =>
                      getTimestamp(a.admissionDate) -
                      getTimestamp(b.admissionDate)
                  )[0]?.admissionDate
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PERSONAL + GUARDIAN INFORMATION */}

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="rounded-xl border bg-white p-5">
          <div className="mb-5 flex items-center gap-2">
            <User size={19} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">
              Personal Information
            </h2>
          </div>

          <div className="space-y-4">
            <InfoRow label="Full Name" value={studentData.name} />
            <InfoRow label="Student ID" value={studentData.studentId} />
            <InfoRow
              label="Date of Birth"
              value={formatDate(studentData.dateOfBirth)}
            />
            <InfoRow label="Gender" value={studentData.gender} />
            <InfoRow
              label="Address"
              value={formatAddress(studentData.address)}
            />
            <InfoRow
              label="Profile Status"
              value={studentData.status}
              capitalize
            />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="mb-5 flex items-center gap-2">
            <Users size={19} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">
              Guardian Information
            </h2>
          </div>

          <div className="space-y-4">
            <InfoRow
              label="Guardian Name"
              value={studentData.guardianName}
            />

            <InfoRow
              label="Guardian Phone"
              value={studentData.guardianPhone}
              icon={<Phone size={15} />}
            />

            <InfoRow
              label="Admission Date"
              value={formatDate(studentData.admissionDate)}
            />
          </div>
        </div>
      </div>

      {/* CURRENT / LATEST ENROLLMENT */}

      {currentEnrollment && (
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap size={20} className="text-blue-600" />
              <h2 className="font-semibold text-gray-900">
                Current / Latest Enrollment
              </h2>
            </div>

            {currentEnrollment.batchId && (
              <button
                onClick={() => openBatch(currentEnrollment.batchId)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                Manage Batch
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoBlock
              label="Class"
              value={currentEnrollment.className}
            />

            <InfoBlock
              label="Batch"
              value={currentEnrollment.batchName}
            />

            <InfoBlock
              label="Batch Code"
              value={currentEnrollment.batchCode}
            />

            <InfoBlock
              label="Admission Date"
              value={formatDate(currentEnrollment.admissionDate)}
            />
          </div>
        </div>
      )}

      {/* ENROLLMENT HISTORY */}

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock size={19} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">
              Enrollment History
            </h2>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            All enrollment records are retained for the student's history.
          </p>
        </div>

        {studentEnrollments.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No enrollment records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Admission Date</th>
                  <th className="px-5 py-3">Exit Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {studentEnrollments.map((enrollment) => (
                  <tr
                    key={enrollment.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {enrollment.className}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-gray-800">
                        {enrollment.batchName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {enrollment.batchCode}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(enrollment.admissionDate)}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(enrollment.exitDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          enrollment.status
                        )}`}
                      >
                        {enrollment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      {enrollment.batchId ? (
                        <button
                          onClick={() => openBatch(enrollment.batchId)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="Open batch"
                        >
                          <ExternalLink size={17} />
                        </button>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* NOTES */}

      {studentData.notes && (
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={19} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">
              Notes
            </h2>
          </div>

          <p className="whitespace-pre-wrap text-sm text-gray-600">
            {studentData.notes}
          </p>
        </div>
      )}

      {/* ========================================================
          EDIT PROFILE MODAL
      ======================================================== */}

      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Edit Student Profile
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Update the student's personal and guardian information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleSaveProfile}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="space-y-5 overflow-y-auto p-5">

                {saveError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {saveError}
                  </div>
                )}

                {/* PERSONAL INFORMATION */}

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-800">
                    Personal Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">

                    <FormField label="Full Name" required>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) =>
                          handleFormChange("name", e.target.value)
                        }
                        className={inputClass}
                        placeholder="Student's full name"
                      />
                    </FormField>

                    <FormField label="Student ID">
                      <input
                        type="text"
                        value={editForm.studentId}
                        onChange={(e) =>
                          handleFormChange("studentId", e.target.value)
                        }
                        className={inputClass}
                        placeholder="Student ID"
                      />
                    </FormField>

                    <FormField label="Date of Birth">
                      <input
                        type="date"
                        value={editForm.dateOfBirth}
                        onChange={(e) =>
                          handleFormChange("dateOfBirth", e.target.value)
                        }
                        className={inputClass}
                      />
                    </FormField>

                    <FormField label="Gender">
                      <select
                        value={editForm.gender}
                        onChange={(e) =>
                          handleFormChange("gender", e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </FormField>

                    <FormField label="Profile Status">
                      <select
                        value={editForm.status}
                        onChange={(e) =>
                          handleFormChange("status", e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </FormField>

                    <FormField label="Admission Date">
                      <input
                        type="date"
                        value={editForm.admissionDate}
                        onChange={(e) =>
                          handleFormChange("admissionDate", e.target.value)
                        }
                        className={inputClass}
                      />
                    </FormField>

                    <div className="sm:col-span-2">
                      <FormField label="Address">
                        <textarea
                          rows={2}
                          value={editForm.address}
                          onChange={(e) =>
                            handleFormChange("address", e.target.value)
                          }
                          className={inputClass}
                          placeholder="Student's address"
                        />
                      </FormField>
                    </div>
                  </div>
                </div>

                <div className="border-t" />

                {/* GUARDIAN INFORMATION */}

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-800">
                    Guardian Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">

                    <FormField label="Guardian Name">
                      <input
                        type="text"
                        value={editForm.guardianName}
                        onChange={(e) =>
                          handleFormChange("guardianName", e.target.value)
                        }
                        className={inputClass}
                        placeholder="Guardian's name"
                      />
                    </FormField>

                    <FormField label="Guardian Phone">
                      <input
                        type="tel"
                        value={editForm.guardianPhone}
                        onChange={(e) =>
                          handleFormChange("guardianPhone", e.target.value)
                        }
                        className={inputClass}
                        placeholder="Guardian's phone number"
                      />
                    </FormField>
                  </div>
                </div>

                <div className="border-t" />

                {/* NOTES */}

                <div>
                  <FormField label="Notes">
                    <textarea
                      rows={3}
                      value={editForm.notes}
                      onChange={(e) =>
                        handleFormChange("notes", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Additional information about the student..."
                    />
                  </FormField>
                </div>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex flex-col-reverse gap-2 border-t bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const FormField = ({ label, required = false, children }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const InfoRow = ({ label, value, icon, capitalize = false }) => (
  <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:items-start sm:justify-between">
    <span className="text-sm text-gray-500">{label}</span>

    <span
      className={`flex items-center gap-2 text-sm font-medium text-gray-800 sm:max-w-[65%] sm:text-right ${
        capitalize ? "capitalize" : ""
      }`}
    >
      {icon}
      {value || "—"}
    </span>
  </div>
);

const InfoBlock = ({ label, value }) => (
  <div className="rounded-lg bg-gray-50 p-4">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="mt-1 font-semibold text-gray-900">
      {value || "—"}
    </p>
  </div>
);

export default StudentProfileDetails;
