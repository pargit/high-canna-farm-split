"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { LOCALE_META } from "@/lib/i18n/translations";
import { AVAILABLE_LOCALES, SHOW_LANGUAGE_PICKER } from "@/lib/site";

// Sticky brand banner with a working language selector (English / Hebrew / Thai).
// Selecting a language updates the i18n context, which persists the choice and
// flips the document to RTL for Hebrew.
export function BrandHeader({
  name,
  showTranslate,
}: {
  name: string;
  showTranslate: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useI18n();
  const current = LOCALE_META[locale];

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-center bg-white px-4 shadow-sm">
      <h1 className="text-lg font-bold tracking-tight">💚 {name} 💚</h1>

      {SHOW_LANGUAGE_PICKER && showTranslate && (
        <div className="absolute end-3">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            className="flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1 text-sm"
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span>{current.flag}</span>
            <span className="font-medium">{current.label}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {open && (
            <ul
              className="absolute end-0 mt-1 w-32 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg"
              role="listbox"
            >
              {AVAILABLE_LOCALES.map((code) => {
                const meta = LOCALE_META[code];
                return (
                  <li key={code}>
                    <button
                      type="button"
                      onClick={() => {
                        setLocale(code);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-start text-sm hover:bg-gray-50 ${
                        code === locale ? "font-semibold text-interactive-blue" : ""
                      }`}
                    >
                      <span>{meta.flag}</span>
                      <span>{meta.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </header>
  );
}
