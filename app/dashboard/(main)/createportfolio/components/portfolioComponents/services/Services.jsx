"use client";

import React, { useMemo } from "react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const splitFeatures = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v || "").trim()).filter(Boolean);
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

const Services = ({ items = [] }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            title: item.trim(),
            description: "",
            features: [],
            link: "",
            price: "",
          };
        }
        return {
          title: String(item.title || item.name || item.service || "").trim(),
          description: String(item.description || item.summary || "").trim(),
          features: splitFeatures(item.features || item.bullets || item.includes),
          link: ensureUrl(item.link || item.url || ""),
          price: String(item.price || item.rate || "").trim(),
        };
      })
      .filter((item) => item.title);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-zinc-900">Services</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {normalized.items.map((item, i) => (
          <div
            key={i}
            className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <h3 className="font-semibold text-zinc-900">{item.title}</h3>
            {item.price && (
              <p className="mt-1 text-sm font-medium text-zinc-700">
                {item.price}
              </p>
            )}
            {item.description && (
              <p className="mt-2 text-sm text-zinc-700 leading-relaxed">
                {item.description}
              </p>
            )}
            {item.features.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-zinc-700">
                {item.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-zinc-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            )}
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-medium text-zinc-900 hover:underline"
              >
                Learn more →
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Services;