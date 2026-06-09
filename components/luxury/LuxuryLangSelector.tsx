"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { LOCALES, LOCALE_META } from "@/lib/i18n/translations";

// Luxury-styled language picker (mirrors BrandHeader's, different skin).
export function LuxuryLangSelector() {
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useI18n();
  const current = LOCALE_META[locale];

  return (
    <div className="relative">
      <button
        type="button"
        className="lux-lang"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{current.flag}</span>
        <span>{current.label}</span>
        <ChevronDown size={13} />
      </button>

      {open && (
        <ul className="lux-lang-menu" role="listbox">
          {LOCALES.map((code) => {
            const meta = LOCALE_META[code];
            return (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => {
                    setLocale(code);
                    setOpen(false);
                  }}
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
  );
}
