// components/my-cv-bento/registry.js
import { HERO_VARIANTS } from "./hero";
import { SHOWCASE_VARIANTS } from "./showcase";
import { ABOUT_PERSONAL_VARIANTS } from "./about-personal";
import { FAMILY_VARIANTS } from "./family";
import { CONTACT_LOCATIONS_VARIANTS } from "./contact-locations";

export const SECTION_REGISTRY = {
  hero: HERO_VARIANTS,
  showcase: SHOWCASE_VARIANTS,
  aboutPersonal: ABOUT_PERSONAL_VARIANTS,
  family: FAMILY_VARIANTS,
  contactLocations: CONTACT_LOCATIONS_VARIANTS,
};

export function resolveSectionComponent(sectionType, variantName) {
  const variants = SECTION_REGISTRY[sectionType];
  if (!variants || typeof variants !== "object") return null;

  if (variantName && variants[variantName]) {
    return variants[variantName];
  }

  // Fallback to the first registered variant so a missing/typo variant never crashes the page
  const firstKey = Object.keys(variants)[0];
  return firstKey ? variants[firstKey] : null;
}