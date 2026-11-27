"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";
import useAssets from "@/API/useAssets";
import { Plus, X, GraduationCap, Check, Globe, Phone, Mail, Hash, MapPin, Lock } from "lucide-react";

// Permanent default guest profile to ensure the page always starts with data
const PERMANENT_DEMO_PROFILE = {
  id: "default_system_demo_profile",
  type: "Guest_profile",
  data: {
    companyName: "Demo TVET & Training Institute (Guest Workspace)",
    shortCode: "DEMO-01",
    institutionType: "TVET Institute",
    eiinNumber: "000000",
    ownerName: "System Administrator",
    officialEmail: "guest@institution.edu.bd",
    supportPhone: "+880 1700-000000",
    academicYear: "2026",
    headquartersAddress: "Main Sandbox Campus, Bangladesh",
  },
};

// Education Center / Institutional Profile Fields
const EDUCATION_PROFILE_FIELDS = [
  {
    name: "companyName",
    label: "Institution / Education Center Name",
    type: "text",
    required: true,
    placeholder: "e.g. A.K. Khan UCEP TVET Institute",
  },
  {
    name: "shortCode",
    label: "Institution Short Code / Acronym",
    type: "text",
    required: false,
    placeholder: "e.g. UCEP-CTG or MMHS",
  },
  {
    name: "institutionType",
    label: "Institution Category",
    type: "select",
    required: true,
    options: [
      { label: "TVET / Vocational Institute", value: "TVET Institute" },
      { label: "Polytechnic Institute", value: "Polytechnic Institute" },
      { label: "High School / College", value: "School / College" },
      { label: "Coaching / Skill Training Center", value: "Training Center" },
      { label: "Madrasah / Technical Academy", value: "Technical Academy" },
    ],
  },
  {
    name: "eiinNumber",
    label: "EIIN / Board Registration Code",
    type: "text",
    required: false,
    placeholder: "e.g. 134589 or BTEB-70123",
  },
  {
    name: "ownerName",
    label: "Principal / Head of Institution / Lead Trainer",
    type: "text",
    required: true,
    placeholder: "e.g. Ahmed Nashif",
  },
  {
    name: "officialEmail",
    label: "Official Institution Email",
    type: "text",
    required: true,
    placeholder: "admin@institution.edu.bd",
  },
  {
    name: "supportPhone",
    label: "Office Helpline / WhatsApp",
    type: "text",
    required: true,
    placeholder: "+880 1700-000000",
  },
  {
    name: "academicYear",
    label: "Active Academic Session / Year",
    type: "text",
    required: false,
    placeholder: "e.g. 2026",
  },
  {
    name: "website",
    label: "Institution Website / Portal URL",
    type: "url",
    required: false,
    placeholder: "https://institution.edu.bd",
  },
  {
    name: "headquartersAddress",
    label: "Campus Address / Location",
    type: "text",
    required: false,
    placeholder: "e.g. Chandgaon, Chattogram",
  },
];

const BusinessProfile = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState(null);

  // Fetch real assets from MongoDB
  const { assets: rawProfiles, loading, getAssets } = useAssets({
    type: "business_profile",
  });

  // Always merge MongoDB profiles with the guest/demo profile so it never starts empty
  const profiles = useMemo(() => {
    const list = rawProfiles && rawProfiles.length > 0 ? rawProfiles : [];
    const hasDemo = list.some((p) => (p.id || p._id) === "default_system_demo_profile");
    return hasDemo ? list : [PERMANENT_DEMO_PROFILE, ...list];
  }, [rawProfiles]);

  // Helper to get MongoDB ID
  const getProfileId = (profile) => profile?.id || profile?._id || null;

  // Sync active profile selection with localStorage on load/fetch
  useEffect(() => {
    if (profiles.length > 0) {
      const savedId = localStorage.getItem("active_business_profile_id");
      const exists = profiles.find((p) => getProfileId(p) === savedId);

      if (exists) {
        setActiveProfileId(savedId);
      } else {
        const firstId = getProfileId(profiles[0]);
        setActiveProfileId(firstId);
        localStorage.setItem("active_business_profile_id", firstId);
      }
    }
  }, [profiles]);

  // Handle switching active profile + full reload to sync Sidebar & dashboard modules
  const handleSelectProfile = (profile) => {
    const pId = getProfileId(profile);
    if (pId && pId !== activeProfileId) {
      setActiveProfileId(pId);
      localStorage.setItem("active_business_profile_id", pId);
      window.location.reload();
    }
  };

  // Close modal on 'Escape' key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  // Derive table columns automatically
  const columns = useMemo(
    () => [
      { key: "companyName", label: "Institution Name" },
      { key: "institutionType", label: "Category" },
      { key: "eiinNumber", label: "EIIN / Reg" },
      { key: "officialEmail", label: "Official Email" },
    ],
    []
  );

  const handleCreateSuccess = () => {
    setIsModalOpen(false);
    getAssets();
  };

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Top Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Institution & Campus Profiles
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage your educational centers, TVET institutes, or campuses and switch active workspaces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-gray-800 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Education Center</span>
        </button>
      </div>

      {/* Profile Switcher Cards Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Select Active Campus / Workspace
        </h2>

        {loading ? (
          <div className="text-xs text-gray-400 py-4">Loading institution profiles...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profiles.map((profile) => {
              const pId = getProfileId(profile);
              const data = profile.data || {};
              const isActive = activeProfileId === pId;
              const isDemo = pId === "default_system_demo_profile";

              return (
                <div
                  key={pId}
                  onClick={() => handleSelectProfile(profile)}
                  className={`relative p-5 rounded-xl border transition-all cursor-pointer bg-white shadow-sm hover:shadow ${
                    isActive
                      ? "border-gray-900 ring-2 ring-gray-900/10"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2.5 rounded-lg shrink-0 ${
                          isActive ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <GraduationCap size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {data.companyName || "Untitled Institution"}
                          </h3>
                          {isDemo && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
                              <Lock size={10} /> Default / Guest
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="inline-block text-[11px] font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                            {data.institutionType || "Institute"}
                          </span>
                          {data.shortCode && (
                            <span className="inline-block text-[10px] font-semibold text-gray-500 border border-gray-200 px-1.5 py-0.5 rounded">
                              {data.shortCode}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isActive && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-1.5 pt-3 border-t border-gray-100 text-xs text-gray-600">
                    {data.eiinNumber && (
                      <div className="flex items-center gap-2">
                        <Hash size={13} className="text-gray-400 shrink-0" />
                        <span>EIIN / Reg: {data.eiinNumber}</span>
                      </div>
                    )}
                    {data.officialEmail && (
                      <div className="flex items-center gap-2">
                        <Mail size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{data.officialEmail}</span>
                      </div>
                    )}
                    {data.supportPhone && (
                      <div className="flex items-center gap-2">
                        <Phone size={13} className="text-gray-400 shrink-0" />
                        <span>{data.supportPhone}</span>
                      </div>
                    )}
                    {data.headquartersAddress && (
                      <div className="flex items-center gap-2">
                        <MapPin size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{data.headquartersAddress}</span>
                      </div>
                    )}
                    {data.website && (
                      <div className="flex items-center gap-2">
                        <Globe size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{data.website}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main List Container / Table View */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <AssetManager
          type="business_profile"
          title="Manage All Institution Profiles"
          tableColumns={columns}
          TableComponent="alpha"
          ModalComponent="alpha"
        />
      </div>

      {/* Modal Popup for Creation */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 id="modal-title" className="text-lg font-semibold text-gray-900">
                Add New Education Center
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <UniversalDataCollectionTemplate
                title=""
                description="Register your school, TVET institute, or training center details."
                type="business_profile"
                fields={EDUCATION_PROFILE_FIELDS}
                onSuccess={handleCreateSuccess}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessProfile;