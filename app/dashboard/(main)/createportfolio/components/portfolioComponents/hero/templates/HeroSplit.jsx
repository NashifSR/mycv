"use client";

import React from "react";
import {
  Phone,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  User,
} from "lucide-react";

// Helper to safely format education
const formatEducationDisplay = (education, fallbackText = "") => {
  if (typeof education === "string" && education.trim()) return education.trim();
  const entries = Array.isArray(education) ? education : education && typeof education === "object" ? [education] : [];
  for (const item of entries) {
    if (typeof item === "string" && item.trim()) return item.trim();
    if (item && typeof item === "object") {
      const text = [item.qualification || item.degree || "", item.fieldOfStudy || "", item.institution || item.school || ""].filter(Boolean).join(" • ");
      if (text) return text;
    }
  }
  return typeof fallbackText === "string" ? fallbackText.trim() : "";
};

const HeroSplit = ({ profile = {}, media = {}, badges = [], telHref = "" }) => {
  const educationDisplay = formatEducationDisplay(profile?.education, profile?.educationText);

  return (
    <section className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#0B0F17] md:grid-cols-[0.85fr_1.15fr]">

      {/* Left: Portrait Panel */}
      <div className="relative min-h-[350px] overflow-hidden bg-slate-900 md:min-h-[520px]">
        {media?.heroPortrait ? (
          <img
            src={media.heroPortrait}
            alt={profile.fullName || "Profile"}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-white/20">
            <User size={140} />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/80 via-transparent to-black/10" />

        <div className="absolute bottom-6 left-6">
          <span className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
            Personal Portfolio
          </span>
        </div>
      </div>

      {/* Right: Profile Information */}
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">

        <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
          Professional Profile
        </span>

        <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
          {profile.fullName || "Unnamed Profile"}
        </h1>

        {profile.role && (
          <p className="mt-4 text-lg font-medium text-amber-300">
            {profile.role}
          </p>
        )}

        {profile.tagline && (
          <p className="mt-5 text-sm leading-8 text-slate-400">
            {profile.tagline}
          </p>
        )}

        <div className="mt-8 space-y-4 border-t border-white/10 pt-7">

          {profile.company && (
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Briefcase size={18} className="shrink-0 text-amber-400" />
              <span>{profile.company}</span>
            </div>
          )}

          {educationDisplay && (
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <GraduationCap size={19} className="shrink-0 text-amber-400" />
              <span>{educationDisplay}</span>
            </div>
          )}

        </div>

        {badges.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {badges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200"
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
            className="mt-9 inline-flex w-fit items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            <Phone size={16} />
            Contact {profile.fullName?.split(" ")[0]}
          </a>
        )}

      </div>
    </section>
  );
};

export default HeroSplit;