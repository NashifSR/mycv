"use client";

import React, { useMemo } from "react";

const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || image?.src || "";
};

const Testimonials = ({ items = [] }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return { quote: item.trim(), name: "", role: "", company: "", avatar: "" };
        }
        return {
          quote: String(
            item.quote || item.content || item.text || item.testimonial || ""
          ).trim(),
          name: String(item.name || item.author || "").trim(),
          role: String(item.role || item.title || "").trim(),
          company: String(item.company || item.organization || "").trim(),
          avatar: getImageUrl(item.avatar || item.image || item.photo),
        };
      })
      .filter((item) => item.quote);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-zinc-900">Testimonials</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {normalized.items.map((item, i) => (
          <figure
            key={i}
            className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <blockquote className="text-sm text-zinc-800 leading-relaxed">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              {item.avatar && (
                <img
                  src={item.avatar}
                  alt={item.name || "Testimonial author"}
                  className="h-10 w-10 rounded-full object-cover"
                  loading="lazy"
                />
              )}
              <div className="min-w-0">
                {item.name && (
                  <p className="text-sm font-medium text-zinc-900 truncate">
                    {item.name}
                  </p>
                )}
                {(item.role || item.company) && (
                  <p className="text-xs text-zinc-600 truncate">
                    {[item.role, item.company].filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;