"use client";

import React, { useMemo } from "react";
import {
  Share2,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Youtube,
  Instagram,
  Facebook,
  ExternalLink,
  Link2,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const PLATFORM_META = {
  website: { label: "Website", icon: Globe },
  portfolio: { label: "Portfolio", icon: Globe },
  linkedin: { label: "LinkedIn", icon: Linkedin },
  github: { label: "GitHub", icon: Github },
  twitter: { label: "X / Twitter", icon: Twitter },
  x: { label: "X / Twitter", icon: Twitter },
  youtube: { label: "YouTube", icon: Youtube },
  instagram: { label: "Instagram", icon: Instagram },
  facebook: { label: "Facebook", icon: Facebook },
};

const resolvePlatform = (rawKey = "", rawLabel = "") => {
  const key = String(rawKey || rawLabel || "")
    .trim()
    .toLowerCase();
  const matched = PLATFORM_META[key];
  return {
    label:
      String(rawLabel || "").trim() ||
      matched?.label ||
      (key ? key.charAt(0).toUpperCase() + key.slice(1) : "Link"),
    Icon: matched?.icon || Link2,
  };
};

const SocialDefault = ({
  items = [],
  socials = [],
  socialLinks = [],
  profile = {},
}) => {
  const entries = useMemo(() => {
    const rawList = Array.isArray(items) && items.length > 0
      ? items
      : Array.isArray(socials) && socials.length > 0
      ? socials
      : Array.isArray(socialLinks) && socialLinks.length > 0
      ? socialLinks
      : [];

    const normalized = [];
    const seenUrls = new Set();

    const pushLink = (platformKey, urlValue, labelValue = "", handleValue = "") => {
      const href = ensureUrl(urlValue);
      if (!href || seenUrls.has(href)) return;
      seenUrls.add(href);

      const { label, Icon } = resolvePlatform(platformKey, labelValue);
      normalized.push({
        id: `${platformKey || label}-${normalized.length}`,
        label,
        handle: String(handleValue || "").trim(),
        href,
        Icon,
      });
    };

    for (const entry of rawList) {
      if (!entry) continue;
      if (typeof entry === "string") {
        pushLink("link", entry);
      } else if (typeof entry === "object") {
        pushLink(
          entry.platform || entry.network || entry.type || entry.name || entry.label,
          entry.url || entry.link || entry.href || entry.value,
          entry.label || entry.name || entry.platform,
          entry.handle || entry.username || "",
        );
      }
    }

    const socialObj =
      profile?.socials && typeof profile.socials === "object" && !Array.isArray(profile.socials)
        ? profile.socials
        : profile?.social && typeof profile.social === "object" && !Array.isArray(profile.social)
        ? profile.social
        : {};

    for (const [key, val] of Object.entries(socialObj)) {
      if (val) pushLink(key, val);
    }

    const fallbackFields = [
      ["website", profile?.website],
      ["linkedin", profile?.linkedin],
      ["github", profile?.github],
      ["twitter", profile?.twitter],
      ["youtube", profile?.youtube],
      ["instagram", profile?.instagram],
      ["facebook", profile?.facebook],
    ];

    for (const [key, val] of fallbackFields) {
      if (val) pushLink(key, val);
    }

    return normalized;
  }, [items, socials, socialLinks, profile]);

  if (entries.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Share2 size={22} className="text-amber-400" />
        Social &amp; Links
      </h2>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(({ id, label, handle, href, Icon }) => (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5 transition hover:border-amber-400/40 hover:bg-white/[0.05]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-400 transition group-hover:border-amber-400/40">
                <Icon size={17} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white transition group-hover:text-amber-300">
                  {label}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {handle || href.replace(/^https?:\/\//, "")}
                </p>
              </div>
            </div>

            <ExternalLink
              size={14}
              className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-300"
            />
          </a>
        ))}
      </div>
    </section>
  );
};

export default SocialDefault;