"use client";

import React, { useMemo } from "react";
import {
  BriefcaseBusiness,
  Calendar,
  MapPin,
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

const ExperienceDefault = ({ items = [], experience = [] }) => {
  const normalizedExperience = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(experience)
        ? experience
        : [];

    return rawList
      .map((item, idx) => {
        if (!item) return null;

        if (typeof item === "string") {
          const position = item.trim();
          return position
            ? {
                id: `exp-${idx}`,
                position,
                company: "",
                location: "",
                employmentType: "",
                dateRange: "",
                description: "",
                highlights: [],
                href: "",
              }
            : null;
        }

        if (typeof item === "object") {
          const position = String(
            item.position || item.role || item.title || item.jobTitle || ""
          ).trim();
          const company = String(
            item.company || item.organization || item.employer || ""
          ).trim();

          if (!position && !company) return null;

          const startDate = String(item.startDate || item.from || "").trim();
          const endDate = String(
            item.endDate || item.to || (item.current ? "Present" : "")
          ).trim();
          const dateRange = [
            startDate,
            endDate || (startDate ? "Present" : ""),
          ]
            .filter(Boolean)
            .join(" – ");

          const rawHighlights =
            item.highlights || item.achievements || item.responsibilities || [];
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
            id: item.id || `exp-${idx}`,
            position: position || "Role",
            company,
            location: String(item.location || item.city || "").trim(),
            employmentType: String(
              item.employmentType || item.type || ""
            ).trim(),
            dateRange:
              dateRange || String(item.period || item.duration || "").trim(),
            description: String(
              item.description || item.summary || item.details || ""
            ).trim(),
            highlights,
            href: ensureUrl(item.link || item.url || item.companyUrl),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, experience]);

  if (normalizedExperience.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <BriefcaseBusiness size={22} className="text-amber-400" />
        Work Experience
      </h2>

      <div className="mt-6 space-y-4">
        {normalizedExperience.map(
          ({
            id,
            position,
            company,
            location,
            employmentType,
            dateRange,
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
                    <h3 className="text-base font-bold text-white">
                      {position}
                    </h3>
                    {employmentType && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        {employmentType}
                      </span>
                    )}
                  </div>

                  {(company || location) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-amber-300">
                      {company && (
                        <span>
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              {company}
                              <ExternalLink size={12} />
                            </a>
                          ) : (
                            company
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

export default ExperienceDefault;