// Font family CSS strings (with safe system fallbacks). Actual font data is
// embedded in fonts-data.ts and loaded on demand per-template by FontLoader,
// so each render only loads the 1–2 families it actually uses.

export const FONTS = {
  poppins: '"Poppins", system-ui, sans-serif',
  inter: '"Inter", system-ui, sans-serif',
  montserrat: '"Montserrat", system-ui, sans-serif',
  playfair: '"Playfair Display", Georgia, serif',
  oswald: '"Oswald", system-ui, sans-serif',
  bebas: '"Bebas Neue", Impact, sans-serif',
  anton: '"Anton", Impact, sans-serif',
} as const;

// Default font used where a template doesn't specify one.
export const FONT = FONTS.poppins;

// Extract the primary family name (first quoted token) from a CSS font stack.
export const familyOf = (cssFontStack: string): string => {
  const m = cssFontStack.match(/"([^"]+)"/);
  return m ? m[1] : cssFontStack.split(",")[0].trim();
};
