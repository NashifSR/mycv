"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";
import { BookOpen, Plus, X } from "lucide-react";

const COURSE_FORM_FIELDS = [
  {
    name: "title",
    label: "Course Title",
    type: "text",
    required: true,
    placeholder: "e.g. Full-Stack Web Development, Certified Electrician",
  },
  {
    name: "code",
    label: "Course Code",
    type: "text",
    required: true,
    placeholder: "e.g. FSWD-101, ELEC-201",
  },
  {
    name: "category",
    label: "Subject / Category",
    type: "select",
    required: true,
    options: [
      { label: "Technical & Vocational", value: "Technical & Vocational" },
      { label: "Computer Science & IT", value: "Computer Science & IT" },
      { label: "Business & Management", value: "Business & Management" },
      { label: "Language & Communication", value: "Language & Communication" },
      { label: "General Science & Math", value: "General Science & Math" },
    ],
  },
  {
    name: "instructor",
    label: "Lead Teacher / Instructor",
    type: "text",
    required: false,
    placeholder: "e.g. Engr. Tanvir Ahmed",
  },
  {
    name: "durationHours",
    label: "Estimated Duration (Hours)",
    type: "number",
    required: false,
    placeholder: "e.g. 60",
  },
  {
    name: "price",
    label: "Course Fee / Tuition (BDT)",
    type: "number",
    required: false,
    placeholder: "e.g. 5000",
  },
  {
    name: "status",
    label: "Course Status",
    type: "select",
    required: true,
    options: [
      { label: "Published (Active)", value: "published" },
      { label: "Draft", value: "draft" },
      { label: "Archived", value: "archived" },
    ],
  },
  {
    name: "description",
    label: "Course Overview & Objectives",
    type: "textarea",
    required: false,
    placeholder: "Summarize learning objectives, target audience, and syllabus outline...",
  },
];

const CoursesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const columns = useMemo(
    () => [
      { key: "code", label: "Code" },
      { key: "title", label: "Course Title" },
      { key: "category", label: "Category" },
      { key: "instructor", label: "Instructor" },
      { key: "status", label: "Status" },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6 bg-zinc-50 min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-zinc-200">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Courses & Learning Content
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Manage training curriculums, lesson modules, instructors, and student course access.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          <Plus size={15} />
          <span>Create New Course</span>
        </button>
      </div>

      {/* Main Table View */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-zinc-200">
        <AssetManager
          type="course"
          title="Published & Draft Courses"
          tableColumns={columns}
          TableComponent="alpha"
          ModalComponent="alpha"
        />
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
              <h3 className="text-base font-bold text-zinc-950">
                Register New Training Course
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <UniversalDataCollectionTemplate
                title=""
                description="Define syllabus details, category, estimated hours, and pricing for this course."
                type="course"
                business="lms"
                fields={COURSE_FORM_FIELDS}
                onSuccessCallback={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
