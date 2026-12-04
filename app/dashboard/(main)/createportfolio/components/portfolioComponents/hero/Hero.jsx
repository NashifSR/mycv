"use client";

import React, { useMemo } from "react";
import HeroDefault from "./templates/HeroDefault";
import HeroClassic from "./templates/HeroClassic";
import HeroCinematic from "./templates/HeroCinematic";
import HeroMinimal from "./templates/HeroMinimal";
import HeroSplit from "./templates/HeroSplit";

const VARIANT_COMPONENTS = {
  1: HeroClassic,
  2: HeroCinematic,
  3: HeroMinimal,
  4: HeroSplit,
};

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

const formatEducationText = (education) => {
  if (!education) return "";
  if (typeof education === "string") return education.trim();

  const items = Array.isArray(education) ? education : [education];
  for (const entry of items) {
    if (!entry) continue;
    if (typeof entry === "string") {
      const text = entry.trim();
      if (text) return text;
    } else if (typeof entry === "object") {
      const text = [
        entry.qualification || entry.degree || "",
        entry.fieldOfStudy || "",
        entry.institution || entry.school || "",
      ]
        .filter(Boolean)
        .join(" • ");
      if (text) return text;
    }
  }
  return "";
};

const Hero = ({
  profile = {},
  media = {},
  badges = [],
  telHref = "",
  variant = "default",
}) => {
  const normalized = useMemo(() => {
    const safeProfile = profile && typeof profile === "object" ? profile : {};
    const safeMedia = media && typeof media === "object" ? media : {};

    const role =
      safeProfile.professionalTitle ||
      safeProfile.role ||
      safeProfile.profession ||
      "";
    const company =
      safeProfile.organization ||
      safeProfile.company ||
      safeProfile.experience?.[0]?.company ||
      "";
    const phone = safeProfile.phone || safeProfile.mobile || "";
    const summary = safeProfile.professionalSummary || safeProfile.about || "";
    const educationText = formatEducationText(safeProfile.education);
    const portraitUrl =
      getImageUrl(safeMedia.heroPortrait) ||
      getImageUrl(safeProfile.media?.heroPortrait);

    const resolvedProfile = {
      ...safeProfile,
      role,
      professionalTitle: safeProfile.professionalTitle || role,
      company,
      organization: safeProfile.organization || company,
      phone,
      mobile: phone,
      about: summary,
      professionalSummary: summary,
      educationText,
    };

    const resolvedMedia = {
      ...safeMedia,
      heroPortrait: portraitUrl,
    };

    const resolvedBadges = Array.isArray(badges)
      ? badges.filter(Boolean)
      : Array.isArray(safeProfile.badges)
      ? safeProfile.badges.filter(Boolean)
      : [];

    const resolvedTelHref =
      telHref || (phone ? `tel:${String(phone).replace(/[^+\d]/g, "")}` : "");

    return {
      profile: resolvedProfile,
      media: resolvedMedia,
      badges: resolvedBadges,
      telHref: resolvedTelHref,
    };
  }, [profile, media, badges, telHref]);

  const variantKey = String(variant ?? "default").trim();
  const VariantComponent = VARIANT_COMPONENTS[variantKey] || HeroDefault;

  return (
    <VariantComponent
      profile={normalized.profile}
      media={normalized.media}
      badges={normalized.badges}
      telHref={normalized.telHref}
    />
  );
};

export default Hero;