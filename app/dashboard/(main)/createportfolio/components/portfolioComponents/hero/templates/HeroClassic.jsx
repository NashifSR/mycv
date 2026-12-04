"use client";

import React from "react";
import {
  Phone,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  User,
} from "lucide-react";

const formatEducationDisplay = (education, fallbackText = "") => {
  if (typeof education === "string" && education.trim()) {
    return education.trim();
  }

  const entries = Array.isArray(education)
    ? education
    : education && typeof education === "object"
    ? [education]
    : [];

  for (const item of entries) {
    if (typeof item === "string" && item.trim()) {
      return item.trim();
    }
    if (item && typeof item === "object") {
      const text = [
        item.qualification || item.degree || "",
        item.fieldOfStudy || "",
        item.institution || item.school || "",
      ]
        .filter(Boolean)
        .join(" • ");
      if (text) return text;
    }
  }

  return typeof fallbackText === "string" ? fallbackText.trim() : "";
};

const HeroClassic = ({ profile = {}, media = {}, badges = [], telHref = "" }) => {
  const educationDisplay = formatEducationDisplay(
    profile?.education,
    profile?.educationText
  );

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
      {media?.heroPortrait && (
        <div className="absolute inset-0">
          <img
            src={media.heroPortrait}
            alt={profile.fullName || "Profile"}
            className="h-full w-full object-cover object-center opacity-20 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/90 to-[#0B0F17]/60" />
        </div>
      )}

      <div className="relative flex flex-col gap-7 p-6 sm:flex-row sm:items-center sm:p-10">
        {media?.heroPortrait ? (
          <img
            src={media.heroPortrait}
            alt={profile.fullName || "Profile"}
            className="h-40 w-40 shrink-0 rounded-3xl border-2 border-white/10 object-cover object-top shadow-2xl sm:h-52 sm:w-52"
          />
        ) : (
          <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-3xl border border-amber-400/25 bg-amber-400/10 text-amber-300 sm:h-52 sm:w-52">
            <User size={64} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Personal Portfolio
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {profile.fullName || "Unnamed Profile"}
          </h1>

          {(profile.role || profile.company) && (
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <Briefcase size={15} className="text-amber-400" />
              {profile.role}
              {profile.role && profile.company ? " at " : ""}
              <span className="text-amber-300">{profile.company}</span>
            </p>
          )}

          {educationDisplay && (
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
              <GraduationCap size={15} className="text-amber-400" />
              <span>{educationDisplay}</span>
            </p>
          )}

          {profile.tagline && (
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              {profile.tagline}
            </p>
          )}

          {badges.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {badges.map((badge, index) => (
                <span
                  key={`${badge}-${index}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200"
                >
                  <CheckCircle2 size={12} />
                  {badge}
                </span>
              ))}
            </div>
          )}

          {profile.mobile && (
            <a
              href={telHref}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Phone size={15} />
              Contact {profile.fullName?.split(" ")[0] || "Profile"}
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroClassic;