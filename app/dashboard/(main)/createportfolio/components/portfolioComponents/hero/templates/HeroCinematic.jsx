"use client";

import React from "react";
import {
  Phone,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  User,
  MapPin,
} from "lucide-react";

// Helper to safely format education (handles arrays of objects or strings)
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
    if (typeof item === "string" && item.trim()) return item.trim();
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

const HeroCinematic = ({ profile = {}, media = {}, badges = [], telHref = "" }) => {
  const educationDisplay = formatEducationDisplay(
    profile?.education,
    profile?.educationText
  );

  return (
    <section className="relative isolate flex min-h-[550px] overflow-hidden rounded-3xl border border-white/10 bg-[#0B0F17]">
      {/* Background Image */}
      {media?.heroPortrait ? (
        <img
          src={media.heroPortrait}
          alt={profile.fullName || "Profile"}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 -z-20 flex items-center justify-center bg-gradient-to-br from-slate-800 to-[#0B0F17]">
          <User size={180} className="text-white/10" />
        </div>
      )}

      {/* Cinematic Overlays */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/65 to-[#0B0F17]/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B0F17]/70 via-transparent to-transparent" />

      {/* Content */}
      <div className="flex w-full flex-col justify-end p-6 sm:p-10 lg:p-14">
        <div className="mb-auto flex items-start justify-between gap-4">
          <span className="rounded-full border border-white/20 bg-black/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] text-amber-300 backdrop-blur-md">
            Personal Portfolio
          </span>

          <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/60">
            Professional Profile
          </span>
        </div>

        <div className="max-w-4xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-amber-400">
            {profile.role || "Professional"}
          </p>

          <h1 className="max-w-4xl text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-8xl">
            {profile.fullName || "Unnamed Profile"}
          </h1>

          {profile.tagline && (
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
              {profile.tagline}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
            {profile.company && (
              <span className="flex items-center gap-2">
                <Briefcase size={16} className="text-amber-400" />
                {profile.company}
              </span>
            )}

            {educationDisplay && (
              <span className="flex items-center gap-2">
                <GraduationCap size={16} className="text-amber-400" />
                {educationDisplay}
              </span>
            )}
          </div>

          {badges.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-md"
                >
                  <CheckCircle2 size={13} className="text-amber-400" />
                  {badge}
                </span>
              ))}
            </div>
          )}

          {profile.mobile && (
            <a
              href={telHref}
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Phone size={17} />
              Contact {profile.fullName?.split(" ")[0]}
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroCinematic;