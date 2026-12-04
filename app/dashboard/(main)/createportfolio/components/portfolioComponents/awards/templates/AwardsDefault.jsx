"use client";

import React, { useMemo } from "react";
import {
  Trophy,
  Building2,
  Calendar,
  ExternalLink,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const AwardsDefault = ({ items = [], awards = [], honors = [] }) => {
  const normalizedAwards = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(awards) && awards.length > 0
        ? awards
        : Array.isArray(honors)
        ? honors
        : [];

    return rawList
      .map((award, idx) => {
        if (!award) return null;

        if (typeof award === "string") {
          const title = award.trim();
          return title
            ? {
                id: `award-${idx}`,
                title,
                issuer: "",
                date: "",
                category: "",
                description: "",
                href: "",
              }
            : null;
        }

        if (typeof award === "object") {
          const title = String(
            award.title || award.name || award.award || award.honor || ""
          ).trim();
          if (!title) return null;

          return {
            id: award.id || `award-${idx}`,
            title,
            issuer: String(
              award.issuer ||
                award.organization ||
                award.awardedBy ||
                award.institution ||
                ""
            ).trim(),
            date: String(
              award.date || award.year || award.receivedDate || ""
            ).trim(),
            category: String(
              award.category || award.type || award.recognition || ""
            ).trim(),
            description: String(
              award.description || award.summary || award.details || ""
            ).trim(),
            href: ensureUrl(award.link || award.url || award.certificateUrl),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, awards, honors]);

  if (normalizedAwards.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Trophy size={22} className="text-amber-400" />
        Awards &amp; Honors
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {normalizedAwards.map(
          ({ id, title, issuer, date, category, description, href }) => (
            <article
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {category && (
                      <span className="mb-1.5 inline-block rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {category}
                      </span>
                    )}
                    <h3 className="text-base font-bold text-white">{title}</h3>
                  </div>

                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                    >
                      Details <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {(issuer || date) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    {issuer && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                        <Building2 size={12} className="text-amber-400" />
                        {issuer}
                      </span>
                    )}
                    {date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-amber-400/80" />
                        {date}
                      </span>
                    )}
                  </div>
                )}

                {description && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                    {description}
                  </p>
                )}
              </div>
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default AwardsDefault;