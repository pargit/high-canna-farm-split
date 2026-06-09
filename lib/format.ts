import type { ProductReview, ProductVariation, ReviewSummary, UnitType } from "./types";
import type { Locale } from "./i18n/translations";

/**
 * Resolve a translatable text field for the active locale, falling back to the
 * main (English) value when the chosen translation is missing/blank.
 */
export function localizedText(
  base: string | null,
  he: string | null | undefined,
  th: string | null | undefined,
  locale: Locale,
): string {
  const variant = locale === "he" ? he : locale === "th" ? th : null;
  return (variant && variant.trim()) || base || "";
}

/** Format a numeric price with thousands separators, e.g. 4000 -> "4,000". */
export function formatAmount(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

/** Price with currency symbol appended, e.g. "4,000 ฿". */
export function formatPrice(value: number, symbol: string): string {
  return `${formatAmount(value)} ${symbol}`;
}

/** Human label for a variation's value given the product unit type, e.g. "20g". */
export function unitLabel(value: number, unitType: UnitType): string {
  switch (unitType) {
    case "weight_g":
      return `${formatAmount(value)}g`;
    case "volume_ml":
      return `${formatAmount(value)}ml`;
    case "quantity_pcs":
      return `${formatAmount(value)} pcs`;
  }
}

/** Display label for a variation: its name if set, else its unit value. */
export function variationDisplayName(
  variation: ProductVariation,
  unitType: UnitType,
): string {
  return variation.name ?? unitLabel(variation.value, unitType);
}

/** Whether a media URL should render as an HTML5 <video> (vs an image). */
export function isVideo(url: string): boolean {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url);
}

/** Aggregate score + count from a list of (already approved) reviews. */
export function summarizeReviews(reviews: ProductReview[]): ReviewSummary {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}
