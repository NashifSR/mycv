"use client";

import React, { useMemo } from "react";
import VolunteerDefault from "./template/VolunteerDefault";

const VARIANT_COMPONENTS = {
  default: VolunteerDefault,
};

const formatDate = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const match = raw.match(/^(\d{4})-(\d{2})$/);
  if (!match) return raw;
  const [, year, month] = match;
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const formatRange = (startDate, endDate) => {
  const start = formatDate(startDate);
  const end = formatDate(endDate) || (start ? "Present" : "");
  if (!start && !end) return "";
  if (start && end) return `${start} – ${end}`;
  return start || end;
};

const splitLines = (value) =>
  String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const VolunteerExperience = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            position: item.trim(),
            organization: "",
            location: "",
            dateRange: "",
            description: "",
            bullets: [],
          };
        }
        const position = String(
          item.position || item.role || item.title || ""
        ).trim();
        const organization = String(
          item.organization || item.company || item.org || ""
        ).trim();
        const location = String(item.location || "").trim();
        const description = String(item.description || "").trim();
        const dateRange = formatRange(item.startDate, item.endDate);
        const bullets = splitLines(description);

        return {
          position,
          organization,
          location,
          dateRange,
          description,
          bullets,
        };
      })
      .filter((item) => item.position || item.organization);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent =
    VARIANT_COMPONENTS[variantKey] || VolunteerDefault;

  return <VariantComponent items={normalized.items} />;
};

export default VolunteerExperience;