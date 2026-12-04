"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  ExternalLink,
  Edit,
  FileText,
  Loader2,
  Globe,
  Lock,
  ArrowLeft,
  X,
  UserRound,
  Trash2,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import { AuthContext } from "@/Auth/context/AuthContext";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import { getImageUrl } from "../../../../API/ui/cvFormConfig";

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
};

const MyPortfolios = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const { assets, loading: fetchingAssets, getAssets, deleteAsset } = useAssets({
    type: "cv_portfolio",
    autoFetch: false,
    requireAuth: true,
  });

  const [initialLoaded, setInitialLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch assets on mount
  useEffect(() => {
    if (authLoading || !user?.uid) return;
    getAssets()
      .catch(() => {})
      .finally(() => setInitialLoaded(true));
  }, [authLoading, user?.uid, getAssets]);

  // Filter assets to only show the user's own
  const myPortfolios = useMemo(() => {
    if (!Array.isArray(assets) || !user?.uid) return [];
    const userEmail = user?.email?.toLowerCase().trim();
    return assets.filter(
      (item) =>
        item?.ownerId === user.uid ||
        (userEmail && item?.ownerEmail?.toLowerCase().trim() === userEmail)
    );
  }, [assets, user?.uid, user?.email]);

  const isLoading = authLoading || (fetchingAssets && !initialLoaded);

  const handleSuccess = async (savedDoc) => {
    setIsModalOpen(false);
    setEditingAsset(null);
    await getAssets().catch(() => {});
  };

  const openCreateModal = () => {
    setEditingAsset(null);
    setIsModalOpen(true);
  };

  const openEditModal = (asset) => {
    setEditingAsset(asset);
    setIsModalOpen(true);
  };

  const handleDelete = async (assetId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this portfolio? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAsset(assetId);
      await getAssets().catch(() => {});
    } catch (err) {
      alert("Failed to delete the portfolio. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl bg-zinc-50 p-4 pb-24 sm:p-6 lg:p-8">
      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            My Portfolios
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage all your created CV and portfolio pages in one place.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <Plus size={16} />
            Create New
          </button>
        </div>
      </div>

      {/* CONTENT */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-sm text-zinc-500">
          <Loader2 size={20} className="mr-3 animate-spin" />
          Loading your portfolios...
        </div>
      ) : myPortfolios.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
            <FileText size={24} />
          </div>
          <h3 className="mt-4 text-base font-semibold text-zinc-900">
            No portfolios yet
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Create your first CV or portfolio page to get started.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <Plus size={16} />
            Create Portfolio
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {myPortfolios.map((portfolio) => {
            const portraitUrl = getImageUrl(
              portfolio.data?.heroPortrait || portfolio.data?.media?.heroPortrait
            );
            const slug = portfolio.slug || portfolio.id || portfolio._id;
            const isPublic = portfolio.visibility === "public";
            const assetId = portfolio.id || portfolio._id;

            return (
              <div
                key={assetId}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md sm:flex-row"
              >
                {/* Thumbnail area */}
                <div className="relative h-48 w-full shrink-0 overflow-hidden bg-zinc-100 sm:h-auto sm:w-56">
                  {portraitUrl ? (
                    <img
                      src={portraitUrl}
                      alt={portfolio.data?.fullName || "Portfolio"}
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-300">
                      <UserRound size={40} />
                    </div>
                  )}

                  <div className="absolute right-3 top-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
                        isPublic
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-zinc-800 text-white"
                      }`}
                    >
                      {isPublic ? <Globe size={10} /> : <Lock size={10} />}
                      {isPublic ? "Public" : "Private"}
                    </span>
                  </div>
                </div>

                {/* Content area */}
                <div className="flex flex-1 flex-col justify-center p-5 sm:p-6">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 sm:text-xl">
                      {portfolio.data?.fullName || "Untitled Portfolio"}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {portfolio.data?.professionalTitle || "No title"}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-4 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => handleDelete(assetId)}
                      disabled={isDeleting}
                      className="inline-flex items-center justify-center rounded-lg border border-red-100 bg-red-50 p-2 text-red-600 transition hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
                      title="Delete portfolio"
                    >
                      {isDeleting ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>

                    <div className="flex-1" />

                    <button
                      type="button"
                      onClick={() => openEditModal(portfolio)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-200"
                    >
                      <Edit size={15} />
                      Edit
                    </button>

                    {slug && (
                      <Link
                        href={`/directory/${slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                      >
                        View Live
                        <ExternalLink size={15} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm sm:p-6">
          <div className="relative w-full max-w-4xl rounded-2xl bg-zinc-50 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-zinc-200 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingAsset ? "Edit Portfolio" : "Create Portfolio"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <UniversalDataCollectionTemplate
                key={editingAsset?.id || "new-portfolio"}
                bare
                assetId={editingAsset?.id || editingAsset?._id || null}
                initialData={editingAsset?.data || {}}
                initialMetadata={{
                  ...CV_BASE_METADATA,
                  ...(editingAsset || {}),
                }}
                metadata={{
                  ...CV_BASE_METADATA,
                  ...(editingAsset || {}),
                  formType: "cv",
                }}
                onSuccessCallback={handleSuccess}
                onCancel={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPortfolios;