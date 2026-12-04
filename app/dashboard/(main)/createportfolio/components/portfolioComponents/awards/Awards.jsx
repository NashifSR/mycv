"use client";

import React, { useMemo } from "react";
import AwardsDefault from "./templates/AwardsDefault";

const VARIANT_COMPONENTS = {
  1: AwardsDefault,
};

const Awards = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return { title: item.trim(), issuer: "", date: "", description: "" };
        }
        return {
          title: String(item.title || item.name || "").trim(),
          issuer: String(item.issuer || item.organization || "").trim(),
          date: String(item.date || item.issueDate || "").trim(),
          description: String(item.description || "").trim(),
        };
      })
      .filter((item) => item.title || item.issuer);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || AwardsDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Awards;