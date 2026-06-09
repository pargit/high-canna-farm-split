"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createTranslator,
  DEFAULT_LOCALE,
  dirFor,
  type Locale,
  type TFunction,
  type UiOverrides,
} from "./translations";

// Locale lives in a persisted Zustand store (same pattern as the cart). Server
// and first client paint use DEFAULT_LOCALE, so there's no hydration mismatch;
// the persisted choice is applied on rehydration.
interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale) => set({ locale }),
    }),
    // skipHydration: don't read localStorage at import time. We rehydrate after
    // mount so the server and first client render both use DEFAULT_LOCALE — a
    // mismatch here would break hydration (and all interactivity) on devices
    // that have a non-default locale stored.
    { name: "hcf-locale", skipHydration: true },
  ),
);

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TFunction;
  dir: "ltr" | "rtl";
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({
  children,
  overrides,
}: {
  children: React.ReactNode;
  overrides?: UiOverrides;
}) {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  // Load the persisted locale after mount (see skipHydration above).
  useEffect(() => {
    useLocaleStore.persist.rehydrate();
  }, []);

  // Reflect language/direction on <html> so the whole document (including
  // portaled toasts/modals) flips to RTL for Hebrew.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t: createTranslator(locale, overrides), dir: dirFor(locale) }),
    [locale, setLocale, overrides],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within a LanguageProvider");
  return ctx;
}
