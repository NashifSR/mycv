"use client";

import React, { useMemo } from "react";
import {
  BookOpen,
  Calendar,
  ExternalLink,
  Users,
  FileText,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const PublicationsDefault = ({ items = [], publications = [] }) => {
  const normalizedPublications = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(publications)
        ? publications
        : [];

    return rawList
      .map((pub, idx) => {
        if (!pub) return null;

        if (typeof pub === "string") {
          const title = pub.trim();
          return title
            ? {
                id: `pub-${idx}`,
                title,
                publisher: "",
                date: "",
                type: "",
                authors: "",
                identifier: "",
                summary: "",
                href: "",
              }
            : null;
        }

        if (typeof pub === "object") {
          const title = String(
            pub.title || pub.name || pub.headline || ""
          ).trim();
          if (!title) return null;

          const rawAuthors = pub.authors || pub.coAuthors || pub.author || "";
          const authors = Array.isArray(rawAuthors)
            ? rawAuthors
                .map((a) =>
                  typeof a === "string" ? a.trim() : String(a?.name || "").trim()
                )
                .filter(Boolean)
                .join(", ")
            : String(rawAuthors).trim();

          return {
            id: pub.id || `pub-${idx}`,
            title,
            publisher: String(
              pub.publisher || pub.journal || pub.venue || pub.platform || ""
            ).trim(),
            date: String(
              pub.date || pub.publishedDate || pub.issueDate || pub.year || ""
            ).trim(),
            type: String(pub.type || pub.category || "").trim(),
            authors,
            identifier: String(pub.doi || pub.isbn || pub.identifier || "").trim(),
            summary: String(
              pub.summary || pub.abstract || pub.description || ""
            ).trim(),
            href: ensureUrl(
              pub.link ||
                pub.url ||
                (pub.doi ? `https://doi.org/${String(pub.doi).replace(/^https?:\/\/doi\.org\//i, "")}` : "")
            ),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, publications]);

  if (normalizedPublications.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <BookOpen size={22} className="text-amber-400" />
        Publications &amp; Research
      </h2>

      <div className="mt-6 space-y-4">
        {normalizedPublications.map(
          ({
            id,
            title,
            publisher,
            date,
            type,
            authors,
            identifier,
            summary,
            href,
          }) => (
            <article
              key={id}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{title}</h3>
                    {type && (
                      <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {type}
                      </span>
                    )}
                  </div>

                  {(publisher || identifier) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-amber-300">
                      {publisher && <span>{publisher}</span>}
                      {identifier && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <FileText size={12} className="text-amber-400/80" />
                          {identifier}
                        </span>
                      )}
                    </div>
                  )}

                  {authors && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <Users size={12} className="shrink-0 text-amber-400/80" />
                      <span>{authors}</span>
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {date && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar size={12} className="text-amber-400/80" />
                      {date}
                    </span>
                  )}

                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:border-amber-400/40 hover:bg-amber-400/10"
                    >
                      Read <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              {summary && (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                  {summary}
                </p>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default PublicationsDefault;