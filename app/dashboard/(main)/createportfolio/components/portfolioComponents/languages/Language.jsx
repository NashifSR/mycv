"use client";

import React, { useMemo } from "react";
import LanguageDefault from "./template/LanguageDefault";

const VARIANT_COMPONENTS = {
  default: LanguageDefault,
};

const PROFICIENCY_LABELS = {
  basic: "Basic",
  conversational: "Conversational",
  professional: "Professional",
  fluent: "Fluent",
  native: "Native",
};

const normalizeProficiency = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const key = raw.toLowerCase();
  return PROFICIENCY_LABELS[key] || raw;
};

const Languages = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return { name: item.trim(), proficiency: "" };
        }
        return {
          name: String(item.name || item.language || "").trim(),
          proficiency: normalizeProficiency(
            item.proficiency || item.level || ""
          ),
        };
      })
      .filter((item) => item.name);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || LanguageDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Languages;