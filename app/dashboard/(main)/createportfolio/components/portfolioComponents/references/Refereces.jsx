"use client";

import React, { useMemo } from "react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const References = ({ items = [] }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            name: item.trim(),
            role: "",
            company: "",
            email: "",
            phone: "",
            linkedin: "",
            note: "",
          };
        }
        const email = String(item.email || "").trim();
        const phone = String(item.phone || item.mobile || "").trim();
        return {
          name: String(item.name || item.fullName || "").trim(),
          role: String(item.role || item.title || item.position || "").trim(),
          company: String(item.company || item.organization || "").trim(),
          email,
          emailHref: email ? `mailto:${email}` : "",
          phone,
          phoneHref: phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : "",
          linkedin: ensureUrl(item.linkedin || item.url || ""),
          note: String(item.note || item.relationship || "").trim(),
        };
      })
      .filter((item) => item.name);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-zinc-900">References</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {normalized.items.map((item, i) => (
          <div
            key={i}
            className="rounded-lg border border-zinc-200 bg-white p-4"
          >
            <p className="font-medium text-zinc-900">{item.name}</p>
            {(item.role || item.company) && (
              <p className="text-sm text-zinc-600">
                {[item.role, item.company].filter(Boolean).join(", ")}
              </p>
            )}
            {item.note && (
              <p className="mt-1 text-xs text-zinc-500">{item.note}</p>
            )}
            <ul className="mt-3 space-y-1 text-sm text-zinc-700">
              {item.email && (
                <li>
                  <a
                    href={item.emailHref}
                    className="text-zinc-600 hover:underline break-all"
                  >
                    {item.email}
                  </a>
                </li>
              )}
              {item.phone && (
                <li>
                  <a
                    href={item.phoneHref}
                    className="text-zinc-600 hover:underline"
                  >
                    {item.phone}
                  </a>
                </li>
              )}
              {item.linkedin && (
                <li>
                  <a
                    href={item.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-600 hover:underline"
                  >
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default References;