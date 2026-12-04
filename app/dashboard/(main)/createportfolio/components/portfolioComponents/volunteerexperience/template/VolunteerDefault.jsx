"use client";

import React from "react";
import { HeartHandshake, Calendar, MapPin, ExternalLink } from "lucide-react";

const VolunteerDefault = ({
  items = [],
  volunteer = [],
  ensureUrl = (v) => v,
}) => {
  const entries = (
    Array.isArray(items) && items.length > 0 ? items : volunteer
  ).filter(Boolean);

  if (entries.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <HeartHandshake size={22} className="text-amber-400" />
        Volunteering &amp; Community
      </h2>

      <div className="mt-6 space-y-4">
        {entries.map((item, idx) => {
          const role = item.role || item.position || item.title || "Volunteer";
          const org = item.organization || item.company || item.cause || "";
          const dateRange = [item.startDate, item.endDate || (item.startDate ? "Present" : "")]
            .filter(Boolean)
            .join(" – ");
          const link = item.link || item.url || "";

          return (
            <div
              key={item.id || idx}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{role}</h3>
                    {item.cause && org && (
                      <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        {item.cause}
                      </span>
                    )}
                  </div>

                  {(org || item.location) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-amber-300">
                      {org && <span>{org}</span>}
                      {item.location && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={12} className="text-amber-400" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {dateRange && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar size={12} className="text-amber-400/80" />
                      {dateRange}
                    </span>
                  )}

                  {link && (
                    <a
                      href={ensureUrl(link)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                    >
                      Link <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              {item.description && (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                  {item.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default VolunteerDefault;