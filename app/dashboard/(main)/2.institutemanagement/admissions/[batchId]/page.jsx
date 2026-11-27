
"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Search,
  X,
  Loader2,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ArrowRightLeft,
  UserCog,
  History,
  Ban,
  UserRound,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// HELPERS
// ============================================================

const INACTIVE_STATUSES = [
  "promoted",
  "completed",
  "withdrawn",
  "transferred",
  "cancelled",
  "canceled",
];

const getId = (item) =>
  String(item?.id || item?._id || item?.data?.id || item?.data?._id || "");

const getStatus = (enrollment) =>
  String(enrollment?.data?.status || "active").toLowerCase().trim();

const isCurrentEnrollment = (enrollment) =>
  !INACTIVE_STATUSES.includes(getStatus(enrollment));

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getStatusStyle = (status) => {
  switch (String(status || "active").toLowerCase()) {
    case "active":
    case "enrolled":
      return "bg-green-50 text-green-700";
    case "promoted":
      return "bg-blue-50 text-blue-700";
    case "completed":
      return "bg-purple-50 text-purple-700";
    case "withdrawn":
    case "cancelled":
    case "canceled":
      return "bg-red-50 text-red-700";
    case "transferred":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-zinc-100 text-zinc-600";
  }
};

const getCreatedAssetId = (result) =>
  String(
    result?.id ||
      result?._id ||
      result?.asset?.id ||
      result?.asset?._id ||
      result?.data?.id ||
      result?.data?._id ||
      ""
  );

// ============================================================
// COMPONENT
// ============================================================

const ManageBatch = () => {
  const params = useParams();
  const router = useRouter();

  const batchId = params?.batchId || params?.id;

  // Add student modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Student management modal
  const [manageEnrollment, setManageEnrollment] = useState(null);
  const [managementAction, setManagementAction] = useState(null);

  // Promotion / transfer form
  const [destinationClassId, setDestinationClassId] = useState("");
  const [destinationBatchId, setDestinationBatchId] = useState("");
  const [actionDate, setActionDate] = useState(getLocalDate());
  const [actionReason, setActionReason] = useState("");

  // General state
  const [enrollmentError, setEnrollmentError] = useState("");
  const [pageActionError, setPageActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // ============================================================
  // FETCH DATA
  // ============================================================

  const {
    assets: batchRecords,
    loading: batchLoading,
    error: batchError,
  } = useAssets({
    type: "batches",
  });

  const {
    assets: students,
    loading: studentsLoading,
    error: studentsError,
  } = useAssets({
    type: "student",
  });

  const {
    assets: classRecords,
    loading: classesLoading,
  } = useAssets({
    type: "class",
  });

  const {
    assets: allEnrollments,
    loading: enrollmentsLoading,
    error: enrollmentsError,
    createAsset: createEnrollment,
    updateAsset: updateEnrollment,
    getAssets: refreshEnrollments,
  } = useAssets({
    type: "admissions",
  });

  // ============================================================
  // CURRENT BATCH
  // ============================================================

  const batch = useMemo(
    () =>
      batchRecords.find((item) => getId(item) === String(batchId)) || null,
    [batchRecords, batchId]
  );

  // ============================================================
  // THIS BATCH'S ENROLLMENT HISTORY
  // ============================================================

  const batchEnrollments = useMemo(
    () =>
      allEnrollments.filter(
        (enrollment) =>
          String(enrollment.data?.batchId) === String(batchId)
      ),
    [allEnrollments, batchId]
  );

  const currentEnrollments = useMemo(
    () => batchEnrollments.filter(isCurrentEnrollment),
    [batchEnrollments]
  );

  // ============================================================
  // STUDENT LOOKUP
  // ============================================================

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  const enrolledStudents = useMemo(
    () =>
      batchEnrollments
        .map((enrollment) => ({
          ...enrollment,
          student: studentById.get(String(enrollment.data?.studentId)),
        }))
        .filter((enrollment) => enrollment.student),
    [batchEnrollments, studentById]
  );

  // ============================================================
  // AVAILABLE STUDENTS
  // ============================================================

  const availableStudents = useMemo(() => {
    const search = studentSearch.toLowerCase().trim();

    return students.filter((student) => {
      const studentId = getId(student);
      const data = student.data || {};

      const alreadyInThisBatch = batchEnrollments.some(
        (enrollment) =>
          String(enrollment.data?.studentId) === studentId &&
          isCurrentEnrollment(enrollment)
      );

      if (alreadyInThisBatch) return false;

      const hasOtherActiveEnrollment = allEnrollments.some(
        (enrollment) =>
          String(enrollment.data?.studentId) === studentId &&
          isCurrentEnrollment(enrollment)
      );

      if (hasOtherActiveEnrollment) return false;

      if (
        data.status &&
        String(data.status).toLowerCase() !== "active"
      ) {
        return false;
      }

      if (!search) return true;

      return [
        data.name,
        data.studentId,
        data.guardianName,
        data.guardianPhone,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(search)
        );
    });
  }, [students, batchEnrollments, allEnrollments, studentSearch]);

  // ============================================================
  // STUDENT'S COMPLETE ENROLLMENT HISTORY
  // ============================================================

  const selectedStudentHistory = useMemo(() => {
    if (!manageEnrollment) return [];

    const studentId = String(manageEnrollment.data?.studentId);

    return allEnrollments
      .filter(
        (enrollment) =>
          String(enrollment.data?.studentId) === studentId
      )
      .sort((a, b) => {
        const dateA = a.data?.admissionDate || "";
        const dateB = b.data?.admissionDate || "";
        return dateB.localeCompare(dateA);
      });
  }, [manageEnrollment, allEnrollments]);

  // ============================================================
  // DESTINATION OPTIONS
  // ============================================================

  const destinationBatches = useMemo(() => {
    if (!destinationClassId) return [];

    return batchRecords.filter((item) => {
      const data = item.data || {};

      return (
        String(data.classId) === String(destinationClassId) &&
        !["inactive", "cancelled", "completed"].includes(
          String(data.status || "active").toLowerCase()
        )
      );
    });
  }, [batchRecords, destinationClassId]);

  const getClassName = (classId) => {
    const record = classRecords.find(
      (item) => getId(item) === String(classId)
    );

    return (
      record?.data?.className ||
      record?.data?.name ||
      record?.data?.title ||
      "Unknown class"
    );
  };

  // ============================================================
  // OVERALL STUDENT STATUS
  // ============================================================

  const getStudentOverallStatus = (studentId) => {
    const records = allEnrollments.filter(
      (enrollment) =>
        String(enrollment.data?.studentId) === String(studentId)
    );

    if (records.some(isCurrentEnrollment)) return "Enrolled";

    const hasCompletedEnrollment = records.some(
      (enrollment) => getStatus(enrollment) === "completed"
    );

    const hasPromotedEnrollment = records.some(
      (enrollment) => getStatus(enrollment) === "promoted"
    );

    if (hasCompletedEnrollment || hasPromotedEnrollment) {
      return "Not currently enrolled";
    }

    if (records.length > 0) return "Withdrawn";

    return "Not enrolled";
  };

  // ============================================================
  // ENROLL STUDENT
  // ============================================================

  const handleEnrollStudent = async (student) => {
    if (!batch || !student || isProcessing) return;

    const studentId = getId(student);

    const hasActiveEnrollment = allEnrollments.some(
      (enrollment) =>
        String(enrollment.data?.studentId) === studentId &&
        isCurrentEnrollment(enrollment)
    );

    if (hasActiveEnrollment) {
      setEnrollmentError(
        "This student already has an active enrollment. Open Manage from their current batch to promote or transfer them."
      );
      return;
    }

    try {
      setIsProcessing(true);
      setSelectedStudent(student);
      setEnrollmentError("");

      await createEnrollment({
        type: "admissions",
        businessType: "madrasa",
        data: {
          batchId: getId(batch),
          batchName: batch.data?.batchName || "",
          classId: batch.data?.classId || "",
          className: batch.data?.className || "",
          studentId,
          studentName: student.data?.name || "",
          admissionDate: getLocalDate(),
          status: "active",
          notes: "",
        },
      });

      await refreshEnrollments();

      setSelectedStudent(null);
      setStudentSearch("");
      setShowAddModal(false);
    } catch (error) {
      console.error("Enrollment failed:", error);

      setEnrollmentError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to enroll student."
      );

      setSelectedStudent(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // OPEN / CLOSE MANAGEMENT MODAL
  // ============================================================

  const openManageModal = (enrollment) => {
    setManageEnrollment(enrollment);
    setManagementAction(null);
    setDestinationClassId("");
    setDestinationBatchId("");
    setActionDate(getLocalDate());
    setActionReason("");
    setPageActionError("");
    setActionSuccess("");
  };

  const closeManageModal = useCallback(() => {
    if (isProcessing) return;

    setManageEnrollment(null);
    setManagementAction(null);
    setDestinationClassId("");
    setDestinationBatchId("");
    setActionReason("");
    setPageActionError("");
    setActionSuccess("");
  }, [isProcessing]);

  const closeAddModal = useCallback(() => {
    if (isProcessing) return;

    setShowAddModal(false);
    setStudentSearch("");
    setEnrollmentError("");
    setSelectedStudent(null);
  }, [isProcessing]);

  // ============================================================
  // COMPLETE / WITHDRAW
  // ============================================================

  const handleCloseEnrollment = async (status) => {
    if (!manageEnrollment || isProcessing) return;

    if (!["completed", "withdrawn"].includes(status)) return;

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      const today = actionDate || getLocalDate();

      await updateEnrollment(getId(manageEnrollment), {
        type: "admissions",
        businessType: "madrasa",
        data: {
          ...manageEnrollment.data,
          status,
          exitDate: today,
          exitReason: actionReason || status,
        },
      });

      await refreshEnrollments();

      setManageEnrollment(null);
      setManagementAction(null);

      setActionSuccess(
        status === "completed"
          ? "Enrollment marked as completed."
          : "Student withdrawn successfully."
      );
    } catch (error) {
      console.error("Enrollment update failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not update enrollment."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // PROMOTE / TRANSFER
  // ============================================================

  const handlePromoteOrTransfer = async () => {
    if (!manageEnrollment || !destinationBatchId || isProcessing) {
      return;
    }

    const destinationBatch = batchRecords.find(
      (item) => getId(item) === String(destinationBatchId)
    );

    if (!destinationBatch) {
      setPageActionError("Please select a valid destination batch.");
      return;
    }

    const oldData = manageEnrollment.data || {};
    const destinationData = destinationBatch.data || {};

    if (getId(destinationBatch) === String(oldData.batchId)) {
      setPageActionError(
        "The destination batch must be different from the current batch."
      );
      return;
    }

    const studentId = String(oldData.studentId);

    const duplicateEnrollment = allEnrollments.some(
      (enrollment) =>
        String(enrollment.data?.studentId) === studentId &&
        String(enrollment.data?.batchId) === getId(destinationBatch) &&
        isCurrentEnrollment(enrollment)
    );

    if (duplicateEnrollment) {
      setPageActionError(
        "This student is already actively enrolled in the selected batch."
      );
      return;
    }

    const currentClassId = String(oldData.classId || "");
    const nextClassId = String(destinationData.classId || "");

    const isPromotion = currentClassId !== nextClassId;
    const newStatus = isPromotion ? "promoted" : "transferred";
    const today = actionDate || getLocalDate();

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      // 1. Create destination enrollment.
      const newEnrollment = await createEnrollment({
        type: "admissions",
        businessType: "madrasa",
        data: {
          batchId: getId(destinationBatch),
          batchName: destinationData.batchName || "",
          classId: nextClassId,
          className: destinationData.className || "",
          studentId,
          studentName: oldData.studentName || "",
          admissionDate: today,
          status: "active",
          notes: isPromotion
            ? "Promoted from previous class."
            : "Transferred from previous batch.",
          previousEnrollmentId: getId(manageEnrollment),
          previousBatchId: String(oldData.batchId || ""),
          previousClassId: currentClassId,
        },
      });

      // 2. Update old enrollment.
      try {
        await updateEnrollment(getId(manageEnrollment), {
          type: "admissions",
          businessType: "madrasa",
          data: {
            ...oldData,
            status: newStatus,
            exitDate: today,
            exitReason: actionReason || newStatus,
            nextEnrollmentId: getCreatedAssetId(newEnrollment),
            nextBatchId: getId(destinationBatch),
            nextBatchName: destinationData.batchName || "",
            nextClassId,
            nextClassName: destinationData.className || "",
          },
        });

        await refreshEnrollments();

        setManageEnrollment(null);
        setManagementAction(null);

        setActionSuccess(
          isPromotion
            ? "Student promoted successfully. Previous enrollment history has been preserved."
            : "Student transferred successfully. Previous enrollment history has been preserved."
        );
      } catch (updateError) {
        console.error(
          "New enrollment created, but previous enrollment update failed:",
          updateError
        );

        await refreshEnrollments();

        setPageActionError(
          "The new enrollment was created, but the previous enrollment could not be updated. Please refresh and check both records before taking further action."
        );
      }
    } catch (error) {
      console.error("Promotion / transfer failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not promote or transfer student."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // KEYBOARD / ESCAPE
  // ============================================================

  useEffect(() => {
    const isAnyModalOpen = showAddModal || Boolean(manageEnrollment);

    if (!isAnyModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isProcessing) {
        if (manageEnrollment) {
          closeManageModal();
        } else {
          closeAddModal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    showAddModal,
    manageEnrollment,
    isProcessing,
    closeManageModal,
    closeAddModal,
  ]);

  // ============================================================
  // LOADING / ERROR
  // ============================================================

  if (batchLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  if (batchError || !batch) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <button
          onClick={() => router.back()}
          className="mb-5 flex items-center gap-2 text-sm text-zinc-600"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-600">
          {batchError?.message || "Batch not found."}
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}

        <div>
          <button
            onClick={() => router.back()}
            className="mb-4 flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft size={15} />
            Back to Class Admission
          </button>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
                <BookOpen size={14} />
                {batch.data?.className || "Class"}
                <span>/</span>
                {batch.data?.batchCode || ""}
              </div>

              <h1 className="text-2xl font-bold text-zinc-950">
                {batch.data?.batchName || "Manage Batch"}
              </h1>

              <p className="mt-1 text-xs text-zinc-500">
                Manage enrolled students and preserve their enrollment history.
              </p>
            </div>

            <button
              onClick={() => {
                setEnrollmentError("");
                setShowAddModal(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <UserPlus size={15} />
              Enroll Existing Students
            </button>
          </div>
        </div>

        {/* FEEDBACK */}

        {actionSuccess && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800">
            <CheckCircle2 size={15} />
            {actionSuccess}
            <button onClick={() => setActionSuccess("")} className="ml-auto">
              <X size={14} />
            </button>
          </div>
        )}

        {pageActionError && !manageEnrollment && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} />
            {pageActionError}
            <button onClick={() => setPageActionError("")} className="ml-auto">
              <X size={14} />
            </button>
          </div>
        )}

        {/* BATCH INFORMATION */}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <p className="text-xs text-zinc-500">Currently Enrolled</p>
            <p className="mt-2 text-2xl font-bold text-zinc-950">
              {currentEnrollments.length}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Active students</p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <p className="text-xs text-zinc-500">Total Batch History</p>
            <p className="mt-2 text-2xl font-bold text-zinc-950">
              {batchEnrollments.length}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              Including former students
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <p className="text-xs text-zinc-500">Maximum Capacity</p>
            <p className="mt-2 text-2xl font-bold text-zinc-950">
              {batch.data?.capacity || "Unlimited"}
            </p>
          </div>
        </div>

        {/* BATCH DETAILS */}

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-zinc-900">
            Batch Details
          </h2>

          <div className="grid gap-4 text-xs sm:grid-cols-3">
            <div>
              <p className="text-zinc-400">Assigned Teacher</p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.instructor || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-zinc-400">Start Date</p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.startDate || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-zinc-400">Schedule</p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.schedule || "Not specified"}
              </p>
            </div>
          </div>
        </div>

        {/* STUDENT HISTORY */}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 p-5">
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                Batch Students & History
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Former students remain here after promotion, completion or withdrawal.
              </p>
            </div>

            <Users size={20} className="text-zinc-400" />
          </div>

          {enrollmentsLoading || studentsLoading ? (
            <div className="flex items-center justify-center gap-2 p-10 text-xs text-zinc-500">
              <Loader2 size={16} className="animate-spin" />
              Loading student history...
            </div>
          ) : enrollmentsError || studentsError ? (
            <div className="p-6 text-xs text-red-600">
              Failed to load enrollment or student records.
            </div>
          ) : enrolledStudents.length === 0 ? (
            <div className="p-10 text-center">
              <Users size={28} className="mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-semibold text-zinc-700">
                No students in this batch yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Enroll existing student profiles to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student ID</th>
                    <th className="px-5 py-3 font-semibold">Student Name</th>
                    <th className="px-5 py-3 font-semibold">Guardian</th>
                    <th className="px-5 py-3 font-semibold">Guardian Phone</th>
                    <th className="px-5 py-3 font-semibold">Admission Date</th>
                    <th className="px-5 py-3 font-semibold">Enrollment Status</th>
                    <th className="px-5 py-3 font-semibold">Overall Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-100">
                  {enrolledStudents.map((enrollment) => {
                    const student = enrollment.student;
                    const data = student.data || {};
                    const status = getStatus(enrollment);
                    const studentProfileId = getId(student);

                    return (
                      <tr
                        key={getId(enrollment)}
                        className="hover:bg-zinc-50"
                      >
                        <td className="px-5 py-4">
                          {data.studentId || "—"}
                        </td>

                        <td className="px-5 py-4 font-semibold text-zinc-900">
                          {data.name || enrollment.data?.studentName || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {data.guardianName || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {data.guardianPhone || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {enrollment.data?.admissionDate || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-[11px] font-medium text-zinc-600">
                            {getStudentOverallStatus(studentProfileId)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                router.push(
                                  `/dashboard/2.institutemanagement/studentprofiles/${studentProfileId}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
                            >
                              <UserRound size={13} />
                              View Profile
                            </button>

                            <button
                              onClick={() => openManageModal(enrollment)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-[11px] font-semibold text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                            >
                              <UserCog size={13} />
                              Manage
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          ENROLL EXISTING STUDENTS MODAL
      ======================================================== */}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-sm"
          onClick={closeAddModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 p-5">
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  Enroll Existing Students
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Students with an existing active enrollment must be managed from their current batch.
                </p>
              </div>

              <button
                onClick={closeAddModal}
                disabled={isProcessing}
                aria-label="Close"
              >
                <X size={19} className="text-zinc-400" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              {enrollmentError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {enrollmentError}
                </div>
              )}

              <div className="relative mb-4">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                  placeholder="Search student name, ID or guardian..."
                  className="w-full rounded-lg border border-zinc-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-zinc-900"
                />
              </div>

              {availableStudents.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">
                  No available students found.
                </div>
              ) : (
                <div className="space-y-2">
                  {availableStudents.map((student) => {
                    const data = student.data || {};
                    const isAdding = getId(selectedStudent) === getId(student);

                    return (
                      <div
                        key={getId(student)}
                        className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-900">
                            {data.name || "Unnamed Student"}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            ID: {data.studentId || "—"}
                            {" · "}
                            Guardian: {data.guardianName || "—"}
                          </p>
                        </div>

                        <button
                          disabled={isProcessing}
                          onClick={() => handleEnrollStudent(student)}
                          className="shrink-0 rounded-lg bg-zinc-950 px-3 py-2 text-[11px] font-semibold text-white disabled:opacity-50"
                        >
                          {isAdding ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            "Enroll"
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          STUDENT MANAGEMENT MODAL
      ======================================================== */}

      {manageEnrollment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          onClick={closeManageModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-zinc-100 p-5">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs text-zinc-500">
                  <UserCog size={14} />
                  Student Management
                </div>

                <h2 className="text-lg font-bold text-zinc-950">
                  {manageEnrollment.data?.studentName ||
                    manageEnrollment.student?.data?.name ||
                    "Student"}
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Manage enrollment, movement and student history.
                </p>
              </div>

              <button
                onClick={closeManageModal}
                disabled={isProcessing}
                aria-label="Close"
                className="rounded-lg p-2 hover:bg-zinc-100"
              >
                <X size={19} className="text-zinc-500" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-5">
              {/* ERRORS */}

              {pageActionError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {pageActionError}
                </div>
              )}

              {/* CURRENT ENROLLMENT */}

              <section>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-500">
                  Selected Enrollment
                </h3>

                <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] text-zinc-400">Class</p>
                    <p className="mt-1 text-xs font-semibold text-zinc-800">
                      {manageEnrollment.data?.className ||
                        getClassName(manageEnrollment.data?.classId)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-zinc-400">Batch</p>
                    <p className="mt-1 text-xs font-semibold text-zinc-800">
                      {manageEnrollment.data?.batchName || "Unknown batch"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-zinc-400">Admission Date</p>
                    <p className="mt-1 text-xs font-semibold text-zinc-800">
                      {manageEnrollment.data?.admissionDate || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-zinc-400">Enrollment Status</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(getStatus(manageEnrollment))}`}
                    >
                      {getStatus(manageEnrollment)}
                    </span>
                  </div>
                </div>
              </section>

              {/* ACTIONS */}

              {isCurrentEnrollment(manageEnrollment) && (
                <section>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-500">
                    Enrollment Actions
                  </h3>

                  {!managementAction ? (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <button
                        onClick={() => {
                          setManagementAction("move");
                          setPageActionError("");
                        }}
                        className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        <ArrowRightLeft size={19} className="text-blue-600" />
                        <span className="text-xs font-bold text-zinc-900">
                          Promote / Transfer
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          Move to another class or batch.
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setManagementAction("complete");
                          setActionDate(getLocalDate());
                          setPageActionError("");
                        }}
                        className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        <GraduationCap size={19} className="text-purple-600" />
                        <span className="text-xs font-bold text-zinc-900">
                          Complete
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          Mark the course as completed.
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setManagementAction("withdraw");
                          setActionDate(getLocalDate());
                          setPageActionError("");
                        }}
                        className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        <Ban size={19} className="text-red-600" />
                        <span className="text-xs font-bold text-zinc-900">
                          Withdraw
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          End this student's enrollment.
                        </span>
                      </button>
                    </div>
                  ) : managementAction === "move" ? (
                    <div className="space-y-4 rounded-xl border border-zinc-200 p-4">
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900">
                          Promote / Transfer Student
                        </h4>
                        <p className="mt-1 text-xs text-zinc-500">
                          Select where this student will continue studying.
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Destination Class
                        </label>

                        <select
                          value={destinationClassId}
                          onChange={(event) => {
                            setDestinationClassId(event.target.value);
                            setDestinationBatchId("");
                          }}
                          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                        >
                          <option value="">Select a class</option>

                          {classRecords.map((record) => (
                            <option key={getId(record)} value={getId(record)}>
                              {record.data?.className ||
                                record.data?.name ||
                                record.data?.title ||
                                "Unnamed class"}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Destination Batch
                        </label>

                        <select
                          value={destinationBatchId}
                          onChange={(event) =>
                            setDestinationBatchId(event.target.value)
                          }
                          disabled={!destinationClassId}
                          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900 disabled:bg-zinc-100"
                        >
                          <option value="">
                            {destinationClassId
                              ? "Select a batch"
                              : "Select a class first"}
                          </option>

                          {destinationBatches.map((record) => (
                            <option key={getId(record)} value={getId(record)}>
                              {record.data?.batchName || "Unnamed batch"}
                              {record.data?.batchCode
                                ? ` (${record.data.batchCode})`
                                : ""}
                            </option>
                          ))}
                        </select>

                        {destinationClassId &&
                          destinationBatches.length === 0 && (
                            <p className="mt-1 text-[11px] text-amber-700">
                              No available batches found for this class.
                            </p>
                          )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Effective Date
                        </label>

                        <input
                          type="date"
                          value={actionDate}
                          onChange={(event) =>
                            setActionDate(event.target.value)
                          }
                          className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Notes (Optional)
                        </label>

                        <textarea
                          value={actionReason}
                          onChange={(event) =>
                            setActionReason(event.target.value)
                          }
                          rows={2}
                          placeholder="Add a reason or note..."
                          className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                        />
                      </div>

                      {destinationClassId && (
                        <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                          {String(destinationClassId) !==
                          String(manageEnrollment.data?.classId || "")
                            ? "This will be recorded as a promotion."
                            : "This will be recorded as a transfer to another batch in the same class."}
                        </div>
                      )}

                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          disabled={isProcessing}
                          onClick={() => {
                            setManagementAction(null);
                            setPageActionError("");
                          }}
                          className="rounded-lg border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700"
                        >
                          Back
                        </button>

                        <button
                          disabled={
                            isProcessing ||
                            !destinationBatchId ||
                            !actionDate
                          }
                          onClick={handlePromoteOrTransfer}
                          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}
                          Confirm Move
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-zinc-200 p-4">
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900">
                          {managementAction === "complete"
                            ? "Complete Enrollment"
                            : "Withdraw Student"}
                        </h4>

                        <p className="mt-1 text-xs text-zinc-500">
                          {managementAction === "complete"
                            ? "This will mark the student's current enrollment as completed."
                            : "This will end the student's current enrollment."}
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Effective Date
                        </label>

                        <input
                          type="date"
                          value={actionDate}
                          onChange={(event) =>
                            setActionDate(event.target.value)
                          }
                          className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                          Reason / Notes (Optional)
                        </label>

                        <textarea
                          value={actionReason}
                          onChange={(event) =>
                            setActionReason(event.target.value)
                          }
                          rows={2}
                          placeholder="Add a note..."
                          className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          disabled={isProcessing}
                          onClick={() => {
                            setManagementAction(null);
                            setPageActionError("");
                          }}
                          className="rounded-lg border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700"
                        >
                          Back
                        </button>

                        <button
                          disabled={isProcessing || !actionDate}
                          onClick={() =>
                            handleCloseEnrollment(
                              managementAction === "complete"
                                ? "completed"
                                : "withdrawn"
                            )
                          }
                          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50 ${
                            managementAction === "complete"
                              ? "bg-purple-700 hover:bg-purple-800"
                              : "bg-red-700 hover:bg-red-800"
                          }`}
                        >
                          {isProcessing && (
                            <Loader2 size={14} className="animate-spin" />
                          )}
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {!isCurrentEnrollment(manageEnrollment) && (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
                  This is a historical enrollment. It is preserved for records and can no longer be moved or changed through these actions.
                </div>
              )}

              {/* ENROLLMENT HISTORY */}

              <section>
                <div className="mb-3 flex items-center gap-2">
                  <History size={15} className="text-zinc-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                    Complete Enrollment History
                  </h3>
                </div>

                {selectedStudentHistory.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No enrollment history found.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudentHistory.map((record) => {
                      const data = record.data || {};
                      const isSelected =
                        getId(record) === getId(manageEnrollment);

                      return (
                        <div
                          key={getId(record)}
                          className={`rounded-lg border p-3 ${
                            isSelected
                              ? "border-zinc-400 bg-zinc-50"
                              : "border-zinc-200 bg-white"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-zinc-900">
                                {data.className || "Unknown class"}
                                {" — "}
                                {data.batchName || "Unknown batch"}
                              </p>

                              <p className="mt-1 text-[11px] text-zinc-500">
                                Admission: {data.admissionDate || "—"}
                                {data.exitDate
                                  ? ` · Exit: ${data.exitDate}`
                                  : ""}
                              </p>

                              {data.exitReason && (
                                <p className="mt-1 text-[11px] text-zinc-500">
                                  Reason: {data.exitReason}
                                </p>
                              )}
                            </div>

                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(data.status)}`}
                            >
                              {data.status || "active"}
                            </span>
                          </div>

                          {data.nextBatchName && (
                            <p className="mt-2 text-[11px] text-blue-700">
                              Moved to: {data.nextClassName || "Class"} — {data.nextBatchName}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-4">
              <p className="text-[11px] text-zinc-400">
                Enrollment records are retained for history.
              </p>

              <button
                onClick={closeManageModal}
                disabled={isProcessing}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ManageBatch;
