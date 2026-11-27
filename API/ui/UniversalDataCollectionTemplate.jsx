
"use client";

import { useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import AssetForm from "@/API/ui/AssetForm";
import { AuthContext } from "@/Auth/context/AuthContext";
import useAssets from "@/API/useAssets";

const EMPTY_OBJECT = {};

const UniversalDataCollectionTemplate = ({
  initialData = {},
  initialMetadata = {},
  assetId = null,

  title = "Universal Data Handler",
  description = "Enter the information for this record.",

  type = "data",
  business = "general",

  fields = [],
  metadataFields = [],

  redirectTo = "/dashboard",
  onSuccessCallback = null,

  customMetadata = EMPTY_OBJECT,
}) => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const router = useRouter();

  const { profileId } = useAssets({
    type: "isp_business_profile",
  });

  // ============================================================
  // ASSET METADATA
  // ============================================================

  const metadata = useMemo(() => {
    const now = new Date().toISOString();
    const ownerEmail = user?.email?.toLowerCase().trim() || null;

    const defaults = {
      ownerId: user?.uid || null,
      ownerEmail,

      type,
      businessType: business,

      access: ownerEmail
        ? [{ email: ownerEmail, role: "owner" }]
        : [],

      ...(type !== "isp_business_profile" && profileId
        ? { businessProfileId: profileId }
        : {}),

      createdAt:
        assetId && initialMetadata?.createdAt
          ? initialMetadata.createdAt
          : initialData?.createdAt || now,

      updatedAt: now,
    };

    return {
      ...defaults,
      ...customMetadata,
      ...initialMetadata,
    };
  }, [
    user?.uid,
    user?.email,
    type,
    business,
    profileId,
    assetId,
    initialData?.createdAt,
    initialMetadata,
    customMetadata,
  ]);

  // ============================================================
  // INITIAL DATA
  // ============================================================

  const initialValues = useMemo(
    () => ({ ...initialData }),
    [initialData]
  );

  // ============================================================
  // SUCCESS HANDLER
  // ============================================================

  const handleSuccess = (result) => {
    if (typeof onSuccessCallback === "function") {
      onSuccessCallback(result);
      return;
    }

    console.log("Asset response:", result);

    if (redirectTo) {
      router.push(redirectTo);
    }
  };

  // ============================================================
  // AUTH LOADING
  // ============================================================

  if (authLoading) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-sm text-zinc-500">
          <Loader2 size={18} className="animate-spin text-zinc-900" />
          <span>Loading context...</span>
        </div>
      </div>
    );
  }

  // ============================================================
  // FORM
  // ============================================================

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 border-b border-zinc-100 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-sm leading-relaxed text-zinc-500">
            {description}
          </p>
        )}
      </div>

      <AssetForm
        assetId={assetId}
        fields={fields}
        metadataFields={metadataFields}
        initialValues={initialValues}
        metadata={metadata}
        submitLabel={assetId ? "Update Data Record" : "Save Data Record"}
        onSuccess={handleSuccess}
        onCancel={() => router.back()}
      />
    </div>
  );
};

export default UniversalDataCollectionTemplate;
