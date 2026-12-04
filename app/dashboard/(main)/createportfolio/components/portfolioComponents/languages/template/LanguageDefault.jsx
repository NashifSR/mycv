"use client";

import React, { useMemo } from "react";
import { Languages } from "lucide-react";

const PROFICIENCY_SCORES = {
  native: 5,
  "mother tongue": 5,
  bilingual: 5,
  fluent: 4,
  "full professional": 4,
  c2: 5,
  c1: 4,
  advanced: 4,
  professional: 4,
  b2: 3,
  b1: 3,
  intermediate: 3,
  conversational: 3,
  working: 3,
  a2: 2,
  a1: 1,
  basic: 2,
  elementary: 2,
  beginner: 1,
};

const getScore = (proficiency = "", rawScore) => {
  if (typeof rawScore === "number" && !Number.isNaN(rawScore)) {
    return Math.max(1, Math.min(5, Math.round(rawScore)));
  }
  const key = String(proficiency || "")
    .trim()
    .toLowerCase();
  if (!key) return 0;
  for (const [token, score] of Object.entries(PROFICIENCY_SCORES)) {
    if (key.includes(token)) return score;
  }
  return 3;
};

const LanguageDefault = ({ items = [], languages = [] }) => {
  const normalizedLanguages = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(languages)
          ? languages
          : [];

    return rawList
      .map((lang, idx) => {
        if (!lang) return null;

        if (typeof lang === "string") {
          const name = lang.trim();
          return name
            ? {
                id: `lang-${idx}`,
                name,
                proficiency: "",
                note: "",
                score: 0,
              }
            : null;
        }

        if (typeof lang === "object") {
          const name = String(
            lang.name || lang.language || lang.title || lang.label || "",
          ).trim();
          if (!name) return null;

          const proficiency = String(
            lang.proficiency || lang.level || lang.fluency || "",
          ).trim();

          return {
            id: lang.id || `lang-${idx}`,
            name,
            proficiency,
            note: String(
              lang.note || lang.certification || lang.details || "",
            ).trim(),
            score: getScore(proficiency, lang.score ?? lang.rating),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, languages]);

  if (normalizedLanguages.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Languages size={22} className="text-amber-400" />
        Languages
      </h2>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {normalizedLanguages.map(({ id, name, proficiency, note, score }) => (
          <div
            key={id}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-white">{name}</p>
              {proficiency && (
                <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-amber-300">
                  {proficiency}
                </span>
              )}
            </div>

            {score > 0 && (
              <div
                className="mt-3 flex items-center gap-1.5"
                aria-label={`Proficiency level ${score} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1.5 flex-1 rounded-full ${
                      segment <= score ? "bg-amber-400" : "bg-white/10"
                    }`}
                  />
                ))}
              </div>
            )}

            {note && (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                {note}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default LanguageDefault;
