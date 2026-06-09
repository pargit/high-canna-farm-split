"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Floating "back to top" button (backlog Phase 3). Hidden until the page is
// scrolled past 300px; tapping smooth-scrolls to the top. Positioned with the
// logical `end` inset so it sits bottom-right on LTR and bottom-left on RTL
// automatically. z-30 keeps it below the modal (z-40) and cart drawer (z-50).
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-24 end-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/75 text-white shadow-lg backdrop-blur transition hover:bg-black/90 active:scale-95"
    >
      <ArrowUp size={20} />
    </button>
  );
}
