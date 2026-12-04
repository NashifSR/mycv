"use client";

import React, { useMemo } from "react";
import AboutDefault from "./templates/AboutDefault";
import AboutClassic from "./templates/AboutClassic";
import AboutEditorial from "./templates/AboutEditorial";
import AboutMinimal from "./templates/AboutMinimal";
import AboutSplit from "./templates/AboutSplit";

const VARIANT_COMPONENTS = {
  1: AboutDefault,
  2: AboutClassic,
  3: AboutEditorial,
  4: AboutMinimal,
  5: AboutSplit,
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const About = ({
  profile = {},
  personal = [],
  telHref = "",
  variant = "default",
}) => {
  const normalized = useMemo(() => {
    const safeProfile = profile && typeof profile === "object" ? profile : {};
    const title =
      safeProfile.professionalTitle ||
      safeProfile.role ||
      safeProfile.profession ||
      "";
    const org =
      safeProfile.organization ||
      safeProfile.company ||
      safeProfile.experience?.[0]?.company ||
      "";
    const phone = safeProfile.phone || safeProfile.mobile || "";
    const summary = safeProfile.professionalSummary || safeProfile.about || "";

    const resolvedProfile = {
      ...safeProfile,
      professionalTitle: title,
      role: title,
      organization: org,
      company: org,
      phone,
      mobile: phone,
      professionalSummary: summary,
      about: summary,
    };

    const resolvedPersonal = Array.isArray(personal)
      ? personal.filter(Boolean)
      : Array.isArray(safeProfile.personal)
      ? safeProfile.personal.filter(Boolean)
      : [];

    const resolvedTelHref =
      telHref || (phone ? `tel:${String(phone).replace(/[^+\d]/g, "")}` : "");

    const hasContent = Boolean(
      summary ||
        resolvedPersonal.length > 0 ||
        safeProfile.email ||
        phone ||
        safeProfile.location ||
        safeProfile.website ||
        safeProfile.linkedin ||
        safeProfile.github
    );

    return {
      profile: resolvedProfile,
      personal: resolvedPersonal,
      telHref: resolvedTelHref,
      hasContent,
    };
  }, [profile, personal, telHref]);

  if (!normalized.hasContent) return null;

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || AboutDefault;

  return (
    <VariantComponent
      profile={normalized.profile}
      personal={normalized.personal}
      telHref={normalized.telHref}
      ensureUrl={ensureUrl}
    />
  );
};

export default About;