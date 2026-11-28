
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import {
  School,
  Building2,
  Phone,
  Mail,
  MapPin,
  User,
  CalendarDays,
  Globe,
  Edit3,
  Plus,
  Loader2,
  AlertCircle,
  RefreshCw,
  BookOpen,
  ShieldCheck,
  ImageOff,
  AtSign,
} from "lucide-react";

import { auth } from "@/Auth/lib/firebase";
import useAssets from "@/API/useAssets";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";

/* ============================================================
   CONSTANTS
============================================================ */

const DEFAULT_INSTITUTE_TYPE = "school";
const PROFILE_ASSET_TYPE = "institute_profile";

const INSTITUTE_TYPES = [
  { label: "School (Primary / Secondary)", value: "school" },
  { label: "Madrasa (Qawmi / Alia / Hifz)", value: "madrasa" },
  { label: "College (Higher Secondary / Degree)", value: "college" },
  { label: "School & College", value: "school_and_college" },
  { label: "Technical & Vocational Institute", value: "technical" },
];

const PROGRAMMES = [
  { label: "Pre-Primary / Kindergarten", value: "pre_primary" },
  { label: "Primary Education (Class 1–5)", value: "primary" },
  { label: "Junior Secondary (Class 6–8)", value: "junior_secondary" },
  { label: "Secondary / SSC (Class 9–10)", value: "secondary" },
  { label: "Higher Secondary / HSC (Class 11–12)", value: "higher_secondary" },

  { label: "SSC Vocational", value: "ssc_vocational" },
  { label: "HSC Vocational / BM", value: "hsc_vocational" },
  { label: "Diploma in Engineering / Technical", value: "diploma" },
  { label: "Short Trade / Skill Course", value: "short_course" },

  { label: "Qawmi Madrasa (Kitab)", value: "qawmi" },
  { label: "Alia Madrasa (Ebtedayee / Dakhil / Alim)", value: "alia" },
  { label: "Hifz-ul-Quran", value: "hifz" },
  { label: "Nazera Quran", value: "nazera" },
  { label: "Noorani / Qaida", value: "noorani" },
];

/* ============================================================
   FORM FIELDS
============================================================ */

const INSTITUTE_FIELDS = [
  {
    name: "name",
    label: "Institute Name",
    type: "text",
    required: true,
    placeholder: "New Populer High School",
  },
  {
    name: "handler",
    label: "Institute Handler",
    type: "text",
    required: true,
    placeholder: "newpopulerhighschool",
  },
  {
    name: "shortName",
    label: "Short Name",
    type: "text",
    placeholder: "Optional abbreviation",
  },
  {
    name: "instituteType",
    label: "Institute Type",
    type: "select",
    required: true,
    options: INSTITUTE_TYPES,
    defaultValue: DEFAULT_INSTITUTE_TYPE,
  },
  {
    name: "logo",
    label: "Institute Logo",
    type: "image",
    accept: "image/*",
  },
  {
    name: "registrationNumber",
    label: "EIIN / Registration Number",
    type: "text",
    placeholder: "e.g. EIIN, Board Code, or Registration Number",
  },
  {
    name: "establishedYear",
    label: "Established Year",
    type: "number",
    placeholder: "e.g. 1998",
  },

  // CONTACT
  {
    name: "phone",
    label: "Primary Phone",
    type: "tel",
    required: true,
    placeholder: "+880 1700-000000",
  },
  {
    name: "alternativePhone",
    label: "Alternative Phone",
    type: "tel",
    placeholder: "Optional contact number",
  },
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "institute@example.com",
  },
  {
    name: "website",
    label: "Website",
    type: "text",
    placeholder: "https://example.com",
  },

  // ADDRESS
  {
    name: "address.village",
    label: "Village / Area / Road",
    type: "text",
  },
  {
    name: "address.postOffice",
    label: "Post Office",
    type: "text",
  },
  {
    name: "address.upazila",
    label: "Upazila / Thana",
    type: "text",
  },
  {
    name: "address.district",
    label: "District",
    type: "text",
    required: true,
  },
  {
    name: "address.division",
    label: "Division",
    type: "text",
  },

  // ADMINISTRATION
  {
    name: "headName",
    label: "Head of Institute",
    type: "text",
    placeholder: "Principal / Headteacher / Muhtamim / Superintendent",
  },
  {
    name: "headDesignation",
    label: "Designation",
    type: "text",
    placeholder: "e.g. Principal, Headteacher, Muhtamim",
  },
  {
    name: "headPhone",
    label: "Head's Contact Number",
    type: "tel",
  },

  // ACADEMIC CONFIGURATION
  {
    name: "programmes",
    label: "Available Programmes",
    type: "multiselect",
    required: true,
    options: PROGRAMMES,
    placeholder: "Select the programmes offered by this institute",
  },
  {
    name: "academicSettings.currentAcademicYear",
    label: "Current Academic Year",
    type: "text",
    placeholder: "e.g. 2026 or 2026-2027",
  },
  {
    name: "academicSettings.academicYearStart",
    label: "Academic Year Start",
    type: "text",
    placeholder: "e.g. January or July",
  },
  {
    name: "academicSettings.academicYearEnd",
    label: "Academic Year End",
    type: "text",
    placeholder: "e.g. December or June",
  },

  // OTHER
  {
    name: "description",
    label: "About the Institute",
    type: "textarea",
    placeholder: "Brief description of the institute...",
    rows: 4,
  },
];

/* ============================================================
   HELPERS
============================================================ */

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

const getAssetId = (asset) =>
  asset?.id || asset?._id || asset?.data?.id || null;

const getAssetData = (asset) =>
  asset?.data && typeof asset.data === "object"
    ? asset.data
    : asset || {};

const getProfileData = (asset) => {
  const data = getAssetData(asset);

  return {
    name: data.name || "",
    handler: (data.handler || "").toLowerCase(),
    shortName: data.shortName || "",
    instituteType: data.instituteType || DEFAULT_INSTITUTE_TYPE,
    logo: getImageUrl(data.logo),

    registrationNumber: data.registrationNumber || "",
    establishedYear: data.establishedYear || "",

    phone: data.phone || "",
    alternativePhone: data.alternativePhone || "",
    email: data.email || "",
    website: data.website || "",

    address: {
      village: data.address?.village || "",
      postOffice: data.address?.postOffice || "",
      upazila: data.address?.upazila || "",
      district: data.address?.district || "",
      division: data.address?.division || "",
    },

    headName: data.headName || "",
    headDesignation: data.headDesignation || "",
    headPhone: data.headPhone || "",

    programmes: Array.isArray(data.programmes) ? data.programmes : [],

    academicSettings: {
      currentAcademicYear:
        data.academicSettings?.currentAcademicYear || "",
      academicYearStart:
        data.academicSettings?.academicYearStart || "",
      academicYearEnd:
        data.academicSettings?.academicYearEnd || "",
    },

    status: data.status || "active",
    description: data.description || "",
  };
};

const formatAddress = (address = {}) =>
  [
    address.village,
    address.postOffice,
    address.upazila,
    address.district,
    address.division,
  ]
    .filter(Boolean)
    .join(", ");

const formatInstituteType = (value) => {
  if (!value) return "";

  const typeValue =
    typeof value === "object"
      ? value.value || value.name || value.label
      : value;

  return (
    INSTITUTE_TYPES.find((item) => item.value === typeValue)?.label ||
    typeValue.replace(/_/g, " ")
  );
};

const formatProgramme = (value) => {
  if (!value) return "";

  const programmeValue =
    typeof value === "object"
      ? value.value || value.name || value.label
      : value;

  return (
    PROGRAMMES.find((item) => item.value === programmeValue)?.label ||
    programmeValue
  );
};

/* ============================================================
   IMAGE COMPONENT
============================================================ */

const InstituteLogo = ({ src, name = "Institute", size = "large" }) => {
  const [imageFailed, setImageFailed] = useState(false);

  const dimensions = size === "small" ? "h-12 w-12" : "h-20 w-20";

  return (
    <div
      className={`flex ${dimensions} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50`}
    >
      {src && !imageFailed ? (
        <img
          key={src}
          src={src}
          alt={`${name} logo`}
          className="h-full w-full object-contain p-1"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 text-zinc-400">
          {imageFailed ? (
            <ImageOff size={size === "small" ? 18 : 25} />
          ) : (
            <School size={size === "small" ? 20 : 30} />
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================
   PAGE
============================================================ */

const InstituteProfile = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const {
    assets = [],
    loading: assetsLoading,
    error: assetsError,
    getAssets,
  } = useAssets({ type: PROFILE_ASSET_TYPE });

  /* ----------------------------------------------------------
     AUTHENTICATION
  ---------------------------------------------------------- */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /* ----------------------------------------------------------
     FIND CURRENT USER'S PROFILE
  ---------------------------------------------------------- */

  const profileAsset = useMemo(() => {
    if (!user || !Array.isArray(assets)) return null;

    return (
      assets.find((asset) => {
        const data = getAssetData(asset);

        return (
          asset?.ownerId === user.uid ||
          data.ownerId === user.uid ||
          asset?.email === user.email ||
          data.email === user.email
        );
      }) || null
    );
  }, [user, assets]);

  const profileData = useMemo(
    () => getProfileData(profileAsset),
    [profileAsset]
  );

  /* ----------------------------------------------------------
     FORM INITIAL DATA
  ---------------------------------------------------------- */

  const formInitialData = useMemo(
    () => ({
      ...profileData,
      instituteType: profileData.instituteType || DEFAULT_INSTITUTE_TYPE,
      status: profileData.status || "active",
    }),
    [profileData]
  );

  /* ----------------------------------------------------------
     FORM FIELDS
     Handler is only available during profile creation.
  ---------------------------------------------------------- */

  const editableFields = useMemo(
    () =>
      profileAsset
        ? INSTITUTE_FIELDS.filter((field) => field.name !== "handler")
        : INSTITUTE_FIELDS,
    [profileAsset]
  );

  /* ----------------------------------------------------------
     SAVE SUCCESS
  ---------------------------------------------------------- */

  const handleSaveSuccess = async () => {
    if (typeof getAssets === "function") {
      await getAssets();
    }

    setShowForm(false);
  };

  /* ----------------------------------------------------------
     LOADING
  ---------------------------------------------------------- */

  if (authLoading || (user && assetsLoading)) {
    return (
      <main className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 py-24 text-sm text-zinc-500">
          <Loader2 size={18} className="animate-spin" />
          Loading institute profile...
        </div>
      </main>
    );
  }

  /* ----------------------------------------------------------
     AUTH REQUIRED
  ---------------------------------------------------------- */

  if (!user) {
    return (
      <main className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-8 text-center">
          <ShieldCheck size={28} className="mx-auto text-zinc-400" />

          <h2 className="mt-4 font-semibold text-zinc-900">
            Authentication Required
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Sign in to manage your institute profile.
          </p>
        </div>
      </main>
    );
  }

  /* ============================================================
     MAIN PAGE
  ============================================================ */

  return (
    <main className="min-h-screen bg-zinc-50/50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* HEADER */}

        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Institute Profile
          </h1>

          <p className="mt-1 text-xs text-zinc-500">
            Manage your institute information and academic configuration.
          </p>
        </div>

        {/* ERROR */}

        {assetsError && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} />
              {assetsError.message || "Unable to load institute profile."}
            </div>

            <button
              type="button"
              onClick={() => getAssets?.()}
              className="inline-flex items-center gap-2 self-start rounded-md bg-white px-3 py-2 font-medium text-zinc-700 hover:bg-zinc-100"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        {/* PROFILE SUMMARY */}

        {profileAsset && !showForm && (
          <>
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
              <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
                <InstituteLogo
                  src={profileData.logo}
                  name={profileData.name}
                />

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold text-zinc-900">
                    {profileData.name || "Unnamed Institute"}
                  </h2>

                  {profileData.shortName && (
                    <p className="mt-1 text-sm text-zinc-500">
                      {profileData.shortName}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[10px] font-medium text-zinc-600">
                      {formatInstituteType(profileData.instituteType)}
                    </span>

                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-medium capitalize text-emerald-700">
                      {profileData.status}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  <Edit3 size={14} />
                  Edit Profile
                </button>
              </div>
            </section>

            {/* INSTITUTE INFORMATION */}

            <ProfileSection title="Institute Information">
              <ProfileRow
                icon={<Building2 size={14} />}
                label="Institute Name"
                value={profileData.name}
              />

              <ProfileRow
                icon={<AtSign size={14} />}
                label="Institute Handler"
                value={
                  profileData.handler
                    ? `@${profileData.handler}`
                    : "Not assigned"
                }
              />

              <ProfileRow
                icon={<School size={14} />}
                label="Institute Type"
                value={formatInstituteType(profileData.instituteType)}
              />

              <ProfileRow
                icon={<BookOpen size={14} />}
                label="EIIN / Registration No."
                value={profileData.registrationNumber}
              />

              <ProfileRow
                icon={<CalendarDays size={14} />}
                label="Established"
                value={profileData.establishedYear}
              />

              <ProfileRow
                icon={<BookOpen size={14} />}
                label="Description"
                value={profileData.description}
              />
            </ProfileSection>

            {/* CONTACT */}

            <ProfileSection title="Contact Information">
              <ProfileRow
                icon={<Phone size={14} />}
                label="Primary Phone"
                value={profileData.phone}
              />

              <ProfileRow
                icon={<Phone size={14} />}
                label="Alternative Phone"
                value={profileData.alternativePhone}
              />

              <ProfileRow
                icon={<Mail size={14} />}
                label="Email"
                value={profileData.email}
              />

              <ProfileRow
                icon={<Globe size={14} />}
                label="Website"
                value={profileData.website}
              />
            </ProfileSection>

            {/* ADDRESS */}

            <ProfileSection title="Address">
              <ProfileRow
                icon={<MapPin size={14} />}
                label="Full Address"
                value={formatAddress(profileData.address)}
              />
            </ProfileSection>

            {/* ADMINISTRATION */}

            <ProfileSection title="Administration">
              <ProfileRow
                icon={<User size={14} />}
                label="Head of Institute"
                value={profileData.headName}
              />

              <ProfileRow
                icon={<Building2 size={14} />}
                label="Designation"
                value={profileData.headDesignation}
              />

              <ProfileRow
                icon={<Phone size={14} />}
                label="Contact"
                value={profileData.headPhone}
              />
            </ProfileSection>

            {/* ACADEMIC CONFIGURATION */}

            <ProfileSection title="Academic Configuration">
              <ProfileRow
                icon={<BookOpen size={14} />}
                label="Programmes"
                value={
                  profileData.programmes.length
                    ? profileData.programmes.map(formatProgramme).join(", ")
                    : "No programmes configured"
                }
              />

              <ProfileRow
                icon={<CalendarDays size={14} />}
                label="Current Academic Year"
                value={profileData.academicSettings.currentAcademicYear}
              />

              <ProfileRow
                icon={<CalendarDays size={14} />}
                label="Academic Year Period"
                value={[
                  profileData.academicSettings.academicYearStart,
                  profileData.academicSettings.academicYearEnd,
                ]
                  .filter(Boolean)
                  .join(" - ")}
              />
            </ProfileSection>
          </>
        )}

        {/* NO PROFILE */}

        {!profileAsset && !showForm && (
          <section className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
              <School size={26} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-zinc-900">
              Set Up Your Institute
            </h2>

            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-500">
              Add your institute information, contact details, and academic
              programmes. These settings will configure the available class
              levels and workflows across your dashboard.
            </p>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Plus size={14} />
              Create Institute Profile
            </button>
          </section>
        )}

        {/* FORM */}

        {showForm && (
          <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                {profileAsset
                  ? "Edit Institute Profile"
                  : "Create Institute Profile"}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Keep this information updated. Your institute type and
                programme selection will control the available class levels
                and academic modules.
              </p>
            </div>

            <div className="p-4 sm:p-6">
              {/* HANDLER WARNING - CREATION ONLY */}

              {!profileAsset && (
                <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div>
                      <p className="text-xs font-semibold text-amber-800">
                        Choose your institute handler carefully
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-amber-700">
                        Your institute handler will be used to create login
                        usernames for teachers and other institution-managed
                        accounts. For example, a teacher's login ID could be
                        rahimuddin@yourhandler.
                      </p>

                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        This handler cannot be changed after your institute
                        profile is created.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* HANDLER DISPLAY - EDIT MODE */}

              {profileAsset && (
                <div className="mb-5 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-zinc-500">
                      <AtSign size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-700">
                        Institute Handler
                      </p>

                      <p className="mt-1 text-sm font-bold text-zinc-900">
                        @{profileData.handler || "Not assigned"}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                        This identifier is permanent and cannot be edited.
                        It is used for institution-managed login accounts.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <UniversalDataCollectionTemplate
                key={getAssetId(profileAsset) || "new-institute-profile"}
                title=""
                description=""
                type={PROFILE_ASSET_TYPE}
                business={profileData.instituteType || DEFAULT_INSTITUTE_TYPE}
                fields={editableFields}
                initialData={formInitialData}
                assetId={getAssetId(profileAsset)}
                redirectTo={null}
                onSuccessCallback={handleSaveSuccess}
              />

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="mt-3 rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

/* ============================================================
   DISPLAY COMPONENTS
============================================================ */

const ProfileSection = ({ title, children }) => (
  <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
    <div className="border-b border-zinc-100 bg-zinc-50/50 px-6 py-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
        {title}
      </h3>
    </div>

    <div className="divide-y divide-zinc-100">{children}</div>
  </section>
);

const ProfileRow = ({ icon, label, value }) => (
  <div className="flex flex-col gap-1.5 px-6 py-3.5 sm:flex-row sm:items-center">
    <div className="flex w-48 shrink-0 items-center gap-2 text-xs font-medium text-zinc-500">
      {icon}
      {label}
    </div>

    <div className="break-words text-xs font-medium text-zinc-800">
      {value || <span className="text-zinc-400">Not provided</span>}
    </div>
  </div>
);

export default InstituteProfile;
