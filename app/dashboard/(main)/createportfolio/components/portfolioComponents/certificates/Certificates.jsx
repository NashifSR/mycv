"use client";

import React, { useMemo } from "react";
import CertificatesDefault from "./templates/CertifcatesDefault";

const VARIANT_COMPONENTS = {
  default: CertificatesDefault,
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const Certificates = ({ items = [], variant = "default" }) => {
  const normalized = useMemo(() => {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

    const clean = safeItems
      .map((item) => {
        if (typeof item === "string") {
          return { name: item.trim(), issuer: "", issueDate: "", credentialUrl: "" };
        }
        return {
          name: String(item.name || item.title || "").trim(),
          issuer: String(item.issuer || item.organization || "").trim(),
          issueDate: String(item.issueDate || item.date || "").trim(),
          credentialUrl: ensureUrl(item.credentialUrl || item.link || ""),
        };
      })
      .filter((item) => item.name);

    return { items: clean, hasContent: clean.length > 0 };
  }, [items]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || CertificatesDefault;

  return <VariantComponent items={normalized.items} />;
};

export default Certificates;