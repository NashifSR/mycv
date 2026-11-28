
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";

import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Edit3,
  Plus,
  Loader2,
  AlertCircle,
  RefreshCw,
  Key,
  Image as ImageIcon,
  CalendarDays,
  MapPin,
  Package,
  ArrowRight,
} from "lucide-react";

import { auth } from "@/Auth/lib/firebase";
import useAssets from "@/API/useAssets";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";

/* ============================================================
   HELPERS
============================================================ */

const getImageUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.photoURL ||
      value.src ||
      ""
    );
  }

  return "";
};

const formatDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString();
};

/* ============================================================
   ROLE HELPERS

   Role is read from user_profile.data.role.
   No role means Guest.
============================================================ */

const ROLE_LABELS = {
  super_admin: "Platform Owner",
  institute_admin: "Institute Admin",
  instructor: "Teacher",
  student: "Student",
  guest: "Guest",
};

const getUserRole = (profileData) => {
  const role = profileData?.role;

  if (!role || typeof role !== "string") {
    return "guest";
  }

  return role.trim().toLowerCase() || "guest";
};

const getRoleLabel = (role) => {
  if (ROLE_LABELS[role]) return ROLE_LABELS[role];

  return role
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/* ============================================================
   PERSONAL PROFILE FIELDS

   Professional information is managed separately.
   Role cannot be edited by the user.
============================================================ */

const PROFILE_FIELDS = [
  {
    name: "displayName",
    label: "Full Name",
    type: "text",
    placeholder: "Your full name",
    required: true,
  },
  {
    name: "phone",
    label: "Phone Number",
    type: "tel",
    placeholder: "+880 1700-000000",
    required: true,
  },
  {
    name: "dateOfBirth",
    label: "Date of Birth",
    type: "text",
    placeholder: "DD/MM/YYYY",
  },
  {
    name: "presentAddress",
    label: "Present Address",
    type: "textarea",
    placeholder: "Your current residential address",
  },
  {
    name: "permanentAddress",
    label: "Permanent Address",
    type: "textarea",
    placeholder: "Your permanent address",
  },
  {
    name: "photoURL",
    label: "Profile Photo",
    type: "image",
    placeholder: "Upload your profile picture",
    accept: "image/*",
  },
];

/* ============================================================
   PROFILE AVATAR
============================================================ */

const ProfileAvatar = ({ photoURL, name, email }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoURL]);

  const fallbackLetter = (name || email || "U")
    .charAt(0)
    .toUpperCase();

  if (photoURL && !imgError) {
    return (
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 shadow-sm">
        <img
          src={photoURL}
          alt={name || "Profile photo"}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-2xl font-semibold text-white shadow-sm">
      {fallbackLetter}
    </div>
  );
};

/* ============================================================
   PROFILE PAGE
============================================================ */

const Profile = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileAsset, setProfileAsset] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const {
    assets = [],
    loading: assetsLoading,
    error: assetsError,
    getAssets,
  } = useAssets({ type: "user_profile" });

  /* ========================================================
     FIREBASE AUTH
  ======================================================== */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /* ========================================================
     FIND CURRENT USER PROFILE
  ======================================================== */

  useEffect(() => {
    if (!user || !Array.isArray(assets)) {
      setProfileAsset(null);
      return;
    }

    const existingProfile = assets.find((asset) => {
      const matchesUid = asset.ownerId === user.uid;

      const matchesLegacyEmail =
        !asset.ownerId &&
        user.email &&
        asset.ownerEmail?.toLowerCase().trim() ===
          user.email.toLowerCase().trim();

      return (
        (asset.type === "user_profile" || asset.type === "user") &&
        (matchesUid || matchesLegacyEmail)
      );
    });

    setProfileAsset(existingProfile || null);
  }, [user, assets]);

  /* ========================================================
     PROFILE DATA
  ======================================================== */

  const profileData = useMemo(
    () => profileAsset?.data || {},
    [profileAsset]
  );

  const displayName =
    profileData.displayName ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "User";

  const photoURL = getImageUrl(
    profileData.photoURL ||
      profileData.photoUrl ||
      profileData.profileImage ||
      profileData.image ||
      user?.photoURL
  );

  // Role comes ONLY from the user_profile asset.
  // Missing role means Guest.
  const userRole = getUserRole(profileData);
  const roleLabel = getRoleLabel(userRole);

  const isPlatformOwner = userRole === "super_admin";
  const isGuest = userRole === "guest";

  /* ========================================================
     FORM INITIAL DATA

     Preserve existing asset data so that system-managed
     properties such as role are not accidentally discarded.
     Only personal fields are editable in this form.
  ======================================================== */

  const formInitialData = useMemo(
    () => ({
      ...profileData,

      displayName:
        profileData.displayName || user?.displayName || "",
      phone: profileData.phone || "",
      dateOfBirth: profileData.dateOfBirth || "",
      presentAddress: profileData.presentAddress || "",
      permanentAddress: profileData.permanentAddress || "",
      photoURL: getImageUrl(
        profileData.photoURL ||
          profileData.photoUrl ||
          profileData.profileImage ||
          profileData.image ||
          user?.photoURL
      ),
    }),
    [profileData, user]
  );

  /* ========================================================
     SAVE CALLBACK
  ======================================================== */

  const handleSaveSuccess = async () => {
    if (typeof getAssets === "function") {
      await getAssets();
    }

    setShowForm(false);
  };

  /* ========================================================
     LOADING
  ======================================================== */

  if (authLoading || (user && assetsLoading)) {
    return (
      <main className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-2.5 py-24 text-sm text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading profile...
        </div>
      </main>
    );
  }

  /* ========================================================
     AUTHENTICATION REQUIRED
  ======================================================== */

  if (!user) {
    return (
      <main className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-600">
            <User size={20} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-zinc-900">
            Authentication Required
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            Please sign in to view and manage your personal profile.
          </p>
        </div>
      </main>
    );
  }

  /* ========================================================
     MAIN PAGE
  ======================================================== */

  return (
    <main className="min-h-screen bg-zinc-50/50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* HEADER */}

        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Personal Profile
          </h1>

          <p className="mt-1 text-xs text-zinc-500">
            Manage your basic personal information and account details.
          </p>
        </div>

        {/* ERROR MESSAGE */}

        {assetsError && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} />
              <span>
                {assetsError.message ||
                  "Unable to load your profile information."}
              </span>
            </div>

            {getAssets && (
              <button
                type="button"
                onClick={() => getAssets()}
                className="inline-flex items-center gap-1.5 self-start rounded-md bg-white px-3 py-1.5 font-medium text-zinc-700 shadow-sm hover:bg-zinc-50"
              >
                <RefreshCw size={12} />
                Retry
              </button>
            )}
          </div>
        )}

        {/* USER ACCESS / ROLE */}

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-100 bg-zinc-50/50 px-6 py-4">
            <h2 className="text-xs font-semibold text-zinc-700">
              User Access
            </h2>

            <p className="mt-0.5 text-[11px] text-zinc-400">
              Your current platform role and available access options.
            </p>
          </div>

          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p className="text-[11px] font-medium text-zinc-400">
                  Current Role
                </p>

                <p className="mt-0.5 text-base font-semibold text-zinc-900">
                  {roleLabel}
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  {isGuest
                    ? "You currently have basic guest access. Choose a package to get additional platform access."
                    : isPlatformOwner
                      ? "You have platform owner access."
                      : "Your role is assigned through your platform access purchase."}
                </p>
              </div>
            </div>

            {!isPlatformOwner && (
              <Link
                href="userpackages"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
              >
                <Package size={14} />
                {isGuest ? "Explore Packages" : "Manage Access"}
                <ArrowRight size={13} />
              </Link>
            )}
          </div>

          <div className="border-t border-zinc-100 bg-zinc-50/40 px-6 py-3">
            <p className="text-[11px] leading-relaxed text-zinc-500">
              Your role is managed by the platform and cannot be changed from
              your personal profile.
            </p>
          </div>
        </section>

        {/* PERSONAL PROFILE */}

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">

          {/* SECTION HEADER */}

          <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/50 px-6 py-4">
            <div>
              <h2 className="text-xs font-semibold text-zinc-700">
                Personal Information
              </h2>

              <p className="mt-0.5 text-[11px] text-zinc-400">
                Your basic personal details.
              </p>
            </div>

            {profileAsset && !showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50"
              >
                <Edit3 size={13} />
                Edit Profile
              </button>
            )}
          </div>

          {/* PROFILE SUMMARY */}

          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <ProfileAvatar
              photoURL={photoURL}
              name={displayName}
              email={user.email}
            />

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-semibold text-zinc-900">
                {displayName}
              </h2>

              <p className="mt-1 truncate text-xs text-zinc-500">
                {user.email}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10px] font-medium text-zinc-600">
                  <User size={11} />
                  Personal Profile
                </span>

                {user.emailVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                    <ShieldCheck size={11} />
                    Verified Email
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* PROFILE VIEW */}

          {profileAsset && !showForm && (
            <div className="border-t border-zinc-100">

              <ProfileSection title="Personal Details">
                <ProfileRow
                  icon={<User size={14} />}
                  label="Full Name"
                  value={profileData.displayName || user.displayName}
                />

                <ProfileRow
                  icon={<Phone size={14} />}
                  label="Phone Number"
                  value={profileData.phone}
                />

                <ProfileRow
                  icon={<CalendarDays size={14} />}
                  label="Date of Birth"
                  value={profileData.dateOfBirth}
                />

                <ProfileRow
                  icon={<MapPin size={14} />}
                  label="Present Address"
                  value={profileData.presentAddress}
                />

                <ProfileRow
                  icon={<MapPin size={14} />}
                  label="Permanent Address"
                  value={profileData.permanentAddress}
                />

                <ProfileRow
                  icon={<ImageIcon size={14} />}
                  label="Profile Photo"
                  value={
                    photoURL ? (
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                          <img
                            src={photoURL}
                            alt="Profile photo"
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <span className="text-emerald-700">
                          Profile photo uploaded
                        </span>
                      </div>
                    ) : (
                      "No profile photo"
                    )
                  }
                />
              </ProfileSection>

            </div>
          )}

          {/* NO PROFILE */}

          {!profileAsset && !showForm && (
            <div className="border-t border-zinc-100 p-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                <User size={19} />
              </div>

              <h3 className="mt-3 text-sm font-semibold text-zinc-800">
                Create Your Personal Profile
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
                Add your basic personal information to complete your account
                profile.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-zinc-800"
              >
                <Plus size={14} />
                Create Personal Profile
              </button>
            </div>
          )}

          {/* PROFILE EDITOR */}

          {showForm && (
            <div className="border-t border-zinc-100 p-3 sm:p-5">
              <UniversalDataCollectionTemplate
                title={
                  profileAsset
                    ? "Edit Personal Profile"
                    : "Create Personal Profile"
                }
                description="Enter your basic personal information. Your professional information is managed separately."
                type="user_profile"
                fields={PROFILE_FIELDS}
                initialData={formInitialData}
                assetId={profileAsset?.id || profileAsset?._id || null}
                redirectTo={null}
                onSuccessCallback={handleSaveSuccess}
              />

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="mt-3 rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          )}
        </section>

        {/* ACCOUNT DETAILS */}

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-100 bg-zinc-50/50 px-6 py-4">
            <h2 className="text-xs font-semibold text-zinc-700">
              Account Information
            </h2>

            <p className="mt-0.5 text-[11px] text-zinc-400">
              System-managed information associated with your login account.
            </p>
          </div>

          <div className="divide-y divide-zinc-100">
            <ProfileRow
              icon={<Mail size={14} />}
              label="Email Address"
              value={user.email}
            />

            <ProfileRow
              icon={<Key size={14} />}
              label="Account UID"
              value={user.uid}
              mono
            />

            <ProfileRow
              icon={<CalendarDays size={14} />}
              label="Account Created"
              value={
                user.metadata?.creationTime
                  ? formatDate(user.metadata.creationTime)
                  : "Unavailable"
              }
            />
          </div>
        </section>

      </div>
    </main>
  );
};

/* ============================================================
   PROFILE SECTION
============================================================ */

const ProfileSection = ({ title, children }) => {
  return (
    <div className="border-b border-zinc-100 last:border-b-0">
      <div className="bg-zinc-50/40 px-6 py-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          {title}
        </h3>
      </div>

      <div className="divide-y divide-zinc-100">
        {children}
      </div>
    </div>
  );
};

/* ============================================================
   PROFILE ROW
============================================================ */

const ProfileRow = ({ icon, label, value, mono = false }) => {
  return (
    <div className="flex flex-col gap-1.5 px-6 py-3.5 sm:flex-row sm:items-center">
      <div className="flex w-48 shrink-0 items-center gap-2 text-xs font-medium text-zinc-500">
        {icon && (
          <span className="text-zinc-400">{icon}</span>
        )}

        <span>{label}</span>
      </div>

      <div
        className={`break-all text-xs font-medium text-zinc-800 ${
          mono ? "font-mono text-zinc-600" : ""
        }`}
      >
        {value || (
          <span className="text-zinc-400">
            Not provided
          </span>
        )}
      </div>
    </div>
  );
};

export default Profile;
