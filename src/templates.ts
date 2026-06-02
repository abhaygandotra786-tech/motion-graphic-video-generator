import { FONTS } from "./font";

// A template bundles a look: which palette family to use, fonts for headings
// and body, a default background style, and an overall "mood" that nudges the
// planner's choices. Users pick one in the web UI.

export type Template = {
  id: string;
  label: string;
  description: string;
  family: string; // key into theme FAMILIES
  headingFont: string;
  bodyFont: string;
  // Preferred background variants for this template (scenes still vary).
  backgrounds: ("blobs" | "grid" | "rings" | "particles" | "waves")[];
  // Heading style tweaks.
  uppercase?: boolean;
  letterSpacing?: number;
};

export const TEMPLATES: Record<string, Template> = {
  bold: {
    id: "bold",
    label: "Bold Punch",
    description: "Heavy condensed type, high energy — great for hooks & promos.",
    family: "vibrant",
    headingFont: FONTS.anton,
    bodyFont: FONTS.poppins,
    backgrounds: ["blobs", "particles", "rings"],
    uppercase: true,
    letterSpacing: 0,
  },
  elegant: {
    id: "elegant",
    label: "Elegant Editorial",
    description: "Serif headings with airy body text — premium and calm.",
    family: "pastelDark",
    headingFont: FONTS.playfair,
    bodyFont: FONTS.inter,
    backgrounds: ["blobs", "rings", "waves"],
    uppercase: false,
    letterSpacing: -1,
  },
  corporate: {
    id: "corporate",
    label: "Clean Corporate",
    description: "Crisp sans-serif on cool tones — data, stats and business.",
    family: "cool",
    headingFont: FONTS.montserrat,
    bodyFont: FONTS.inter,
    backgrounds: ["grid", "waves", "rings"],
    uppercase: false,
    letterSpacing: -0.5,
  },
  minimal: {
    id: "minimal",
    label: "Minimal Mono",
    description: "Monochrome, restrained, lots of negative space.",
    family: "mono",
    headingFont: FONTS.poppins,
    bodyFont: FONTS.inter,
    backgrounds: ["grid", "particles", "waves"],
    uppercase: false,
    letterSpacing: -1,
  },
  sport: {
    id: "sport",
    label: "Sport Headline",
    description: "Tall condensed caps and warm punch — sports & news vibes.",
    family: "warm",
    headingFont: FONTS.oswald,
    bodyFont: FONTS.poppins,
    backgrounds: ["particles", "blobs", "grid"],
    uppercase: true,
    letterSpacing: 0.5,
  },
};

export const DEFAULT_TEMPLATE = "bold";

export const getTemplate = (id?: string): Template =>
  (id && TEMPLATES[id]) || TEMPLATES[DEFAULT_TEMPLATE];

export const TEMPLATE_LIST = Object.values(TEMPLATES);
