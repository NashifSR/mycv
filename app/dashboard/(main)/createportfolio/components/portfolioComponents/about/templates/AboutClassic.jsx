"use client";

import React from "react";
import {
  Shield,
  Mail,
  Phone,
  Globe,
  BriefcaseBusiness,
  Code2,
  MapPin,
  Building2,
  ExternalLink,
} from "lucide-react";

const AboutClassic = ({
  profile = {},
  personal = [],
  telHref = "",
  ensureUrl = (v) => v,
}) => {
  const hasLinks = Boolean(
    profile.website || profile.linkedin || profile.github
  );

  return (
    <section className="mt-12 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.025] shadow-xl">
      {/* Classic Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-6 py-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <h2 className="text-lg font-bold tracking-wide text-white">
            Profile &amp; Contact Information
          </h2>
        </div>

        {(profile.organization || profile.professionalTitle) && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Shield size={13} className="text-amber-400" />
            <span>
              {[profile.professionalTitle, profile.organization]
                .filter(Boolean)
                .join(" at ")}
            </span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="divide-y divide-white/10">
        {profile.professionalSummary && (
          <div className="px-6 py-6 sm:px-8">
            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Executive Summary
            </h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
              {profile.professionalSummary}
            </p>
          </div>
        )}

        {/* Structured Details Table/Grid */}
        <div className="px-6 py-6 sm:px-8">
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Contact &amp; Credentials
          </h3>

          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.organization && (
              <div className="border-l-2 border-amber-400/50 pl-3.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Building2 size={12} className="text-amber-400" />
                  Organization
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {profile.organization}
                </dd>
              </div>
            )}

            {profile.location && (
              <div className="border-l-2 border-amber-400/50 pl-3.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <MapPin size={12} className="text-amber-400" />
                  Location
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {profile.location}
                </dd>
              </div>
            )}

            {profile.email && (
              <div className="border-l-2 border-amber-400/50 pl-3.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Mail size={12} className="text-amber-400" />
                  Email Address
                </dt>
                <dd className="mt-1 break-all text-sm font-semibold text-white">
                  <a
                    href={`mailto:${profile.email}`}
                    className="transition hover:text-amber-300"
                  >
                    {profile.email}
                  </a>
                </dd>
              </div>
            )}

            {profile.phone && (
              <div className="border-l-2 border-amber-400/50 pl-3.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Phone size={12} className="text-amber-400" />
                  Phone Number
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  <a
                    href={telHref}
                    className="transition hover:text-amber-300"
                  >
                    {profile.phone}
                  </a>
                </dd>
              </div>
            )}

            {personal.map((item, index) => (
              <div
                key={item.label || index}
                className="border-l-2 border-white/15 pl-3.5"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Classic Footer Links Row */}
        {hasLinks && (
          <div className="flex flex-wrap items-center gap-3 bg-white/[0.015] px-6 py-4 sm:px-8">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Online Profiles:
            </span>

            {profile.website && (
              <a
                href={ensureUrl(profile.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-300"
              >
                <Globe size={13} className="text-amber-400" />
                Website
                <ExternalLink size={11} className="opacity-60" />
              </a>
            )}

            {profile.linkedin && (
              <a
                href={ensureUrl(profile.linkedin)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-300"
              >
                <BriefcaseBusiness size={13} className="text-amber-400" />
                LinkedIn
                <ExternalLink size={11} className="opacity-60" />
              </a>
            )}

            {profile.github && (
              <a
                href={ensureUrl(profile.github)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-300"
              >
                <Code2 size={13} className="text-amber-400" />
                GitHub
                <ExternalLink size={11} className="opacity-60" />
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AboutClassic;