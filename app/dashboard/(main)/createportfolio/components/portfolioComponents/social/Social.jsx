"use client";

import React, { useMemo } from "react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const PLATFORM_LABELS = {
  linkedin: "LinkedIn",
  github: "GitHub",
  twitter: "Twitter",
  x: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  dribbble: "Dribbble",
  behance: "Behance",
  medium: "Medium",
  stackoverflow: "Stack Overflow",
  website: "Website",
};

const labelFor = (platform) => {
  const key = String(platform || "").toLowerCase().trim();
  return PLATFORM_LABELS[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : "");
};

const Social = ({ profile = {}, socials = [] }) => {
  const normalized = useMemo(() => {
    const safeProfile = profile && typeof profile === "object" ? profile : {};
    const safeSocials = Array.isArray(socials) ? socials.filter(Boolean) : [];

    const fromArray = safeSocials
      .map((item) => {
        if (typeof item === "string") {
          return { platform: "", label: "", url: ensureUrl(item) };
        }
        const platform = String(item.platform || item.type || item.name || "").trim();
        const url = ensureUrl(item.url || item.link || item.href || "");
        return {
          platform,
          label: String(item.label || "").trim() || labelFor(platform),
          url,
        };
      })
      .filter((item) => item.url);

    const fromProfile = ["website", "linkedin", "github", "twitter", "facebook", "instagram", "youtube"]
      .map((key) => {
        const url = ensureUrl(safeProfile[key]);
        return url
          ? { platform: key, label: labelFor(key), url }
          : null;
      })
      .filter(Boolean);

    const merged = [...fromProfile, ...fromArray];

    const seen = new Set();
    const unique = merged.filter((item) => {
      if (seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    });

    return { items: unique, hasContent: unique.length > 0 };
  }, [profile, socials]);

  if (!normalized.hasContent) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-zinc-900">Social</h2>
      <ul className="flex flex-wrap gap-3">
        {normalized.items.map((item) => (
          <li key={item.url}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-50 transition"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Social;