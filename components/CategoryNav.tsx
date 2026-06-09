"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";

// Sticky category selector (PRD-addons §2.4). Pills SCROLL to their section —
// they do not filter. The active pill tracks the section in view via an
// IntersectionObserver. Sticks just below the 56px brand header (top-14).
export function CategoryNav({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState<string | undefined>(categories[0]?.id);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActive(visible[0].target.id.replace("category-", ""));
        }
      },
      // Activate when a section's heading reaches just under the sticky headers.
      { rootMargin: "-120px 0px -70% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(`category-${c.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categories]);

  // Keep the active pill in view within the horizontal scroller.
  useEffect(() => {
    if (active && pillRefs.current[active]) {
      pillRefs.current[active]?.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }, [active]);

  const scrollToSection = (id: string) => {
    document.getElementById(`category-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className="sticky top-14 z-20 border-b border-gray-100 bg-page/95 backdrop-blur">
      <div className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => {
          const isActive = c.id === active;
          return (
            <button
              key={c.id}
              type="button"
              ref={(el) => {
                pillRefs.current[c.id] = el;
              }}
              onClick={() => scrollToSection(c.id)}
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
