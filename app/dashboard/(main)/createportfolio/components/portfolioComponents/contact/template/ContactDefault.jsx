"use client";

import React, { useMemo, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  MessageSquare,
  Clock,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const LinkedInIcon = ({ size = 14, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45z" />
  </svg>
);

const GitHubIcon = ({ size = 14, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-2.1c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.12v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z" />
  </svg>
);

const ContactDefault = ({
  contact = {},
  items = [],
  profile = {},
  telHref: externalTelHref = "",
  ensureUrl: externalEnsureUrl,
}) => {
  const [copiedKey, setCopiedKey] = useState("");

  const normalizeUrl = externalEnsureUrl || ensureUrl;

  const info = useMemo(() => {
    const firstItem =
      Array.isArray(items) && items.length > 0 && typeof items[0] === "object"
        ? items[0]
        : {};
    const src = { ...profile, ...firstItem, ...(contact || {}) };

    const email = String(
      src.email || src.contactEmail || src.mail || ""
    ).trim();
    const phone = String(
      src.phone || src.mobile || src.telephone || src.tel || ""
    ).trim();
    const location = String(
      src.location || src.address || src.city || ""
    ).trim();
    const availability = String(
      src.availability || src.status || src.responseTime || ""
    ).trim();
    const note = String(
      src.note || src.message || src.description || src.summary || ""
    ).trim();

    const cleanTel = phone.replace(/[^+\d]/g, "");
    const telHref =
      externalTelHref || (cleanTel ? `tel:${cleanTel}` : "");

    const links = [
      {
        key: "website",
        label: "Website",
        href: normalizeUrl(src.website || src.portfolio),
        Icon: Globe,
      },
      {
        key: "linkedin",
        label: "LinkedIn",
        href: normalizeUrl(src.linkedin),
        Icon: LinkedInIcon,
      },
      {
        key: "github",
        label: "GitHub",
        href: normalizeUrl(src.github),
        Icon: GitHubIcon,
      },
    ].filter((entry) => Boolean(entry.href));

    return {
      email,
      phone,
      telHref,
      location,
      availability,
      note,
      links,
    };
  }, [contact, items, profile, externalTelHref, normalizeUrl]);

  const handleCopy = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? "" : prev));
      }, 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const hasContent = Boolean(
    info.email ||
      info.phone ||
      info.location ||
      info.availability ||
      info.note ||
      info.links.length > 0
  );

  if (!hasContent) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
          <MessageSquare size={22} className="text-amber-400" />
          Contact
        </h2>

        {info.availability && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Clock size={12} />
            {info.availability}
          </span>
        )}
      </div>

      {info.note && (
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
          {info.note}
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {info.email && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-amber-400/35 hover:bg-white/[0.04]">
            <a
              href={`mailto:${info.email}`}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-400">
                <Mail size={17} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </p>
                <p className="truncate text-sm font-bold text-white transition hover:text-amber-300">
                  {info.email}
                </p>
              </div>
            </a>

            <button
              type="button"
              onClick={() => handleCopy("email", info.email)}
              aria-label="Copy email address"
              className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-slate-400 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              {copiedKey === "email" ? (
                <Check size={14} className="text-amber-400" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>
        )}

        {info.phone && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-amber-400/35 hover:bg-white/[0.04]">
            <a
              href={info.telHref || "#"}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-400">
                <Phone size={17} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </p>
                <p className="truncate text-sm font-bold text-white transition hover:text-amber-300">
                  {info.phone}
                </p>
              </div>
            </a>

            <button
              type="button"
              onClick={() => handleCopy("phone", info.phone)}
              aria-label="Copy phone number"
              className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-slate-400 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              {copiedKey === "phone" ? (
                <Check size={14} className="text-amber-400" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>
        )}

        {info.location && (
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-amber-400/35 hover:bg-white/[0.04]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-400">
              <MapPin size={17} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Location
              </p>
              <p className="truncate text-sm font-bold text-white">
                {info.location}
              </p>
            </div>
          </div>
        )}
      </div>

      {info.links.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/[0.08] pt-5">
          {info.links.map(({ key, label, href, Icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              <Icon size={14} className="text-amber-400" />
              <span>{label}</span>
              <ExternalLink size={12} className="text-slate-400" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export default ContactDefault;