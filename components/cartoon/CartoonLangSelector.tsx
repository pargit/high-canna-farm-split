"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { LOCALES, LOCALE_META } from "@/lib/i18n/translations";

// Cartoon-styled language picker (mirrors BrandHeader's, different skin).
export function CartoonLangSelector() {
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useI18n();
  const current = LOCALE_META[locale];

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
