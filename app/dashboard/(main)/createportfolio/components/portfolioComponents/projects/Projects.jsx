"use client";

import React, { useMemo } from "react";
import ProjectsDefault from "./template/ProejctsDefault";

const VARIANT_COMPONENTS = {
  default: ProjectsDefault,
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const splitList = (value) => {
  if (Array.isArray(value)) {
    return value.map((v) => String(v || "").trim()).filter(Boolean);
  }
  return String(value || "")
    .split(/[,·|]/)
    .map((v) => v.trim())
    .filter(Boolean);
};

const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || image?.src || "";
};

const Projects = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            title: item.trim(),
            link: "",
            technologies: [],
            description: "",
            cover: "",
          };
        }
        return {
          title: String(item.title || item.name || "").trim(),
          link: ensureUrl(item.link || item.url || ""),
          technologies: splitList(item.technologies || item.tech || item.stack),
          description: String(
            item.description || item.summary || item.details || ""
          ).trim(),
          cover: getImageUrl(item.cover || item.image || item.thumbnail),
        };
      })
      .filter((item) => item.title);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || ProjectsDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Projects;