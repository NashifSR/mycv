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

const HeroMinimal = ({ profile = {}, media = {}, badges = [], telHref = "" }) => {
  const educationDisplay = formatEducationDisplay(profile?.education, profile?.educationText);

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-12 text-center sm:px-12 sm:py-16">

        {/* Profile Image */}
        {media?.heroPortrait ? (
          <img
            src={media.heroPortrait}
            alt={profile.fullName || "Profile"}
            className="h-32 w-32 rounded-full border-4 border-slate-100 object-cover object-top shadow-sm sm:h-40 sm:w-40"
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-100 text-slate-400 sm:h-40 sm:w-40">
            <User size={60} />
          </div>
        )}

        {/* Introduction */}
        <span className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-slate-400">
          Personal Portfolio
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {profile.fullName || "Unnamed Profile"}
        </h1>

        {profile.role && (
          <p className="mt-3 text-lg font-medium text-slate-600">
            {profile.role}
          </p>
        )}

        {profile.tagline && (
          <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-500 sm:text-base">
            {profile.tagline}
          </p>
        )}

        {/* Professional Details */}
        <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm text-slate-500">
          {profile.company && (
            <span className="flex items-center gap-2">
              <Briefcase size={16} className="text-slate-400" />
              {profile.company}
            </span>
          )}

          {educationDisplay && (
            <span className="flex items-center gap-2">
              <GraduationCap size={17} className="text-slate-400" />
              {educationDisplay}
            </span>
          )}
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600"
              >
                <CheckCircle2
                  size={12}
                  className="mr-1.5 inline-block text-emerald-600"
                />
                {badge}
              </span>
            ))}
          </div>
        )}

        {/* Contact */}
        {profile.mobile && (
          <a
            href={telHref}
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-slate-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Phone size={16} />
            Contact {profile.fullName?.split(" ")[0]}
          </a>
        )}

        <div className="mt-10 h-px w-20 bg-slate-200" />

        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-400">
          Professional Profile
        </p>
      </div>
    </section>
  );
};

export default HeroMinimal;