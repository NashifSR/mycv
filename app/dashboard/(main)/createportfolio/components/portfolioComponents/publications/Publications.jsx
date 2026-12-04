"use client";

import React, { useMemo } from "react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const formatDate = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const match = raw.match(/^(\d{4})-(\d{2})$/);
  if (!match) return raw;
  const [, year, month] = match;
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const Publications = ({ items = [] }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            title: item.trim(),
            authors: "",
            venue: "",
            date: "",
            link: "",
            doi: "",
          };
        }
        return {
          title: String(item.title || item.name || "").trim(),
          authors: String(item.authors || item.author || "").trim(),
          venue: String(
            item.venue || item.journal || item.publisher || item.conference || ""
          ).trim(),
          date: formatDate(item.date || item.publishedAt || item.year),
          link: ensureUrl(item.link || item.url || ""),
          doi: String(item.doi || "").trim(),
        };
      })
      .filter((item) => item.title);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-zinc-900">Publications</h2>
      <ol className="space-y-4">
        {normalized.items.map((item, i) => (
          <li
            key={i}
            className="rounded-lg border border-zinc-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-zinc-900">
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </p>
                {item.authors && (
                  <p className="mt-1 text-sm text-zinc-700">{item.authors}</p>
                )}
                {(item.venue || item.doi) && (
                  <p className="mt-1 text-sm italic text-zinc-600">
                    {item.venue}
                    {item.venue && item.doi && " · "}
                    {item.doi && <span className="not-italic">DOI: {item.doi}</span>}
                  </p>
                )}
              </div>
              {item.date && (
                <span className="text-xs text-zinc-500 whitespace-nowrap">
                  {item.date}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Publications;