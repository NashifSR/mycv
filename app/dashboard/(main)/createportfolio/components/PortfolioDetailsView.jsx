"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import Hero from "./portfolioComponents/hero/Hero";
import Contact from "./portfolioComponents/contact/Contact";
import Social from "./portfolioComponents/social/Social";
import Experience from "./portfolioComponents/experience/Experience";
import Education from "./portfolioComponents/education/Education";
import Skills from "./portfolioComponents/skills/Skills";
import Projects from "./portfolioComponents/projects/Projects";
import Services from "./portfolioComponents/services/Services";
import Gallery from "./portfolioComponents/gallery/Gallery";
import Certificates from "./portfolioComponents/certificates/Certificates";
import Awards from "./portfolioComponents/awards/Awards";
import Languages from "./portfolioComponents/languages/Language"; 
import VolunteerExperience from "./portfolioComponents/volunteerexperience/Volunteerexperience"; 
import Publications from "./portfolioComponents/publications/Publications";
import Blogs from "./portfolioComponents/blogs/Blogs";
import Testimonials from "./portfolioComponents/testimonials/Testimonials";
import References from "./portfolioComponents/references/Refereces"; 
import About from "./portfolioComponents/about/About";

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

// Helper to safely convert string variants from legacy data into numbers
const normalizeVariant = (val, fallback = 1) => {
  if (!val) return fallback;
  if (typeof val === "number") return val;
  
  const map = {
    default: 1,
    classic: 1,
    masonry: 1,
    grid: 2,
    editorial: 3,
    minimal: 4,
    split: 5,
    timeline: 3,
    cards: 5,
  };
  
  const str = String(val).toLowerCase();
  return map[str] || parseInt(str, 10) || fallback;
};

const PortfolioDetailsView = ({
  asset = null,
  slug = "",
  loading = false,
  error = null,
  isPreviewMode = false,
}) => {
  const profile = useMemo(() => {
    if (!asset) return null;
    const data = asset.data || {};
    
    // Merge variants from both asset root and data, ensuring numbers
    const variants = {
      ...(asset.variants || {}),
      ...(data.variants || {}),
    };

    const resolvedTitle =
      data.professionalTitle || data.role || data.profession || "";
    const resolvedOrg =
      data.organization ||
      data.company ||
      data.experience?.[0]?.company ||
      (asset.business && asset.business !== "professional"
        ? asset.business
        : "") ||
      "";
    const resolvedPhone = data.phone || data.mobile || "";
    const resolvedSummary = data.professionalSummary || data.about || "";

    return {
      ...data,
      slug: asset.slug || data.slug || slug,
      professionalTitle: resolvedTitle,
      role: resolvedTitle,
      organization: resolvedOrg,
      company: resolvedOrg,
      phone: resolvedPhone,
      mobile: resolvedPhone,
      professionalSummary: resolvedSummary,
      about: resolvedSummary,
      
      // Normalize all variants to numbers
      heroVariant: normalizeVariant(asset.appearance?.heroVariant || data.heroVariant || variants.hero, 1),
      aboutVariant: normalizeVariant(asset.appearance?.aboutVariant || data.aboutVariant || variants.about, 1),
      variants: {
        contact: normalizeVariant(variants.contact, 1),
        experience: normalizeVariant(variants.experience, 1),
        education: normalizeVariant(variants.education, 1),
        skills: normalizeVariant(variants.skills, 1),
        projects: normalizeVariant(variants.projects, 1),
        services: normalizeVariant(variants.services, 1),
        gallery: normalizeVariant(variants.gallery, 1),
        certifications: normalizeVariant(variants.certifications, 1),
        awards: normalizeVariant(variants.awards, 1),
        languages: normalizeVariant(variants.languages, 1),
        volunteer: normalizeVariant(variants.volunteer, 1),
        publications: normalizeVariant(variants.publications, 1),
        blogs: normalizeVariant(variants.blogs, 1),
        testimonials: normalizeVariant(variants.testimonials, 1),
        references: normalizeVariant(variants.references, 1),
        additional: normalizeVariant(variants.additional, 1),
      },
    };
  }, [asset, slug]);

  if (!isPreviewMode && loading && !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F17] text-slate-300">
        <Loader2 size={18} className="mr-2 animate-spin text-amber-400" />
        Loading portfolio...
      </div>
    );
  }

  if (!isPreviewMode && (error || !profile)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0F17] px-6 text-center text-slate-200">
        <p className="text-lg font-bold text-white">Portfolio not found</p>
        <p className="mt-1 text-sm text-slate-400">
          {error?.message || `No portfolio matched "${slug}".`}
        </p>

        <Link
          href="/directory"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
        >
          <ArrowLeft size={15} />
          Back to Directory
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[320px] items-center justify-center bg-[#0B0F17] px-6 text-center text-xs text-slate-400">
        No portfolio preview available yet.
      </div>
    );
  }

  const badges = Array.isArray(profile.badges) ? profile.badges : [];
  const personal = Array.isArray(profile.personal) ? profile.personal : [];
  const experience = Array.isArray(profile.experience) ? profile.experience : [];
  const education = Array.isArray(profile.education) ? profile.education : [];
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const projects = Array.isArray(profile.projects) ? profile.projects : [];
  const certifications = Array.isArray(profile.certifications) ? profile.certifications : [];
  const awards = Array.isArray(profile.awards) ? profile.awards : [];
  const languages = Array.isArray(profile.languages) ? profile.languages : [];
  const volunteer = Array.isArray(profile.volunteer) ? profile.volunteer : [];
  const blogs = Array.isArray(profile.blogs) ? profile.blogs : [];
  const publications = Array.isArray(profile.publications) ? profile.publications : [];
  const services = Array.isArray(profile.services) ? profile.services : [];
  const testimonials = Array.isArray(profile.testimonials) ? profile.testimonials : [];
  const references = Array.isArray(profile.references) ? profile.references : [];
  const additional = Array.isArray(profile.additional) ? profile.additional : [];
  
  const galleryItems = Array.isArray(profile.gallery) && profile.gallery.length > 0
    ? profile.gallery
    : Array.isArray(profile.media?.gallery)
      ? profile.media.gallery
      : [];

  const media = profile.media || {};
  
  // Check root data first, then fallback to media object
  const portraitUrl = getImageUrl(profile.heroPortrait || media.heroPortrait);
  const heroMedia = { ...media, heroPortrait: portraitUrl };

  const telHref = profile.phone
    ? `tel:${String(profile.phone).replace(/[^+\d]/g, "")}`
    : "";

  const v = profile.variants || {};

  return (
    <div
      className={
        isPreviewMode
          ? "bg-[#0B0F17] text-slate-100"
          : "min-h-screen bg-[#0B0F17] text-slate-100"
      }
    >
      <main
        className={
          isPreviewMode
            ? "mx-auto max-w-6xl px-4 pb-12 pt-5 sm:px-6"
            : "mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8"
        }
      >
        {!isPreviewMode && (
          <div className="mb-6">
            <Link
              href="/directory"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-amber-300"
            >
              <ArrowLeft size={14} />
              Back to Directory
            </Link>
          </div>
        )}

        <Hero
          profile={profile}
          media={heroMedia}
          badges={badges}
          telHref={telHref}
          variant={profile.heroVariant}
        />

        <div className="mt-12 space-y-12">
          <About
            profile={profile}
            personal={personal}
            telHref={telHref}
            variant={profile.aboutVariant}
          />
          <Contact profile={profile} variant={v.contact} />
          <Social profile={profile} socials={profile.socials} />
          <Experience items={experience} variant={v.experience} />
          <Education items={education} variant={v.education} />
          <Skills items={skills} variant={v.skills} />
          <Projects items={projects} variant={v.projects} />
          <Services items={services} />
          <Gallery gallery={galleryItems} variant={v.gallery} />
          <Certificates items={certifications} variant={v.certifications} />
          <Awards items={awards} variant={v.awards} />
          <Languages items={languages} variant={v.languages} />
          <VolunteerExperience items={volunteer} variant={v.volunteer} />
          <Publications items={publications} />
          <Blogs items={blogs} variant={v.blogs} />
          <Testimonials items={testimonials} />
          <References items={references} />
          {additional.length > 0 && <AdditionalBlock items={additional} />}
        </div>
      </main>
    </div>
  );
};

// Small inline renderer for the generic "additional" section
const AdditionalBlock = ({ items }) => (
  <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
    <h2 className="text-2xl font-bold text-white">Additional Information</h2>
    <ul className="mt-6 space-y-4">
      {items.map((item, i) => (
        <li
          key={i}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-white">{item.title}</p>
              {item.subtitle && (
                <p className="text-sm text-amber-300">{item.subtitle}</p>
              )}
            </div>
            {item.date && (
              <span className="text-xs text-slate-400 whitespace-nowrap">
                {item.date}
              </span>
            )}
          </div>
          {item.description && (
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-300">
              {item.description}
            </p>
          )}
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-amber-300 hover:underline"
            >
              View link →
            </a>
          )}
        </li>
      ))}
    </ul>
  </section>
);

export default PortfolioDetailsView;