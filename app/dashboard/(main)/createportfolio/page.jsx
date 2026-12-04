"use client";

import { useContext, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  UserRound,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Globe,
  Lock,
  Eye,
  RefreshCw,
  X,
  Maximize2,
  Minimize2,
} from "lucide-react";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import { AuthContext } from "@/Auth/context/AuthContext";
import PortfolioDetailsView from "./components/PortfolioDetailsView";

const CV_BASE_METADATA = {
  type: "cv_portfolio",
  business: "professional",
  category: "professional_cv",
  formType: "cv",
  documentType: "resume",
  schemaVersion: 1,
  status: "published",
  visibility: "public",
  access: [],
  title: "",
  slug: "",
  description: "",
  industry: "",
  profession: "",
  experienceLevel: "",
  skills: [],
  languages: [],
};

const ZOOM_PRESETS = [
  { label: "50%", value: 0.5 },
  { label: "65%", value: 0.65 },
  { label: "80%", value: 0.8 },
];

const CreatePortfolio = () => {
  const { user, loading: authLoading } = useContext(AuthContext);

  const [savedNotice, setSavedNotice] = useState("");
  
  // Preview state (Starts completely blank)
  const [previewData, setPreviewData] = useState({});
  const [previewUpdatedAt, setPreviewUpdatedAt] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.65);

  useEffect(() => {
    if (!isPreviewOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPreviewOpen]);

  const currentVisibility = "public";

  // Metadata for a brand new form
  const resolvedMetadata = {
    ...CV_BASE_METADATA,
    submitLabel: "Create My Page",
  };

  // Preview asset built from the live form state
  const previewAsset = {
    ...resolvedMetadata,
    appearance: {
      ...(resolvedMetadata?.appearance || {}),
      ...(previewData?.appearance || {}),
    },
    data: previewData,
  };

  const handleLivePreview = useCallback((newData) => {
    setPreviewData(newData);
    setPreviewUpdatedAt(new Date().toLocaleTimeString());
  }, []);

  const handleRefreshPreview = useCallback(() => {
    setPreviewData((prev) => ({ ...prev }));
    setPreviewUpdatedAt(new Date().toLocaleTimeString());
  }, []);

  const handleSuccess = useCallback(async (savedDoc) => {
    if (savedDoc && typeof savedDoc === "object" && savedDoc.data) {
      setPreviewData(savedDoc.data);
      setPreviewUpdatedAt(new Date().toLocaleTimeString());
    }
    setSavedNotice("Your profile page is ready! You can edit any section below whenever you want.");
    
    // Optional: Route to the newly created portfolio's edit page
    // if (savedDoc.id || savedDoc._id) {
    //   router.push(`/dashboard/myportfolio/${savedDoc.id || savedDoc._id}`);
    // }
  }, []);

  const isLoading = authLoading;

  return (
    <div className="mx-auto min-h-screen max-w-5xl bg-zinc-50 p-4 pb-24 sm:p-6">
      {/* HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/myportfolios"
            aria-label="Back to my portfolios"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                Create Your Profile Page
              </h1>
            </div>

            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Fill in what you have today. You can come back and edit anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100"
          >
            <Eye size={14} />
            <span>{isPreviewOpen ? "Hide Preview" : "Preview Page"}</span>
          </button>
        </div>
      </div>

      {/* SAVED BANNER */}
      {savedNotice && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{savedNotice}</span>
          </div>
        </div>
      )}

      {/* EDITOR CARD */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-zinc-100 px-5 py-4 sm:px-7">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <UserRound size={18} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-zinc-950">Your Details</h2>
            <p className="text-xs text-zinc-500">
              Start with your name, role, and contact info. Leave anything blank if it does not apply.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {isLoading ? (
            <div className="flex items-center gap-2.5 py-8 text-xs text-zinc-500">
              <Loader2 size={16} className="animate-spin text-zinc-800" />
              <span>Loading context...</span>
            </div>
          ) : (
            <UniversalDataCollectionTemplate
              key="new-portfolio"
              bare
              assetId={null}
              initialData={{}}
              initialMetadata={resolvedMetadata}
              metadata={resolvedMetadata}
              onSuccessCallback={handleSuccess}
              onDataChange={handleLivePreview}
            />
          )}
        </div>
      </div>

      {/* SIMPLE GUIDE FOR FIRST-TIME USERS */}
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <FileText size={18} className="mt-0.5 shrink-0 text-zinc-400" />

        <div className="space-y-1 text-xs text-zinc-600">
          <p className="font-semibold text-zinc-800">
            How your profile page works
          </p>
          <p className="leading-relaxed text-zinc-500">
            1. Add your name, job title, and phone or email. 2. Add work history, education, or skills only if you want them shown. 3. Choose <strong>Public</strong> so anyone with your link can view it, or <strong>Private</strong> to keep it hidden—then click save.
          </p>
        </div>
      </div>

      {/* FLOATING PREVIEW LAUNCHER */}
      <button
        type="button"
        onClick={() => setIsPreviewOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-zinc-950 px-4 py-3 text-xs font-bold text-amber-300 shadow-xl transition hover:bg-amber-400 hover:text-slate-950"
      >
        <Eye size={15} />
        <span>{isPreviewOpen ? "Close Preview" : "Live Preview"}</span>
      </button>

      {/* FLOATING PORTFOLIO PREVIEW BOX */}
      {isPreviewOpen && (
        <div
          role="dialog"
          aria-label="Floating portfolio preview"
          className={
            previewExpanded
              ? "fixed inset-4 z-50 flex flex-col overflow-hidden rounded-3xl border border-zinc-700 bg-[#0B0F17] text-slate-100 shadow-2xl"
              : "fixed bottom-20 right-4 z-50 flex h-[78vh] w-[min(94vw,680px)] flex-col overflow-hidden rounded-3xl border border-zinc-700 bg-[#0B0F17] text-slate-100 shadow-2xl sm:bottom-20 sm:right-6"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Eye size={15} />
              <span>Live Profile Preview</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {previewUpdatedAt && (
                <span className="hidden text-[11px] text-slate-400 md:inline">
                  Updated {previewUpdatedAt}
                </span>
              )}

              <div className="hidden items-center gap-1 sm:flex">
                {ZOOM_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setPreviewScale(preset.value)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      previewScale === preset.value
                        ? "bg-amber-400 text-slate-950"
                        : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRefreshPreview}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
              >
                <RefreshCw size={12} />
                <span>Update Preview</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewExpanded((prev) => !prev)}
                aria-label={previewExpanded ? "Shrink preview window" : "Expand preview window"}
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                {previewExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                aria-label="Close preview"
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-red-500/20 hover:text-red-300"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div
            onClickCapture={(e) => {
              if (e.target.closest("a")) e.preventDefault();
            }}
            className="flex-1 overflow-auto p-2"
          >
            <div
              style={{
                width: `${100 / previewScale}%`,
                transform: `scale(${previewScale})`,
                transformOrigin: "top left",
              }}
            >
              <PortfolioDetailsView
                asset={previewAsset}
                slug={resolvedMetadata?.slug || ""}
                isPreviewMode
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatePortfolio;