"use client";

import React, { useMemo } from "react";
import EducationDefault from "./template/EducationDefault";

const VARIANT_COMPONENTS = {
  default: EducationDefault,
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

const Education = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return {
            qualification: item.trim(),
            institution: "",
            fieldOfStudy: "",
            grade: "",
            dateRange: "",
          };
        }
        const qualification = String(
          item.qualification || item.degree || item.title || ""
        ).trim();
        const institution = String(
          item.institution || item.school || item.organization || ""
        ).trim();
        const fieldOfStudy = String(
          item.fieldOfStudy || item.field || item.major || ""
        ).trim();
        const grade = String(item.grade || item.result || "").trim();
        const dateRange = formatRange(item.startDate, item.endDate);

        return { qualification, institution, fieldOfStudy, grade, dateRange };
      })
      .filter((item) => item.qualification || item.institution);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || EducationDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Education;