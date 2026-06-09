// Build-time site profile. The app ships as two strictly data-isolated runtime
// profiles selected by NEXT_PUBLIC_SITE_TARGET at build time:
//
//   local_thai (Site A) — Thai only, no language picker, local price tier.
//   tourist    (Site B) — English + Hebrew toggle, tourist price tier.
//
// This module is the single source of truth for the active target and the
// locales each site exposes. It is imported by both server (lib/data.ts) and
// client (i18n + header) code, so it must stay free of server-only imports.

import { SITE_TARGETS, type SiteTarget } from "./types";
import type { Locale } from "./i18n/translations";

const raw = process.env.NEXT_PUBLIC_SITE_TARGET;

// Strict validation: an explicitly-set-but-invalid value is a build/config error
// and must fail loudly rather than silently mis-segregate pricing. An ABSENT
// value falls back to 'tourist' so local dev / CI builds keep working.
function resolveSiteTarget(): SiteTarget {
  if (raw === undefined || raw === "") return "tourist";
  if (!SITE_TARGETS.includes(raw as SiteTarget)) {
    throw new Error(
      `Invalid NEXT_PUBLIC_SITE_TARGET "${raw}". Must be one of: ${SITE_TARGETS.join(", ")}.`,
    );
  }
  return raw as SiteTarget;
}

export const SITE_TARGET: SiteTarget = resolveSiteTarget();

// Locales each site exposes, in display order. First entry is the site default.
const SITE_LOCALES: Record<SiteTarget, Locale[]> = {
  local_thai: ["th"],
  tourist: ["en", "he"],
};

export const AVAILABLE_LOCALES: Locale[] = SITE_LOCALES[SITE_TARGET];
export const SITE_DEFAULT_LOCALE: Locale = AVAILABLE_LOCALES[0];

// Whether the language picker should render at all. A single-locale site
// (local_thai) hides it entirely; a multi-locale site shows it.
export const SHOW_LANGUAGE_PICKER = AVAILABLE_LOCALES.length > 1;

/** Coerce a stored/unknown locale to one this site allows (else the default). */
export function coerceSiteLocale(locale: string | null | undefined): Locale {
  return AVAILABLE_LOCALES.includes(locale as Locale)
    ? (locale as Locale)
    : SITE_DEFAULT_LOCALE;
}
