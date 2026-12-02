
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";

import {
  CV_FORM_FIELDS,
  CV_DEFAULT_VALUES,
  CV_DEFAULT_SECTIONS,
} from "./cvConfig.js";

import {
  FileText,
  ArrowLeft,
  UserRound,
} from "lucide-react";

// ============================================================
// PAGE COMPONENT
// ============================================================

const CreateCV = () => {
  const router = useRouter();

  const handleSuccess = () => {
    router.push("/dashboard/cvs");
  };

  const initialValues = {
    ...CV_DEFAULT_VALUES,
    sections: CV_DEFAULT_SECTIONS,
  };

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-zinc-50 p-4 sm:p-6">

      {/* HEADER */}

      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/cvs"
          aria-label="Back to my CVs"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100"
        >
          <ArrowLeft size={18} />
        </Link>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
            Create Your CV
          </h1>

          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Start with a few basic details. You can add more information later.
          </p>
        </div>
      </div>

      {/* FORM */}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">

        {/* FORM HEADER */}

        <div className="border-b border-zinc-100 bg-zinc-50/60 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <UserRound size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-zinc-950">
                Basic Information
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                These details will form the starting point of your CV.
              </p>
            </div>
          </div>
        </div>

        {/* CV FORM */}

        <div className="p-5 sm:p-7">
          <UniversalDataCollectionTemplate
            title=""
            description=""
            type="cv_portfolio"
            customMetadata={{
              category: "biodata",
            }}
            fields={CV_FORM_FIELDS}
            initialValues={initialValues}
            submitLabel="Create My CV"
            onSuccessCallback={handleSuccess}
          />
        </div>
      </div>

      {/* HELPER TEXT */}

      <div className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <FileText size={18} className="mt-0.5 shrink-0 text-zinc-400" />

        <div>
          <p className="text-xs font-semibold text-zinc-800">
            Don't worry about completing everything now.
          </p>

          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            Once your CV is created, you can add your photograph, personal
            information, family details, gallery images, and customize its
            appearance.
          </p>
        </div>
      </div>

    </div>
  );
};

export default CreateCV;
