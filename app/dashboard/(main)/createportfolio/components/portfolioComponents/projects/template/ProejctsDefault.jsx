"use client";

import React, { useMemo } from "react";
import {
  FolderKanban,
  ExternalLink,
  Code2,
  Calendar,
} from "lucide-react";

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const ProjectsDefault = ({ items = [], projects = [] }) => {
  const normalizedProjects = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(projects)
        ? projects
        : [];

    return rawList
      .map((project, idx) => {
        if (!project) return null;

        if (typeof project === "string") {
          const title = project.trim();
          return title
            ? {
                id: `project-${idx}`,
                title,
                role: "",
                dateRange: "",
                techList: [],
                description: "",
                imageUrl: "",
                liveHref: "",
                repoHref: "",
              }
            : null;
        }

        if (typeof project === "object") {
          const title = String(
            project.title || project.name || project.project || ""
          ).trim();
          if (!title) return null;

          const rawTech =
            project.technologies || project.techStack || project.tags || project.skills || "";
          const techList = Array.isArray(rawTech)
            ? rawTech
                .map((t) =>
                  typeof t === "string" ? t.trim() : String(t?.name || t?.label || "").trim()
                )
                .filter(Boolean)
            : typeof rawTech === "string"
            ? rawTech
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];

          const dateRange = [
            project.startDate,
            project.endDate || (project.startDate ? "Present" : ""),
          ]
            .filter(Boolean)
            .join(" – ");

          return {
            id: project.id || `project-${idx}`,
            title,
            role: String(project.role || project.category || "").trim(),
            dateRange: dateRange || String(project.date || project.year || "").trim(),
            techList,
            description: String(
              project.description || project.summary || project.details || ""
            ).trim(),
            imageUrl: getImageUrl(
              project.image || project.thumbnail || project.cover || project.media
            ),
            liveHref: ensureUrl(
              project.link || project.url || project.liveUrl || project.demoUrl
            ),
            repoHref: ensureUrl(
              project.github || project.repo || project.repository || project.sourceUrl
            ),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, projects]);

  if (normalizedProjects.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <FolderKanban size={22} className="text-amber-400" />
        Projects
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {normalizedProjects.map(
          ({
            id,
            title,
            role,
            dateRange,
            techList,
            description,
            imageUrl,
            liveHref,
            repoHref,
          }) => (
            <article
              key={id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div>
                {imageUrl && (
                  <div className="border-b border-white/[0.08] bg-black/20">
                    <img
                      src={imageUrl}
                      alt={title}
                      loading="lazy"
                      className="h-44 w-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white">{title}</h3>
                      {(role || dateRange) && (
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          {role && (
                            <span className="font-medium text-amber-300">
                              {role}
                            </span>
                          )}
                          {dateRange && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={11} className="text-amber-400/80" />
                              {dateRange}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {(liveHref || repoHref) && (
                      <div className="flex shrink-0 items-center gap-2.5">
                        {repoHref && (
                          <a
                            href={repoHref}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Source code for ${title}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 transition hover:text-amber-300"
                          >
                            <Code2 size={13} />
                            Code
                          </a>
                        )}
                        {liveHref && (
                          <a
                            href={liveHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                          >
                            Link <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {description && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                      {description}
                    </p>
                  )}
                </div>
              </div>

              {techList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-white/[0.07] px-5 py-3.5">
                  {techList.map((tech, index) => (
                    <span
                      key={`${tech}-${index}`}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-amber-300/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default ProjectsDefault;