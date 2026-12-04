"use client";

import React from "react";
import { MessageSquareQuote, Quote, ExternalLink, User } from "lucide-react";

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

const TestimonialCard = ({ item, ensureUrl }) => {
  const quote =
    item.quote || item.feedback || item.message || item.content || "";
  const author = item.name || item.author || item.client || "Reviewer";
  const role = item.role || item.designation || item.title || "";
  const company = item.company || item.organization || "";
  const subtitle = [role, company].filter(Boolean).join(" • ");
  const avatar = getImageUrl(item.photo || item.avatar || item.image);
  const link = item.link || item.url || "";

  return (
    <article className="flex w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-amber-400/30 hover:bg-white/[0.04] sm:w-[380px]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <Quote size={18} className="text-amber-400/75" />
          {item.relationship && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {item.relationship}
            </span>
          )}
        </div>

        {quote && (
          <p className="mt-3 line-clamp-5 whitespace-pre-line text-sm leading-7 text-slate-300">
            &ldquo;{quote}&rdquo;
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
        <div className="flex min-w-0 items-center gap-3">
          {avatar ? (
            <img
              src={avatar}
              alt={author}
              loading="lazy"
              className="h-10 w-10 shrink-0 rounded-full border border-white/10 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-400">
              <User size={16} />
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{author}</p>
            {subtitle && (
              <p className="truncate text-xs text-amber-300/90">{subtitle}</p>
            )}
          </div>
        </div>

        {link && (
          <a
            href={ensureUrl(link)}
            target="_blank"
            rel="noreferrer"
            aria-label={`View source for ${author}`}
            className="shrink-0 text-xs font-semibold text-amber-300 hover:underline"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </article>
  );
};

const TestimonialsDefault = ({
  items = [],
  testimonials = [],
  ensureUrl = (v) => v,
}) => {
  const entries = (
    Array.isArray(items) && items.length > 0 ? items : testimonials
  ).filter(Boolean);

  if (entries.length === 0) return null;

  // Scale duration smoothly with item count so scroll speed stays consistent
  const durationSec = Math.max(22, entries.length * 7);

  return (
    <section className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] py-6 sm:py-8">
      <div className="px-6 sm:px-8">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
          <MessageSquareQuote size={22} className="text-amber-400" />
          Testimonials &amp; Recommendations
        </h2>
      </div>

      {entries.length === 1 ? (
        <div className="mt-6 px-6 sm:px-8">
          <TestimonialCard item={entries[0]} ensureUrl={ensureUrl} />
        </div>
      ) : (
        <div className="group relative mt-6">
          {/* Left & Right Edge Fade Masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0F131C] to-transparent sm:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0F131C] to-transparent sm:w-16" />

          <div
            className="flex w-max gap-4 px-4 group-hover:[animation-play-state:paused]"
            style={{
              animation: `cv-marquee ${durationSec}s linear infinite`,
            }}
          >
            {[...entries, ...entries].map((item, idx) => (
              <TestimonialCard
                key={`${item.id || "t"}-${idx}`}
                item={item}
                ensureUrl={ensureUrl}
              />
            ))}
          </div>

          <style>{`
            @keyframes cv-marquee {
              0% {
                transform: translate3d(0, 0, 0);
              }
              100% {
                transform: translate3d(-50%, 0, 0);
              }
            }
          `}</style>
        </div>
      )}
    </section>
  );
};

export default TestimonialsDefault;