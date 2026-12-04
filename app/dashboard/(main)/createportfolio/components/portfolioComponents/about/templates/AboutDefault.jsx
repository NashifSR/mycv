"use client";

import React from "react";
import { Shield, Mail, Phone, Globe, BriefcaseBusiness, Code2 } from "lucide-react";

const AboutDefault = ({
  profile = {},
  personal = [],
  telHref = "",
  ensureUrl = (v) => v,
}) => {
  return (
    <section className="mt-12 grid gap-6 lg:grid-cols-2">
      {profile.professionalSummary && (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">About</h2>

          <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-300">
            {profile.professionalSummary}
          </p>

          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-slate-400">
            <Shield size={14} className="text-amber-400" />
            {profile.organization
              ? `${profile.organization} • ${
                  profile.professionalTitle || "Portfolio"
                }`
              : profile.professionalTitle || "Professional Profile"}
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white">Contact &amp; Details</h2>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {profile.organization && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Organization
              </dt>
              <dd className="mt-2 text-sm font-bold text-white">
                {profile.organization}
              </dd>
            </div>
          )}

          {profile.location && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Location
              </dt>
              <dd className="mt-2 text-sm font-bold text-white">
                {profile.location}
              </dd>
            </div>
          )}

          {profile.email && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Mail size={12} className="text-amber-400" />
                Email
              </dt>
              <dd className="mt-2 break-all text-sm font-bold text-white">
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-amber-300"
                >
                  {profile.email}
                </a>
              </dd>
            </div>
          )}

          {profile.phone && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Phone size={12} className="text-amber-400" />
                Phone
              </dt>
              <dd className="mt-2 text-sm font-bold text-white">
                <a href={telHref} className="hover:text-amber-300">
                  {profile.phone}
                </a>
              </dd>
            </div>
          )}

          {personal.map((item, index) => (
            <div
              key={item.label || index}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-2 text-sm font-bold text-white">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {(profile.website || profile.linkedin || profile.github) && (
          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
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
    </section>
  );
};

export default AboutDefault;