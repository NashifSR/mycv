
"use client";

import React, { useMemo } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";

const CreatePackage = () => {
  // ============================================================
  // PACKAGE DATA
  // Saved inside asset.data
  // ============================================================

  const fields = useMemo(
    () => [
      {
        name: "name",
        label: "Package Name",
        type: "text",
        required: true,
        placeholder: "e.g. Student Standard",
      },
      {
        name: "amount",
        label: "Amount (BDT)",
        type: "number",
        required: true,
        min: 0,
        placeholder: "Enter subscription price",
      },
    ],
    []
  );

  // ============================================================
  // PACKAGE METADATA
  // Saved at the asset root
  // ============================================================

  const metadataFields = useMemo(
    () => [
      {
        name: "status",
        label: "Package Status",
        type: "select",
        defaultValue: "active",
        options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
          { value: "draft", label: "Draft" },
        ],
      },
      {
        name: "version",
        label: "Version",
        type: "number",
        defaultValue: 1,
        min: 1,
        required: true,
      },
      {
        name: "access",
        label: "Access Rules (JSON)",
        type: "json",
        rows: 8,
        defaultValue: [
          {
            email: "anyone",
            role: "anyone",
          },
        ],
        required: true,
        description:
          'Example: [{"email":"anyone","role":"anyone"}]. This controls who can read the package.',
      },
    ],
    []
  );

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="mx-auto max-w-4xl p-6">
      <UniversalDataCollectionTemplate
        title="Create Subscription Package"
        description="Configure package details, pricing, access permissions, and system metadata."
        type="package"
        business="school"
        fields={fields}
        metadataFields={metadataFields}
        customMetadata={{
          status: "active",
          version: 1,
          access: [
            {
              email: "anyone",
              role: "anyone",
            },
          ],
        }}
        redirectTo="/dashboard/packages"
      />
    </div>
  );
};

export default CreatePackage;
