"use client";

import React, { useMemo } from "react";
import SkillsDefault from "./template/SkillsDefault";

const VARIANT_COMPONENTS = {
  default: SkillsDefault,
};

const LEVEL_LABELS = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

const normalizeLevel = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const key = raw.toLowerCase();
  return LEVEL_LABELS[key] || raw;
};

const Skills = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return { name: item.trim(), level: "" };
        }
        return {
          name: String(item.name || item.skill || item.title || "").trim(),
          level: normalizeLevel(item.level || item.proficiency || ""),
        };
      })
      .filter((item) => item.name);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || SkillsDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Skills;