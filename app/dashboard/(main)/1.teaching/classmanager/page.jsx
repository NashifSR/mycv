"use client";

import React from "react";
import { useRouter } from "next/navigation";

import AssetManager from "@/API/ui/AssetManager";
import { School, Plus } from "lucide-react";

// ============================================================
// TABLE CONFIGURATION
// ============================================================

const CLASS_TABLE_COLUMNS = [
  { key: "code", label: "Code" },
  { key: "title", label: "Grade / Class" },
  { key: "instructor", label: "Teacher" },
  { key: "capacity", label: "Capacity" },
  { key: "schedule", label: "Schedule" },
  { key: "status", label: "Status" },
];

// ============================================================
// PAGE COMPONENT
// ============================================================

const ClassManager = () => {
  const router = useRouter();

  const handleCreateClass = () => {
    router.push("/dashboard/1.teaching/classmanager/createClass");
  };

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-6">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Class & Grade Manager
            </h1>

            <p className="mt-0.5 text-xs text-zinc-500">
              Manage the grades and courses offered by your institution.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCreateClass}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
        >
          <Plus size={15} />
          <span>Create New Class</span>
        </button>
      </div>

      {/* REGISTERED CLASSES */}

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <AssetManager
          type="class"
          title="Registered Classes & Grades"
          tableColumns={CLASS_TABLE_COLUMNS}
          TableComponent="alpha"
          ModalComponent="alpha"
        />
      </div>
    </div>
  );
};

export default ClassManager;
