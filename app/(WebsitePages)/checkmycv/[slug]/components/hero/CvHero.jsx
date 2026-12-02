
"use client";

import React from "react";
import HeroCinematic from "./templates/HeroCinematic";
import HeroClassic from "./templates/HeroClassic";
import HeroMinimal from "./templates/HeroMinimal";
import HeroSplit from "./templates/HeroSplit";

const CvHero = ({
  profile,
  media,
  badges,
  telHref,
  variant, // Default variant
}) => {
  const templates = {
    cinematic: HeroCinematic,
    classic: HeroClassic,
    minimal: HeroMinimal,
    split: HeroSplit,
  };

  const SelectedHero = templates[variant] || HeroClassic;

  return (
    <SelectedHero
      profile={profile}
      media={media}
      badges={badges}
      telHref={telHref}
    />
  );
};

export default CvHero;
