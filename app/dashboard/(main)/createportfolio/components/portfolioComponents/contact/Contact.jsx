"use client";

import React, { useMemo } from "react";
import ContactDefault from "./template/ContactDefault";

const VARIANT_COMPONENTS = {
  default: ContactDefault,
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const Contact = ({ profile = {}, variant = "default" }) => {
  const normalized = useMemo(() => {
    const safe = profile && typeof profile === "object" ? profile : {};

    const email = String(safe.email || "").trim();
    const phone = String(safe.phone || safe.mobile || "").trim();
    const location = String(safe.location || safe.address || "").trim();
    const website = ensureUrl(safe.website || "");
    const linkedin = ensureUrl(safe.linkedin || "");
    const github = ensureUrl(safe.github || "");

    const items = [
      email && {
        type: "email",
        label: "Email",
        value: email,
        href: `mailto:${email}`,
      },
      phone && {
        type: "phone",
        label: "Phone",
        value: phone,
        href: `tel:${phone.replace(/[^+\d]/g, "")}`,
      },
      location && {
        type: "location",
        label: "Location",
        value: location,
        href: "",
      },
      website && {
        type: "website",
        label: "Website",
        value: website.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        href: website,
      },
      linkedin && {
        type: "linkedin",
        label: "LinkedIn",
        value: linkedin.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        href: linkedin,
      },
      github && {
        type: "github",
        label: "GitHub",
        value: github.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        href: github,
      },
    ].filter(Boolean);

    return { items, hasContent: items.length > 0 };
  }, [profile]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || ContactDefault;

  return <VariantComponent items={normalized.items} profile={profile} />;
};

export default Contact;