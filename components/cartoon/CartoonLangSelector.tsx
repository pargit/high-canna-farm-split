"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { LOCALE_META } from "@/lib/i18n/translations";
import { AVAILABLE_LOCALES, SHOW_LANGUAGE_PICKER } from "@/lib/site";

// Cartoon-styled language picker (mirrors BrandHeader's, different skin).
export function CartoonLangSelector() {
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useI18n();
  const current = LOCALE_META[locale];

  // Single-locale sites (local_thai) have no picker at all.
  if (!SHOW_LANGUAGE_PICKER) return null;

  return (
    <div className="relative">
      <button
        type="button"
        className="ctn-lang"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{current.flag}</span>
        <span>{current.label}</span>
        <ChevronDown size={14} />
      </button>

      {open && (
        <ul className="ctn-lang-menu" role="listbox">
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
