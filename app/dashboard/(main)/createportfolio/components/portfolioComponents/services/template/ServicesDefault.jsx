"use client";

import React, { useMemo } from "react";
import { Layers, CheckCircle2, ExternalLink, Clock } from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const ServicesDefault = ({ items = [], services = [] }) => {
  const normalizedServices = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(services)
        ? services
        : [];

    return rawList
      .map((service, idx) => {
        if (!service) return null;

        if (typeof service === "string") {
          const title = service.trim();
          return title
            ? {
                id: `service-${idx}`,
                title,
                category: "",
                description: "",
                price: "",
                duration: "",
                deliverables: [],
                href: "",
              }
            : null;
        }

        if (typeof service === "object") {
          const title = String(
            service.title || service.name || service.service || ""
          ).trim();
          if (!title) return null;

          const rawDeliverables =
            service.deliverables || service.features || service.highlights || [];
          const deliverables = Array.isArray(rawDeliverables)
            ? rawDeliverables
                .map((d) =>
                  typeof d === "string" ? d.trim() : String(d?.label || d?.name || "").trim()
                )
                .filter(Boolean)
            : typeof rawDeliverables === "string"
            ? rawDeliverables
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];

          return {
            id: service.id || `service-${idx}`,
            title,
            category: String(service.category || service.tag || "").trim(),
            description: String(
              service.description || service.summary || service.details || ""
            ).trim(),
            price: String(
              service.price || service.rate || service.pricing || ""
            ).trim(),
            duration: String(
              service.duration || service.deliveryTime || service.timeline || ""
            ).trim(),
            deliverables,
            href: ensureUrl(service.link || service.url || service.ctaUrl),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, services]);

  if (normalizedServices.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Layers size={22} className="text-amber-400" />
        Services
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {normalizedServices.map(
          ({
            id,
            title,
            category,
            description,
            price,
            duration,
            deliverables,
            href,
          }) => (
            <article
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {category && (
                      <span className="mb-1.5 inline-block rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {category}
                      </span>
                    )}
                    <h3 className="text-base font-bold text-white">{title}</h3>
                  </div>

                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Learn more about ${title}`}
                      className="shrink-0 text-xs font-semibold text-amber-300 hover:underline"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>

                {description && (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-slate-300">
                    {description}
                  </p>
                )}

                {deliverables.length > 0 && (
                  <ul className="mt-4 space-y-1.5 border-t border-white/[0.07] pt-3.5">
                    {deliverables.map((point, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-xs text-slate-300"
                      >
                        <CheckCircle2
                          size={13}
                          className="mt-0.5 shrink-0 text-amber-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {(price || duration) && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 text-xs">
                  {price && (
                    <span className="font-bold text-amber-300">{price}</span>
                  )}
                  {duration && (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock size={12} className="text-amber-400/80" />
                      {duration}
                    </span>
                  )}
                </div>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default ServicesDefault;