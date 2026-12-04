"use client";

import React from "react";
import {
  MapPin,
  Phone,
  Mail,
  Building2,
  GraduationCap,
  User,
  Globe,
  Code2,
  BriefcaseBusiness,
} from "lucide-react";

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const formatEducationSummary = (education) => {
  if (!education) return "";
  if (typeof education === "string") return education.trim();

  const items = Array.isArray(education) ? education : [education];
  for (const entry of items) {
    if (!entry) continue;
    if (typeof entry === "string") {
      const text = entry.trim();
      if (text) return text;
    } else if (typeof entry === "object") {
      const text = [
        entry.qualification || entry.degree || "",
        entry.fieldOfStudy || "",
        entry.institution || entry.school || "",
      ]
        .filter(Boolean)
        .join(" • ");
      if (text) return text;
    }
  }
  return "";
};

const HeroDefault = ({ profile = {}, media = {}, badges = [], telHref = "" }) => {
  const fullName = profile.fullName || "Unnamed Portfolio";
  const role = profile.professionalTitle || profile.role || profile.profession || "";
  const organization = profile.organization || profile.company || profile.experience?.[0]?.company || "";
  const location = profile.location || "";
  const phone = profile.phone || profile.mobile || "";
  const email = profile.email || "";
  const educationText = profile.educationText || formatEducationSummary(profile.education);
  const portraitUrl = getImageUrl(media?.heroPortrait) || getImageUrl(profile?.media?.heroPortrait);

  const resolvedTelHref = telHref || (phone ? `tel:${String(phone).replace(/[^+\d]/g, "")}` : "");

  const badgeList = Array.isArray(badges)
    ? badges.filter(Boolean)
    : Array.isArray(profile.badges)
    ? profile.badges.filter(Boolean)
    : [];

  return (
    <header className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {portraitUrl ? (
            <img
              src={portraitUrl}
              alt={fullName}
              className="h-24 w-24 shrink-0 rounded-2xl border border-white/10 object-cover object-top"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
              <User size={14} />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {fullName}
            </h1>

            {(role || organization) && (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-amber-300">
                {role && <span>{role}</span>}
                {role && organization && <span className="text-slate-500">•</span>}
                {organization && (
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <Building2 size={14} className="text-amber-400" />
                    <span>{organization}</span>
                  </span>
                )}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
              {location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-amber-400" />
                  <span>{location}</span>
                </span>
              )}

              {educationText && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap size={13} className="text-amber-400" />
                  <span>{educationText}</span>
                </span>
              )}
            </div>

            {badgeList.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {badgeList.map((badge, idx) => (
                  <span
                    key={`${badge}-${idx}`}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {phone && resolvedTelHref && (
            <a
              href={resolvedTelHref}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Phone size={14} />
              <span>{phone}</span>
            </a>
          )}

          {email && (
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              <Mail size={14} className="text-amber-400" />
              <span>Email</span>
            </a>
          )}

          {profile.website && (
            <a
              href={ensureUrl(profile.website)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              <Globe size={14} className="text-amber-400" />
              <span>Website</span>
            </a>
          )}

          {profile.linkedin && (
            <a
              href={ensureUrl(profile.linkedin)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              <BriefcaseBusiness size={14} className="text-amber-400" />
              <span>LinkedIn</span>
            </a>
          )}

          {profile.github && (
            <a
              href={ensureUrl(profile.github)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
            >
              <Code2 size={14} className="text-amber-400" />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default HeroDefault;