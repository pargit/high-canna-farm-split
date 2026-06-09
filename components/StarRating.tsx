"use client";

import { useState } from "react";
import { Star } from "lucide-react";

/** Read-only star display supporting fractional fill (e.g. 4.8 / 5). */
export function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className="relative inline-flex" aria-label={`${value} out of 5 stars`}>
      <span className="flex gap-0.5 text-gray-300">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span
        className="absolute inset-0 flex gap-0.5 overflow-hidden text-yellow-400"
        style={{ width: `${pct}%` }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={size} fill="currentColor" strokeWidth={0} className="shrink-0" />
        ))}
      </span>
    </span>
  );
}

/** Interactive 1–5 star input with hover preview. */
export function StarRatingInput({
  value,
  onChange,
  size = 28,
}: {
  value: number;
  onChange: (rating: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className="text-yellow-400 transition-transform hover:scale-110"
        >
          <Star
            size={size}
            strokeWidth={1.5}
            fill={n <= active ? "currentColor" : "none"}
            className={n <= active ? "text-yellow-400" : "text-gray-300"}
          />
        </button>
      ))}
    </div>
  );
}
