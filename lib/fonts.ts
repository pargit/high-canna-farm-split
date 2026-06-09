import { Baloo_2, Fredoka, Fraunces, Jost } from "next/font/google";

// Cartoon theme fonts (see cartoon-design-system.md §1). Exposed as CSS variables
// so the scoped cartoon stylesheet (app/cartoon.css) can reference them. Only
// applied where the `.variable` classes are attached (the cartoon storefront
// root + cartoon-skinned overlays), so the classic theme is unaffected.
export const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

/** Class string to attach the cartoon font CSS variables to a wrapper element. */
export const cartoonFontVars = `${baloo.variable} ${fredoka.variable}`;

// Luxury theme fonts (luxury-design-system.md §1): Fraunces optical serif for
// display, Jost geometric sans (light) for body. Same --font-display/--font-body
// variable names as cartoon — only one theme's vars class is mounted at a time.
export const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
  display: "swap",
});

/** Class string to attach the luxury font CSS variables to a wrapper element. */
export const luxuryFontVars = `${fraunces.variable} ${jost.variable}`;
