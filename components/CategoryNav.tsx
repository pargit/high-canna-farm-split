"use client";

import { useEffect, useRef } from "react";
import type { Category } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";

export const ALL_CATEGORY = "all";

// Sticky category selector. Pills FILTER the product grid (PRD-addons §2.4): the
// active pill drives which category section the parent renders. An "All" pill is
// injected first and is the default active state. Sticks below the brand header.
export function CategoryNav({
  categories,
  active,
  onSelect,
}: {
  categories: Category[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useI18n();
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Keep the active pill in view within the horizontal scroller.
  useEffect(() => {
    pillRefs.current[active]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  const pills = [{ id: ALL_CATEGORY, emoji: null, name: t("all") }, ...categories];

  return (
    <nav className="sticky top-14 z-20 border-b border-gray-100 bg-page/95 backdrop-blur">
      <div className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {pills.map((c) => {
          const isActive = c.id === active;
          return (
            <button
              key={c.id}
              type="button"
              ref={(el) => {
                pillRefs.current[c.id] = el;
              }}
              onClick={() => onSelect(c.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-interactive-blue text-white"
                  : "bg-white text-gray-700 ring-1 ring-gray-200"
              }`}
            >
              {c.emoji && <span>{c.emoji}</span>}
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
