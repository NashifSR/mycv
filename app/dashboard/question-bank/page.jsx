"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";
import { HelpCircle, Plus, X } from "lucide-react";

const QUESTION_FORM_FIELDS = [
  {
    name: "questionText",
    label: "Question Text / Prompt",
    type: "textarea",
    required: true,
    placeholder: "Type the question prompt or problem statement...",
  },
  {
    name: "questionType",
    label: "Question Format",
    type: "select",
    required: true,
    options: [
      { label: "Multiple Choice (MCQ)", value: "mcq" },
      { label: "Multiple Answer (Multi-Select)", value: "multi_answer" },
      { label: "Matching (Terms / Definitions)", value: "matching" },
      { label: "Written / Descriptive (Subjective)", value: "written" },
      { label: "True / False", value: "true_false" },
      { label: "Fill in the Blank", value: "fill_blank" },
    ],
  },
  {
    name: "category",
    label: "Topic / Subject Category",
    type: "text",
    required: true,
    placeholder: "e.g. JavaScript Closures, Workshop Safety, Engine Fundamentals",
  },
  {
    name: "difficulty",
    label: "Difficulty Level",
    type: "select",
    required: true,
    options: [
      { label: "Easy / Beginner", value: "easy" },
      { label: "Medium / Intermediate", value: "medium" },
      { label: "Hard / Advanced", value: "hard" },
    ],
  },
  {
    name: "marks",
    label: "Score / Allocated Marks",
    type: "number",
    required: true,
    placeholder: "e.g. 1, 2, 5, 10",
  },
  {
    name: "options",
    label: "Answer Options (For MCQ / Multiple Choice: separate by commas or lines)",
    type: "textarea",
    required: false,
    placeholder: "Option A: ...\nOption B: ...\nOption C: ...\nOption D: ...",
  },
  {
    name: "correctAnswer",
    label: "Correct Answer / Rubric Key",
    type: "textarea",
    required: true,
    placeholder: "Specify the correct option or key evaluation criteria for written grading...",
  },
  {
    name: "explanation",
    label: "Explanation / Feedback",
    type: "textarea",
    required: false,
    placeholder: "Explain why this answer is correct to help students during post-test review...",
  },
];

const QuestionBankPage = () => {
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
      { key: "questionText", label: "Question" },
      { key: "questionType", label: "Type" },
      { key: "category", label: "Topic" },
      { key: "difficulty", label: "Difficulty" },
      { key: "marks", label: "Marks" },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6 bg-zinc-50 min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-zinc-200">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <HelpCircle size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Question Bank Repository
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Create and organize reusable questions across courses, formats (MCQs, written, matching), and difficulty tiers.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          <Plus size={15} />
          <span>Add New Question</span>
        </button>
      </div>

      {/* Main Table View */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-zinc-200">
        <AssetManager
          type="question"
          title="Question Bank Pool"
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
                Author New Question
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
                description="Add questions with answer keys, scoring values, and rubric explanations."
                type="question"
                business="lms"
                fields={QUESTION_FORM_FIELDS}
                onSuccessCallback={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBankPage;
