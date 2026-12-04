"use client";

import React, { useMemo } from "react";
import BlogsDefault from "./templates/BlogsDefault";

const VARIANT_COMPONENTS = {
  default: BlogsDefault,
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || image?.src || "";
};

const Blogs = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            title: item.trim(),
            link: "",
            date: "",
            excerpt: "",
            cover: "",
          };
        }
        return {
          title: String(item.title || item.name || "").trim(),
          link: ensureUrl(item.link || item.url || ""),
          date: String(item.date || item.publishedAt || "").trim(),
          excerpt: String(
            item.excerpt || item.description || item.summary || ""
          ).trim(),
          cover: getImageUrl(item.cover || item.image || item.thumbnail),
        };
      })
      .filter((item) => item.title || item.link);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || BlogsDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Blogs;