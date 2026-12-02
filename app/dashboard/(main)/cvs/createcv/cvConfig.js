
// config/cvConfig.js

// ============================================================
// CV FORM FIELDS
// ============================================================

export const CV_FORM_FIELDS = [
  // BASIC INFORMATION
  {
    name: "fullName",
    label: "Full Name",
    type: "text",
    required: true,
    placeholder: "Enter your full name",
  },
  {
    name: "slug",
    label: "CV Link",
    type: "text",
    required: true,
    placeholder: "your-name",
    description: "Your public CV address.",
    pattern: "[a-z0-9]+(?:-[a-z0-9]+)*",
  },
  {
    name: "role",
    label: "Professional Title",
    type: "text",
    required: true,
    placeholder: "e.g. Software Engineer",
  },
  {
    name: "company",
    label: "Current Company",
    type: "text",
    placeholder: "Where do you currently work?",
  },
  {
    name: "education",
    label: "Education",
    type: "text",
    placeholder: "e.g. B.Sc. in Computer Science",
  },
  {
    name: "tagline",
    label: "Short Introduction",
    type: "textarea",
    placeholder: "A short introduction that appears at the top of your CV...",
  },
  {
    name: "about",
    label: "About Me",
    type: "textarea",
    placeholder: "Tell people a little about yourself...",
  },
  {
    name: "mobile",
    label: "Contact Number",
    type: "tel",
    required: true,
    placeholder: "01XXXXXXXXX",
  },

  // PERSONAL INFORMATION
  {
    name: "personal",
    label: "Personal Information",
    type: "repeater",
    itemLabel: "Personal Detail",
    addLabel: "Add Personal Detail",
    fields: [
      { name: "label", label: "Label", type: "text" },
      { name: "value", label: "Value", type: "text" },
      {
        name: "icon",
        label: "Icon",
        type: "select",
        options: [
          "calendar",
          "ruler",
          "droplets",
          "heart",
          "sparkles",
          "user",
        ],
      },
    ],
  },

  // FAMILY
  {
    name: "family",
    label: "Family Members",
    type: "repeater",
    itemLabel: "Family Member",
    addLabel: "Add Family Member",
    fields: [
      { name: "relation", label: "Relation", type: "text" },
      { name: "name", label: "Name", type: "text" },
      {
        name: "designation",
        label: "Occupation / Designation",
        type: "text",
      },
      {
        name: "tier",
        label: "Group",
        type: "select",
        options: ["parents", "siblings", "other"],
      },
    ],
  },

  // ADDRESSES
  {
    name: "addresses",
    label: "Addresses",
    type: "repeater",
    itemLabel: "Address",
    addLabel: "Add Address",
    fields: [
      { name: "label", label: "Address Type", type: "text" },
      { name: "area", label: "Area / Village", type: "text" },
      { name: "city", label: "City / District", type: "text" },
    ],
  },
];

// ============================================================
// HERO TEMPLATES
// ============================================================

export const CV_HERO_TEMPLATES = [
  { label: "Classic", value: "classic" },
  { label: "Cinematic", value: "cinematic" },
  { label: "Minimal", value: "minimal" },
  { label: "Split", value: "split" },
];

// ============================================================
// GALLERY TEMPLATES
// ============================================================

export const CV_GALLERY_TEMPLATES = [
  { label: "Masonry", value: "masonry" },
  { label: "Grid", value: "grid" },
  { label: "Featured", value: "featured" },
  { label: "Editorial", value: "editorial" },
  { label: "Justified", value: "justified" },
  { label: "Horizontal", value: "horizontal" },
  { label: "Showcase", value: "showcase" },
  { label: "Tiles", value: "tiles" },
  { label: "Bento", value: "bento" },
];

// ============================================================
// CV SECTIONS
// ============================================================

export const CV_DEFAULT_SECTIONS = [
  {
    id: "hero",
    type: "hero",
    label: "Hero Section",
    enabled: true,
    settings: { variant: "classic" },
  },
  {
    id: "showcase",
    type: "showcase",
    label: "Photo Gallery",
    enabled: true,
    settings: { variant: "masonry" },
  },
  {
    id: "about-personal",
    type: "aboutPersonal",
    label: "About & Personal Information",
    enabled: true,
    settings: {},
  },
  {
    id: "family",
    type: "family",
    label: "Family Information",
    enabled: true,
    settings: {},
  },
  {
    id: "contact-locations",
    type: "contactLocations",
    label: "Contact & Addresses",
    enabled: true,
    settings: {},
  },
];

// ============================================================
// DEFAULT CV VALUES
// ============================================================

export const CV_DEFAULT_VALUES = {
  status: "draft",
  fullName: "",
  slug: "",
  role: "",
  company: "",
  education: "",
  tagline: "",
  about: "",
  mobile: "",
  personal: [],
  family: [],
  addresses: [],
  media: {
    heroPortrait: "",
    gallery: [],
    assignments: {
      hero: null,
      showcase: [],
      aboutPersonal: [],
      family: [],
      contactLocations: [],
    },
  },
};

// ============================================================
// DEFAULT CV METADATA
// ============================================================

export const CV_DEFAULT_METADATA = {
  type: "cv_portfolio",
  category: "biodata",
  access: [{ email: "anyone", role: "anyone" }],
};
