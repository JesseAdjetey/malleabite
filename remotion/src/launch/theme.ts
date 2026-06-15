/**
 * Malleabite brand tokens — sourced directly from the app.
 *
 *  - theme-color (index.html)         → #8b5cf6   (purple-500)
 *  - tailwind "timegeist" palette     → primary #8664A0, secondary #6B46C1,
 *                                        accent #9F7AEA, light #E9D8FD, dark #322659
 *  - tailwind "purple" palette        → 400 #A78BFA · 500 #8B5CF6 · 600 #7C3AED ·
 *                                        700 #6D28D9 · 800 #5B21B6 · 900 #4C1D95 · 950 #2E1065
 *  - dark background (themes/base.css)→ hsl(240 21% 11%) ≈ #16161f
 *  - card (dark)                      → hsl(240 21% 14%) ≈ #1d1d29
 *  - font (tailwind.config.ts)        → "Geist Mono"
 *
 * Nothing here is invented — every value maps to a real token in the codebase.
 */

export const COLORS = {
  // Core purple ramp (tailwind `purple`)
  p400: "#A78BFA",
  p500: "#8B5CF6", // app theme-color
  p600: "#7C3AED",
  p700: "#6D28D9",
  p800: "#5B21B6",
  p900: "#4C1D95",
  p950: "#2E1065",

  // timegeist accents
  accent: "#9F7AEA",
  secondary: "#6B46C1",
  light: "#E9D8FD",

  // Surfaces (dark theme)
  bg: "#16161f", // hsl(240 21% 11%)
  bgDeep: "#0f0d16",
  card: "#1d1d29", // hsl(240 21% 14%)
  surface2: "#221e31",
  border: "rgba(139,92,246,0.22)",
  borderSoft: "rgba(255,255,255,0.08)",

  // Text
  text: "#f5f5f7",
  muted: "#9ca3af",
  mutedDim: "#6b7280",

  // Real in-app event colours (src/styles/themes.css, dark variants → hsl)
  eventBlue: "hsl(221 83% 75%)",
  eventGreen: "hsl(142 69% 58%)",
  eventOrange: "hsl(24 89% 74%)",
  eventPink: "hsl(330 84% 85%)",
  eventRed: "hsl(354 76% 75%)",
  eventTeal: "hsl(174 59% 65%)",
} as const;

// Geist Mono is the app's display + body face. Fallback chain mirrors the OS stack.
export const MONO =
  '"Geist Mono","ui-monospace","Cascadia Code","SF Mono","Fira Mono",monospace';
export const FONT = MONO;

export const BRAND_GRADIENT = `linear-gradient(135deg, ${COLORS.p500}, ${COLORS.p700})`;
export const BRAND_GLOW = "0 0 56px rgba(139,92,246,0.55)";

// Screenshot capture geometry — every public/*.png is 3024×1964 retina,
// rendered into 1920×1080 with objectFit:cover.
export const SHOT = { src: 3024, srcH: 1964, w: 1920, h: 1080 } as const;
