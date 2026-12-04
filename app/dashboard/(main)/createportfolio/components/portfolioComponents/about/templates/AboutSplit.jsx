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
  Shield,
} from "lucide-react";

const AboutSplit = ({
  profile = {},
  personal = [],
  telHref = "",
  ensureUrl = (v) => v,
}) => {
  const hasLinks = Boolean(
    profile.website || profile.linkedin || profile.github,
  );

  return (
    <section className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] lg:grid lg:grid-cols-2">
      {/* Left Accent Panel: Identity & Direct Contact */}
      <div className="flex flex-col justify-between border-b border-white/10 bg-gradient-to-br from-amber-400/[0.08] via-white/[0.02] to-transparent p-6 sm:p-8 lg:border-b-0 lg:border-r">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Shield size={12} />
            Profile Overview
          </span>

          <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
            {profile.professionalTitle || "About & Contact"}
          </h2>

          {(profile.organization || profile.location) && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-300">
              {profile.organization && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} className="text-amber-400" />
                  {profile.organization}
                </span>
              )}
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-amber-400" />
                  {profile.location}
                </span>
              )}
            </div>
          )}

          {/* Direct Contact Channels */}
          <div className="mt-6 space-y-2.5">
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0F17]/60 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <Mail size={15} className="shrink-0 text-amber-400" />
                <span className="truncate">{profile.email}</span>
              </a>
            )}

            {profile.phone && (
              <a
                href={telHref}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0F17]/60 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <Phone size={15} className="shrink-0 text-amber-400" />
                <span>{profile.phone}</span>
              </a>
            )}
          </div>
        </div>

        {/* Social Links Bar */}
        {hasLinks && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            {profile.website && (
              <a
                href={ensureUrl(profile.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <Globe size={14} className="text-amber-400" />
                Website
              </a>
            )}
            {profile.linkedin && (
              <a
                href={ensureUrl(profile.linkedin)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <BriefcaseBusiness size={14} className="text-amber-400" />
                LinkedIn
              </a>
            )}
            {profile.github && (
              <a
                href={ensureUrl(profile.github)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <Code2 size={14} className="text-amber-400" />
                GitHub
              </a>
            )}
          </div>
        )}
      </div>

      {/* Right Panel: Biography & Personal Metadata */}
      <div className="flex flex-col justify-between p-6 sm:p-8">
        {profile.professionalSummary ? (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">
              About
            </h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-300">
              {profile.professionalSummary}
            </p>
          </div>
        ) : (
          <div className="text-sm text-slate-400">
            Professional summary not provided yet.
          </div>
        )}

        {personal.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-6">
            {personal.map((item, index) => (
              <div
                key={item.label || index}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
              >
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.label}
                </dt>
                <dd className="mt-1 text-xs font-bold text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
};

export default AboutSplit;
