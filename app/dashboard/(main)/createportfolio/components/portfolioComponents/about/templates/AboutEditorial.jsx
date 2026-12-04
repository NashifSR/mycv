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
  ArrowUpRight,
} from "lucide-react";

const AboutEditorial = ({
  profile = {},
  personal = [],
  telHref = "",
  ensureUrl = (v) => v,
}) => {
  const hasLinks = Boolean(
    profile.website || profile.linkedin || profile.github
  );

  return (
    <section className="mt-14 border-y border-white/10 py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Main Editorial Narrative Column */}
        <div className="lg:col-span-7">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">
            Biography &amp; Overview
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {profile.professionalTitle || "About Me"}
          </h2>

          {profile.organization && (
            <p className="mt-2 text-sm font-medium text-slate-400">
              Currently at{" "}
              <span className="text-slate-200">{profile.organization}</span>
            </p>
          )}

          {profile.professionalSummary && (
            <div className="mt-6 border-l-2 border-amber-400/60 pl-5 sm:pl-6">
              <p className="whitespace-pre-line text-base leading-8 text-slate-300">
                {profile.professionalSummary}
              </p>
            </div>
          )}

          {hasLinks && (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {profile.website && (
                <a
                  href={ensureUrl(profile.website)}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 border-b border-white/20 pb-1 text-xs font-bold uppercase tracking-wider text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <Globe size={13} className="text-amber-400" />
                  Website
                  <ArrowUpRight
                    size={13}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}

              {profile.linkedin && (
                <a
                  href={ensureUrl(profile.linkedin)}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 border-b border-white/20 pb-1 text-xs font-bold uppercase tracking-wider text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <BriefcaseBusiness size={13} className="text-amber-400" />
                  LinkedIn
                  <ArrowUpRight
                    size={13}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}

              {profile.github && (
                <a
                  href={ensureUrl(profile.github)}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 border-b border-white/20 pb-1 text-xs font-bold uppercase tracking-wider text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <Code2 size={13} className="text-amber-400" />
                  GitHub
                  <ArrowUpRight
                    size={13}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Editorial Fact Sheet Rail */}
        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-7">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Quick Facts &amp; Contact
            </h3>

            <dl className="mt-5 divide-y divide-white/[0.08]">
              {profile.organization && (
                <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0">
                  <dt className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Building2 size={14} className="text-amber-400" />
                    Organization
                  </dt>
                  <dd className="text-right text-sm font-semibold text-white">
                    {profile.organization}
                  </dd>
                </div>
              )}

              {profile.location && (
                <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0">
                  <dt className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <MapPin size={14} className="text-amber-400" />
                    Location
                  </dt>
                  <dd className="text-right text-sm font-semibold text-white">
                    {profile.location}
                  </dd>
                </div>
              )}

              {profile.email && (
                <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0">
                  <dt className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Mail size={14} className="text-amber-400" />
                    Email
                  </dt>
                  <dd className="break-all text-right text-sm font-semibold text-white">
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
                <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0">
                  <dt className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Phone size={14} className="text-amber-400" />
                    Phone
                  </dt>
                  <dd className="text-right text-sm font-semibold text-white">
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
                  className="flex items-start justify-between gap-4 py-3.5 last:pb-0"
                >
                  <dt className="text-xs font-medium text-slate-400">
                    {item.label}
                  </dt>
                  <dd className="text-right text-sm font-semibold text-white">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default AboutEditorial;