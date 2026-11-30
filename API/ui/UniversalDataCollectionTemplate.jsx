"use client";

import { useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import AssetForm from "@/API/ui/AssetForm";
import { AuthContext } from "@/Auth/context/AuthContext";
import useAssets from "@/API/useAssets";

// Stable defaults. Inline `= {}` / `= []` create a NEW object on every render,
// which defeats useMemo and can make AssetForm think its inputs changed.
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const PROFILE_TYPE = "isp_business_profile";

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
  initialData = EMPTY_OBJECT,
  initialMetadata = EMPTY_OBJECT,
  assetId = null,

  title = "Universal Data Handler",
  description = "Enter the information for this record.",

  type = "data",
  business = "general",

  fields = EMPTY_ARRAY,
  metadataFields = EMPTY_ARRAY,

  redirectTo = "/dashboard",
  onSuccessCallback = null,
  // NEW: lets a modal close itself. Without it, Cancel calls router.back(),
  // which navigates away from the page instead of closing the modal.
  onCancel = null,
  // NEW: drop the card chrome when rendered inside a modal/card already.
  bare = false,

  customMetadata = EMPTY_OBJECT,
}) => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const router = useRouter();

  const needsProfile = type !== PROFILE_TYPE;

  // NOTE: hooks can't be conditional. If useAssets supports a skip/enabled
  // option, pass it here so non-ISP forms don't fetch a profile they never use.
  const { profileId, loading: profileLoading = false } = useAssets({
    type: PROFILE_TYPE,
  });

  // ------------------------------------------------------------
  // Metadata
  // ------------------------------------------------------------
  const metadata = useMemo(() => {
    const now = new Date().toISOString();
    const ownerEmail = user?.email?.toLowerCase().trim() || null;

    return {
      ownerId: user?.uid || null,
      ownerEmail,
      type,
      businessType: business,
      access: ownerEmail ? [{ email: ownerEmail, role: "owner" }] : [],
      ...(needsProfile && profileId ? { businessProfileId: profileId } : {}),
      createdAt: initialData.createdAt || now,

      ...customMetadata,
      ...initialMetadata,

      // Last on purpose: previously initialMetadata.updatedAt overwrote this,
      // so edits kept the OLD timestamp.
      updatedAt: now,
    };
  }, [
    user?.uid,
    user?.email,
    type,
    business,
    needsProfile,
    profileId,
    initialData.createdAt,
    initialMetadata,
    customMetadata,
  ]);

  // ------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------
  const handleSuccess = (result) => {
    if (typeof onSuccessCallback === "function") {
      onSuccessCallback(result);
      return;
    }
    if (redirectTo) router.push(redirectTo);
  };

  const handleCancel = () => {
    if (typeof onCancel === "function") onCancel();
    else router.back();
  };

  // ------------------------------------------------------------
  // Guards
  // ------------------------------------------------------------
  // Waiting on the profile too, so a fast submit can't save a record
  // without its businessProfileId.
  if (authLoading || (needsProfile && profileLoading)) {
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

  const showHeader = Boolean(title || description);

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

      <AssetForm
        assetId={assetId}
        fields={fields}
        metadataFields={metadataFields}
        initialValues={initialData}
        metadata={metadata}
        submitLabel={assetId ? "Update record" : "Save record"}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default UniversalDataCollectionTemplate;
