"use client";

import React from "react";
import {
  Mail,
  Phone,
  Globe,
  BriefcaseBusiness,
  Code2,
  MapPin,
  Building2,
} from "lucide-react";

const AboutMinimal = ({
  profile = {},
  personal = [],
  telHref = "",
  ensureUrl = (v) => v,
}) => {
  const hasLinks = Boolean(
    profile.website || profile.linkedin || profile.github
  );

  return (
    <section className="mt-10 border-t border-white/10 pt-8">
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">
            About
          </h2>
          {profile.organization && (
            <span className="inline-flex items-center gap-1.5">
              <Building2 size={12} className="text-amber-400" />
              {profile.organization}
            </span>
          )}
          {profile.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} className="text-amber-400" />
              {profile.location}
            </span>
          )}
        </div>

        {profile.professionalSummary && (
          <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
            {profile.professionalSummary}
          </p>
        )}

        {/* Inline Contact & Personal Metadata */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1 text-xs text-slate-300">
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
            >
              <Mail size={13} className="text-amber-400" />
              {profile.email}
            </a>
          )}

          {profile.phone && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
            >
              <Phone size={13} className="text-amber-400" />
              {profile.phone}
            </a>
          )}

          {personal.map((item, index) => (
            <span key={item.label || index} className="text-slate-400">
              <strong className="font-semibold text-slate-200">
                {item.label}:
              </strong>{" "}
              {item.value}
            </span>
          ))}
        </div>

        {/* Minimal Text Links */}
        {hasLinks && (
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-slate-400">
            {profile.website && (
              <a
                href={ensureUrl(profile.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
              >
                <Globe size={13} className="text-amber-400" />
                Website
              </a>
            )}
            {profile.linkedin && (
              <a
                href={ensureUrl(profile.linkedin)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
              >
                <BriefcaseBusiness size={13} className="text-amber-400" />
                LinkedIn
              </a>
            )}
            {profile.github && (
              <a
                href={ensureUrl(profile.github)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
              >
                <Code2 size={13} className="text-amber-400" />
                GitHub
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AboutMinimal;