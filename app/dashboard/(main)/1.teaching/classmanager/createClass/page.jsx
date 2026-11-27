
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import useAssets from "@/API/useAssets";

import {
  School,
  ArrowLeft,
  BookOpen,
  Loader2,
  AlertCircle,
} from "lucide-react";

// ============================================================
// PROGRAMME LEVEL DEFINITIONS
//
// These define the available levels for each programme.
// They do NOT determine which programmes the institute offers.
// That comes from institute_profile.programmes.
// ============================================================

const PROGRAMME_LEVELS = {
  qawmi: [
    { label: "Ibtidai 1", value: "ibtidai_1", title: "Kitab - Ibtidai 1", code: "QI1" },
    { label: "Ibtidai 2", value: "ibtidai_2", title: "Kitab - Ibtidai 2", code: "QI2" },
    { label: "Ibtidai 3", value: "ibtidai_3", title: "Kitab - Ibtidai 3", code: "QI3" },
    { label: "Ibtidai 4", value: "ibtidai_4", title: "Kitab - Ibtidai 4", code: "QI4" },
    { label: "Ibtidai 5", value: "ibtidai_5", title: "Kitab - Ibtidai 5", code: "QI5" },
    { label: "Mutawassitah 1", value: "mutawassitah_1", title: "Mutawassitah 1", code: "QM1" },
    { label: "Mutawassitah 2", value: "mutawassitah_2", title: "Mutawassitah 2", code: "QM2" },
    { label: "Mutawassitah 3", value: "mutawassitah_3", title: "Mutawassitah 3", code: "QM3" },
    { label: "Mutawassitah 4", value: "mutawassitah_4", title: "Mutawassitah 4", code: "QM4" },
    { label: "Sanabia Ulya 1", value: "sanabia_1", title: "Sanabia Ulya 1", code: "QS1" },
    { label: "Sanabia Ulya 2", value: "sanabia_2", title: "Sanabia Ulya 2", code: "QS2" },
    { label: "Fazilat", value: "fazilat", title: "Fazilat", code: "QF" },
    { label: "Takmil", value: "takmil", title: "Takmil", code: "QT" },
  ],

  alia: [
    ...[1, 2, 3, 4, 5].map((n) => ({
      label: `Ebtedayi ${n}`,
      value: `ebtedayi_${n}`,
      title: `Ebtedayi ${n}`,
      code: `AE${n}`,
    })),

    ...[6, 7, 8, 9, 10].map((n) => ({
      label: `Dakhil ${n}`,
      value: `dakhil_${n}`,
      title: `Dakhil ${n}`,
      code: `AD${n}`,
    })),

    ...[11, 12].map((n) => ({
      label: `Alim ${n}`,
      value: `alim_${n}`,
      title: `Alim ${n}`,
      code: `AA${n}`,
    })),

    { label: "Fazil", value: "fazil", title: "Fazil", code: "AF" },
    { label: "Kamil", value: "kamil", title: "Kamil", code: "AK" },
  ],

  hifz: [
    { label: "Hifz - Beginner", value: "hifz_beginner", title: "Hifz - Beginner", code: "HB" },
    { label: "Hifz - Intermediate", value: "hifz_intermediate", title: "Hifz - Intermediate", code: "HI" },
    { label: "Hifz - Advanced", value: "hifz_advanced", title: "Hifz - Advanced", code: "HA" },
    { label: "Hifz - Completion", value: "hifz_completion", title: "Hifz - Completion", code: "HC" },
    { label: "Dawr / Revision", value: "dawr", title: "Hifz - Dawr / Revision", code: "HD" },
  ],

  nazera: [
    { label: "Nazera - Level 1", value: "nazera_1", title: "Nazera - Level 1", code: "N1" },
    { label: "Nazera - Level 2", value: "nazera_2", title: "Nazera - Level 2", code: "N2" },
    { label: "Nazera - Tajweed", value: "nazera_tajweed", title: "Nazera - Tajweed", code: "NT" },
  ],

  noorani: [
    { label: "Qaida", value: "qaida", title: "Qaida", code: "QDA" },
    { label: "Noorani - Level 1", value: "noorani_1", title: "Noorani - Level 1", code: "NO1" },
    { label: "Noorani - Level 2", value: "noorani_2", title: "Noorani - Level 2", code: "NO2" },
    { label: "Ampara", value: "ampara", title: "Ampara", code: "AMP" },
  ],

  general: [
    { label: "Play Group", value: "play_group", title: "Play Group", code: "PG" },
    { label: "Nursery", value: "nursery", title: "Nursery", code: "NUR" },
    { label: "Kindergarten", value: "kg", title: "Kindergarten", code: "KG" },

    ...Array.from({ length: 12 }, (_, i) => ({
      label: `Grade ${i + 1}`,
      value: `grade_${i + 1}`,
      title: `Grade ${i + 1}`,
      code: `G${i + 1}`,
    })),
  ],
};

// ============================================================
// PROGRAMME LABELS
// Used only to display known programme names.
// Availability comes from the institute profile.
// ============================================================

const PROGRAMME_LABELS = {
  qawmi: "Qawmi Madrasa (Kitab)",
  alia: "Alia Madrasa",
  hifz: "Hifz-ul-Quran",
  nazera: "Nazera Quran",
  noorani: "Noorani / Qaida",
  general: "General Education",
};

// ============================================================
// HELPERS
// ============================================================

const normalizeProgramme = (programme) => {
  if (!programme) return null;

  const rawValue =
    typeof programme === "object"
      ? programme.value || programme.name || programme.label
      : programme;

  if (!rawValue) return null;

  const normalized = String(rawValue)
    .trim()
    .toLowerCase()
    .replace(/[\s/-]+/g, "_");

  const aliases = {
    "qawmi_madrasa_(kitab)": "qawmi",
    qawmi_madrasa: "qawmi",
    qawmi_kitab: "qawmi",
    "alia_madrasa": "alia",
    hifz_ul_quran: "hifz",
    hifzul_quran: "hifz",
    nazera_quran: "nazera",
    noorani_qaida: "noorani",
    noorani_qaida: "noorani",
    general_education: "general",
  };

  const value = aliases[normalized] || normalized;

  const customLabel =
    typeof programme === "object"
      ? programme.label || programme.name
      : null;

  return {
    value,
    label:
      customLabel ||
      PROGRAMME_LABELS[value] ||
      String(rawValue),
  };
};

const getId = (item) =>
  String(item?.id || item?._id || "");

// ============================================================
// CLASS FORM CONFIGURATION
// ============================================================

const CLASS_FORM_FIELDS = [
  {
    name: "category",
    label: "Programme Type",
    type: "select",
    required: true,
    options: [],
  },
  {
    name: "grade",
    label: "Level / Class",
    type: "text",
    required: true,
  },
  {
    name: "title",
    label: "Class Name",
    type: "text",
    required: true,
  },
  {
    name: "code",
    label: "Class Code",
    type: "text",
    required: true,
  },
  {
    name: "status",
    label: "Class Status",
    type: "select",
    required: true,
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
    ],
  },
  {
    name: "description",
    label: "Class Description",
    type: "textarea",
    required: false,
    placeholder: "Optional class details or notes...",
    rows: 3,
  },
];

// ============================================================
// PAGE COMPONENT
// ============================================================

const CreateClass = () => {
  const router = useRouter();

  const [selectedProgramme, setSelectedProgramme] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");

  // Fetch the institute's business profile.
  const {
    assets: profileAssets,
    loading: profileLoading,
    error: profileError,
  } = useAssets({
    type: "institute_profile",
  });

  // This assumes useAssets returns the current user's/tenant's
  // profile records, consistent with the existing profile page.
  const instituteProfile = useMemo(
    () => profileAssets?.[0] || null,
    [profileAssets]
  );

  const profileData = instituteProfile?.data || {};

  // Only programmes enabled in the institute profile appear here.
  const availableProgrammes = useMemo(() => {
    const savedProgrammes = Array.isArray(profileData.programmes)
      ? profileData.programmes
      : [];

    return savedProgrammes
      .map(normalizeProgramme)
      .filter(
        (programme, index, array) =>
          programme &&
          array.findIndex(
            (item) => item.value === programme.value
          ) === index
      );
  }, [profileData.programmes]);

  const availableLevels =
    PROGRAMME_LEVELS[selectedProgramme] || [];

  const gradeDetails = availableLevels.find(
    (grade) => grade.value === selectedGrade
  );

  // ----------------------------------------------------------
  // PROGRAMME SELECTION
  // ----------------------------------------------------------

  const handleProgrammeChange = (value) => {
    setSelectedProgramme(value);
    setSelectedGrade("");
  };

  // ----------------------------------------------------------
  // FORM FIELDS
  // ----------------------------------------------------------

  const populatedFormFields = useMemo(
    () =>
      CLASS_FORM_FIELDS.map((field) => {
        switch (field.name) {
          case "category":
            return {
              ...field,
              options: availableProgrammes.map((programme) => ({
                label: programme.label,
                value: programme.value,
              })),
              defaultValue: selectedProgramme,
            };

          case "grade":
            return {
              ...field,
              defaultValue: gradeDetails?.value || "",
            };

          case "title":
            return {
              ...field,
              defaultValue: gradeDetails?.title || "",
            };

          case "code":
            return {
              ...field,
              defaultValue: gradeDetails?.code || "",
            };

          case "status":
            return {
              ...field,
              defaultValue: "active",
            };

          default:
            return field;
        }
      }),
    [availableProgrammes, selectedProgramme, gradeDetails]
  );

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        <span className="ml-2 text-xs text-zinc-500">
          Loading institute profile...
        </span>
      </div>
    );
  }

  // ----------------------------------------------------------
  // PROFILE ERROR
  // ----------------------------------------------------------

  if (profileError) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Could not load institute profile.
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {profileError?.message || "Please try again."}
          </p>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------
  // NO PROFILE / NO PROGRAMMES
  // ----------------------------------------------------------

  if (!instituteProfile || availableProgrammes.length === 0) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-3xl space-y-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-zinc-950"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="rounded-xl border border-amber-200 bg-white p-6">
            <AlertCircle
              size={24}
              className="mb-3 text-amber-600"
            />

            <h2 className="text-sm font-bold text-zinc-900">
              {instituteProfile
                ? "No programmes configured"
                : "Institute profile not found"}
            </h2>

            <p className="mt-2 text-xs leading-5 text-zinc-600">
              {instituteProfile
                ? "Please add the programmes your institute offers in Institute Profile before creating classes."
                : "Create your Institute Profile first. The available programmes will be loaded from that profile."}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/dashboard/2.institutemanagement/instituteprofile")
              }
              className="mt-4 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              Go to Institute Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-zinc-50 p-6">

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-zinc-500 transition hover:text-zinc-950"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Create New Class
            </h1>

            <p className="mt-0.5 text-xs text-zinc-500">
              Define a reusable academic level for {profileData.name || "your institute"}.
            </p>
          </div>
        </div>
      </div>

      {/* PROGRAMME SELECTION */}

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-zinc-900">
          1. Select Programme
        </h2>

        <p className="mb-4 text-xs text-zinc-500">
          These programmes are configured in your Institute Profile.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {availableProgrammes.map((programme) => (
            <button
              key={programme.value}
              type="button"
              onClick={() => handleProgrammeChange(programme.value)}
              className={`rounded-lg border p-4 text-left text-sm font-semibold transition ${
                selectedProgramme === programme.value
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400"
              }`}
            >
              {programme.label}
            </button>
          ))}
        </div>
      </div>

      {/* LEVEL SELECTION */}

      {selectedProgramme && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-sm font-bold text-zinc-900">
            2. Select Level
          </h2>

          <p className="mb-4 text-xs text-zinc-500">
            Choose the appropriate level within the selected programme.
          </p>

          {availableLevels.length > 0 ? (
            <>
              <select
                value={selectedGrade}
                onChange={(event) =>
                  setSelectedGrade(event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none focus:border-zinc-500"
              >
                <option value="">Choose a level...</option>

                {availableLevels.map((grade) => (
                  <option key={grade.value} value={grade.value}>
                    {grade.label}
                  </option>
                ))}
              </select>

              {gradeDetails && (
                <div className="mt-4 flex items-center justify-between rounded-lg bg-zinc-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      {gradeDetails.title}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Class code: {gradeDetails.code}
                    </p>
                  </div>

                  <span className="rounded-md bg-white px-3 py-2 text-xs font-bold text-zinc-700">
                    {gradeDetails.code}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
              No predefined levels are available for this programme yet.
              The level catalogue needs to be configured in this page.
            </div>
          )}
        </div>
      )}

      {/* CLASS DETAILS */}

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-zinc-900">
          3. Class Details
        </h2>

        <p className="mb-5 text-xs text-zinc-500">
          Review the generated class information and configure its status.
          Batch-specific details will be added when creating a batch.
        </p>

        {gradeDetails ? (
          <UniversalDataCollectionTemplate
            key={`${selectedProgramme}-${selectedGrade}`}
            title=""
            description=""
            type="class"
            business="madrasa"
            fields={populatedFormFields}
            onSuccessCallback={() => router.back()}
          />
        ) : (
          <div className="rounded-lg border border-dashed border-zinc-200 p-10 text-center">
            <BookOpen
              size={30}
              className="mx-auto mb-3 text-zinc-400"
            />

            <p className="text-sm font-medium text-zinc-700">
              Select a programme and level to continue
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              The class name and code will be generated from your selection.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateClass;
