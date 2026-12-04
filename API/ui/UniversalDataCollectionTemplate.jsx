"use client";

import { useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import AssetForm from "@/API/ui/AssetForm";
import CvForm from "./CvForm";

import { AuthContext } from "@/Auth/context/AuthContext";

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);
const WRITE_ROLES = new Set(["owner", "admin", "editor"]);
const RESERVED_ACCESS_EMAILS = new Set(["anyone", "user"]);

// Pluggable registry: add new custom form engines here without touching template logic
const FORM_REGISTRY = {
  cv: CvForm,
};

const DEFAULT_VISIBILITY_FIELD = Object.freeze({
  name: "visibility",
  label: "Read Visibility",
  type: "select",
  options: [
    { value: "public", label: "Public (anyone can read without sign-in)" },
    { value: "private", label: "Private (only owner & authorized users)" },
  ],
});

const normalizeEmail = (email) =>
  typeof email === "string" ? email.toLowerCase().trim() || null : null;

const sanitizeWriteAccess = (list, ownerEmail) => {
  const seen = new Set();
  const result = [];

  if (ownerEmail) {
    seen.add(ownerEmail);
    result.push({ email: ownerEmail, role: "owner" });
  }

  if (!Array.isArray(list)) return result;

  for (const entry of list) {
    const email = normalizeEmail(entry?.email);
    const role = String(entry?.role || "editor")
      .toLowerCase()
      .trim();

    if (
      !email ||
      RESERVED_ACCESS_EMAILS.has(email) ||
      !WRITE_ROLES.has(role) ||
      seen.has(email)
    ) {
      continue;
    }

    seen.add(email);
    result.push({ email, role });
  }

  return result;
};

const resolveVisibility = (value, rawAccess = [], fallback = "public") => {
  if (value === "public" || value === "private") return value;

  // Backward compatibility: infer "public" when editing a legacy record with "anyone"
  if (Array.isArray(rawAccess)) {
    const hasLegacyPublic = rawAccess.some(
      (entry) =>
        normalizeEmail(entry?.email) === "anyone" &&
        String(entry?.role || "").toLowerCase() === "anyone",
    );
    if (hasLegacyPublic) return "public";
  }

  return fallback;
};

const LoadingCard = ({ label }) => (
  <div
    role="status"
    className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 shadow-sm"
  >
    <Loader2
      size={18}
      className="animate-spin text-zinc-900"
      aria-hidden="true"
    />
    <span>{label}</span>
  </div>
);

const UniversalDataCollectionTemplate = ({
  assetId = null,
  initialData = EMPTY_OBJECT,
  initialMetadata = EMPTY_OBJECT,

  // Card header (pass "" to hide when wrapped in a parent card)
  title = "",
  description = "",
  bare = false,

  // Schema & UI configuration
  metadata: metadataConfig = EMPTY_OBJECT,
  fields = EMPTY_ARRAY,
  metadataFields = EMPTY_ARRAY,

  // Navigation & lifecycle callbacks
  redirectTo = "/dashboard",
  onSuccessCallback = null,
  onCancel = null,
  onDataChange = null, // 🚨 Added for live preview
}) => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const router = useRouter();

  // Separate engine/UI controls from the actual document metadata payload
  const {
    type = "data",
    business = "general",
    formType = "asset",
    submitLabel,
    access: parentAccess,
    visibility: parentVisibility,
    ...domainMetadata
  } = metadataConfig;

  // ------------------------------------------------------------
  // Universal Metadata Builder
  // ------------------------------------------------------------
  const resolvedMetadata = useMemo(() => {
    const now = new Date().toISOString();
    const ownerEmail = normalizeEmail(user?.email);

    const rawAccess = initialMetadata.access ?? parentAccess ?? EMPTY_ARRAY;
    const normalizedAccess = sanitizeWriteAccess(rawAccess, ownerEmail);

    const visibility = resolveVisibility(
      initialMetadata.visibility ?? parentVisibility ?? initialData.visibility,
      rawAccess,
      assetId ? "private" : "public",
    );

    return {
      // 1. Domain defaults supplied by parent
      ...domainMetadata,

      // 2. Existing record metadata takes precedence when editing
      ...initialMetadata,

      // 3. System-enforced fields (cannot be accidentally overwritten)
      ownerId: user?.uid || null,
      ownerEmail,
      type,
      businessType: business,
      visibility,
      access: normalizedAccess,
      createdAt: initialMetadata.createdAt || initialData.createdAt || now,
      updatedAt: now,
    };
  }, [
    user?.uid,
    user?.email,
    type,
    business,
    assetId,
    initialData.createdAt,
    initialData.visibility,
    initialMetadata,
    parentAccess,
    parentVisibility,
    domainMetadata,
  ]);

  // Automatically expose `visibility` as a form option on generic AssetForm records
  const resolvedMetadataFields = useMemo(() => {
    const hasVisibilityField = metadataFields.some(
      (field) => field?.name === "visibility",
    );

    if (hasVisibilityField) {
      return metadataFields;
    }

    return [...metadataFields, DEFAULT_VISIBILITY_FIELD];
  }, [metadataFields]);

  // ------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------
  const handleSuccess = (result) => {
    if (typeof onSuccessCallback === "function") {
      onSuccessCallback(result);
      return;
    }
    if (redirectTo) {
      router.push(redirectTo);
    }
  };

  const handleCancel = () => {
    if (typeof onCancel === "function") {
      onCancel();
    } else {
      router.back();
    }
  };

  // ------------------------------------------------------------
  // Guards
  // ------------------------------------------------------------
  if (authLoading) {
    return <LoadingCard label="Loading context..." />;
  }

  if (!user) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm"
      >
        Sign in to save this record.
      </div>
    );
  }

  const ActiveFormComponent = FORM_REGISTRY[formType] || AssetForm;
  const isCustomForm = Boolean(FORM_REGISTRY[formType]);
  const showHeader = Boolean(title || description);

  const resolvedSubmitLabel =
    submitLabel ||
    (assetId
      ? `Update ${formType === "cv" ? "CV" : "record"}`
      : `Save ${formType === "cv" ? "CV" : "record"}`);

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  return (
    <div
      className={
        bare
          ? "w-full"
          : "mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      }
    >
      {showHeader && (
        <div className="mb-6 border-b border-zinc-100 pb-5">
          {title && (
            <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-sm leading-relaxed text-zinc-500">
              {description}
            </p>
          )}
        </div>
      )}

      <ActiveFormComponent
        assetId={assetId}
        {...(!isCustomForm
          ? { fields, metadataFields: resolvedMetadataFields }
          : {})}
        initialValues={initialData}
        metadata={resolvedMetadata}
        submitLabel={resolvedSubmitLabel}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
        onDataChange={onDataChange} // 🚨 Passed down to CvForm
      />
    </div>
  );
};

export default UniversalDataCollectionTemplate;