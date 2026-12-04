"use client";

import React, { useMemo } from "react";
import {
  Newspaper,
  Calendar,
  Clock,
  ExternalLink,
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

const BlogsDefault = ({ items = [], blogs = [], posts = [] }) => {
  const normalizedBlogs = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(blogs) && blogs.length > 0
        ? blogs
        : Array.isArray(posts)
        ? posts
        : [];

    return rawList
      .map((post, idx) => {
        if (!post) return null;

        if (typeof post === "string") {
          const title = post.trim();
          return title
            ? {
                id: `blog-${idx}`,
                title,
                category: "",
                date: "",
                readTime: "",
                excerpt: "",
                tags: [],
                imageUrl: "",
                href: "",
              }
            : null;
        }

        if (typeof post === "object") {
          const title = String(
            post.title || post.name || post.headline || ""
          ).trim();
          if (!title) return null;

          const rawTags = post.tags || post.topics || post.keywords || "";
          const tags = Array.isArray(rawTags)
            ? rawTags
                .map((t) =>
                  typeof t === "string" ? t.trim() : String(t?.name || t?.label || "").trim()
                )
                .filter(Boolean)
            : typeof rawTags === "string"
            ? rawTags
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];

          return {
            id: post.id || `blog-${idx}`,
            title,
            category: String(
              post.category || post.platform || post.publication || ""
            ).trim(),
            date: String(
              post.date || post.publishedDate || post.createdAt || ""
            ).trim(),
            readTime: String(
              post.readTime || post.readingTime || post.duration || ""
            ).trim(),
            excerpt: String(
              post.excerpt || post.summary || post.description || post.content || ""
            ).trim(),
            tags,
            imageUrl: getImageUrl(
              post.image || post.cover || post.thumbnail || post.banner
            ),
            href: ensureUrl(post.link || post.url || post.slug),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, blogs, posts]);

  if (normalizedBlogs.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Newspaper size={22} className="text-amber-400" />
        Blog &amp; Articles
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {normalizedBlogs.map(
          ({
            id,
            title,
            category,
            date,
            readTime,
            excerpt,
            tags,
            imageUrl,
            href,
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {category && (
                      <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {category}
                      </span>
                    )}

                    {(date || readTime) && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        {date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={12} className="text-amber-400/80" />
                            {date}
                          </span>
                        )}
                        {readTime && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} className="text-amber-400/80" />
                            {readTime}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-white">{title}</h3>

                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                      >
                        Read <ExternalLink size={12} />
                      </a>
                    )}
                  </div>

                  {excerpt && (
                    <p className="mt-2.5 line-clamp-4 whitespace-pre-line text-sm leading-7 text-slate-300">
                      {excerpt}
                    </p>
                  )}
                </div>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-white/[0.07] px-5 py-3.5">
                  {tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-amber-300/90"
                    >
                      {tag}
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

export default BlogsDefault;