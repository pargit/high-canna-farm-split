"use client";

import { useState } from "react";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { Product } from "@/lib/types";
import { summarizeReviews } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import { StarRating } from "./StarRating";
import { WriteReviewModal } from "./WriteReviewModal";

// Customer Reviews section (PRD Feature 2): aggregate summary, review feed with
// photo thumbnails (opening a fullscreen lightbox), and the Write a Review entry.
export function Reviews({ product }: { product: Product }) {
  const { t } = useI18n();
  const [writeOpen, setWriteOpen] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const { average, count } = summarizeReviews(product.reviews);

  return (
    <section className="border-t border-gray-100 pt-5">
      <h3 className="mb-3 text-base font-bold">{t("customerReviews")}</h3>

      {count > 0 ? (
        <div className="mb-4 flex items-center gap-3">
          <span className="text-3xl font-bold">{average.toFixed(1)}</span>
          <div>
            <StarRating value={average} size={18} />
            <p className="text-xs text-gray-500">
              {count === 1
                ? t("basedOnOne", { count })
                : t("basedOnOther", { count })}
            </p>
          </div>
        </div>
      ) : (
        <p className="mb-4 text-sm text-gray-500">{t("noReviews")}</p>
      )}

      <ul className="flex flex-col gap-4">
        {product.reviews.map((r) => (
          <li key={r.id} className="rounded-xl bg-gray-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{r.customer_name}</span>
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
              </span>
            </div>
            <div className="my-1">
              <StarRating value={r.rating} size={14} />
            </div>
            {r.comment && <p className="text-sm text-gray-700">{r.comment}</p>}
            {r.review_media_urls.length > 0 && (
              <div className="mt-2 flex gap-2">
                {r.review_media_urls.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setLightbox(url)}
                    className="relative h-16 w-16 overflow-hidden rounded-lg"
                  >
                    <Image src={url} alt="" fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setWriteOpen(true)}
        className="mt-4 w-full rounded-xl border border-interactive-blue py-2.5 text-sm font-semibold text-interactive-blue transition hover:bg-blue-50"
      >
        {t("writeReview")}
      </button>

      <WriteReviewModal
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        productId={product.id}
        productName={product.name}
      />

      {/* Fullscreen photo lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute right-4 top-4 text-white"
              onClick={() => setLightbox(null)}
            >
              <X size={28} />
            </button>
            <div className="relative h-[80vh] w-full max-w-2xl">
              <Image src={lightbox} alt="" fill sizes="100vw" className="object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
