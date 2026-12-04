"use client";

import React, { useMemo } from "react";
import {
  GraduationCap,
  Calendar,
  MapPin,
  Award,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const EducationDefault = ({ items = [], education = [] }) => {
  const normalizedEducation = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(education)
        ? education
        : [];

    return rawList
      .map((item, idx) => {
        if (!item) return null;

        if (typeof item === "string") {
          const degree = item.trim();
          return degree
            ? {
                id: `edu-${idx}`,
                degree,
                institution: "",
                location: "",
                dateRange: "",
                grade: "",
                description: "",
                highlights: [],
                href: "",
              }
            : null;
        }

        if (typeof item === "object") {
          const degreeBase = String(
            item.degree ||
              item.title ||
              item.program ||
              item.qualification ||
              ""
          ).trim();
          const field = String(
            item.field || item.major || item.fieldOfStudy || item.subject || ""
          ).trim();
          const degree =
            degreeBase && field && !degreeBase.toLowerCase().includes(field.toLowerCase())
              ? `${degreeBase} in ${field}`
              : degreeBase || field;

          const institution = String(
            item.institution ||
              item.school ||
              item.university ||
              item.college ||
              ""
          ).trim();

          if (!degree && !institution) return null;

          const startDate = String(
            item.startDate || item.from || item.startYear || ""
          ).trim();
          const endDate = String(
            item.endDate ||
              item.to ||
              item.graduationYear ||
              (item.current ? "Present" : "")
          ).trim();
          const dateRange = [
            startDate,
            endDate || (startDate ? "Present" : ""),
          ]
            .filter(Boolean)
            .join(" – ");

          const rawGrade =
            item.gpa || item.grade || item.cgpa || item.score || "";
          const grade =
            typeof rawGrade === "object" && rawGrade !== null
              ? String(rawGrade.value || rawGrade.score || "").trim()
              : String(rawGrade).trim();

          const rawHighlights =
            item.highlights || item.honors || item.activities || [];
          const highlights = Array.isArray(rawHighlights)
            ? rawHighlights
                .map((h) =>
                  typeof h === "string"
                    ? h.trim()
                    : String(h?.label || h?.text || h?.description || "").trim()
                )
                .filter(Boolean)
            : [];

          return {
            id: item.id || `edu-${idx}`,
            degree: degree || "Academic Program",
            institution,
            location: String(item.location || item.city || "").trim(),
            dateRange:
              dateRange || String(item.period || item.year || "").trim(),
            grade,
            description: String(
              item.description || item.summary || item.details || ""
            ).trim(),
            highlights,
            href: ensureUrl(item.link || item.url || item.website),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, education]);

  if (normalizedEducation.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <GraduationCap size={22} className="text-amber-400" />
        Education
      </h2>

      <div className="mt-6 space-y-4">
        {normalizedEducation.map(
          ({
            id,
            degree,
            institution,
            location,
            dateRange,
            grade,
            description,
            highlights,
            href,
          }) => (
            <article
              key={id}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{degree}</h3>
                    {grade && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        <Award size={11} />
                        {grade}
                      </span>
                    )}
                  </div>

                  {(institution || location) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-amber-300">
                      {institution && (
                        <span>
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              {institution}
                              <ExternalLink size={12} />
                            </a>
                          ) : (
                            institution
                          )}
                        </span>
                      )}
                      {location && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={12} className="text-amber-400" />
                          {location}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {dateRange && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={12} className="text-amber-400/80" />
                    {dateRange}
                  </span>
                )}
              </div>

              {description && (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                  {description}
                </p>
              )}

              {highlights.length > 0 && (
                <ul className="mt-3.5 space-y-1.5 border-t border-white/[0.07] pt-3">
                  {highlights.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                    >
                      <CheckCircle2
                        size={13}
                        className="mt-0.5 shrink-0 text-amber-400"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default EducationDefault;