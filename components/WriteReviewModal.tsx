"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";
import { useI18n } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { StarRatingInput } from "./StarRating";

const MAX_PHOTOS = 3;
const MAX_COMMENT = 500;

// "Write a Review" dialog (PRD Feature 2). Photos are compressed client-side to
// 1200px, uploaded to Storage, and the review is inserted with is_approved=false
// (RLS enforces pending). It then surfaces in the admin moderation queue. When
// Supabase isn't configured (local demo), it just shows the pending toast.
export function WriteReviewModal({
  open,
  onClose,
  productId,
  productName,
}: {
  open: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
}) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<{ url: string; file: File }[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setName("");
    setRating(0);
    setComment("");
    setPhotos((p) => {
      p.forEach((x) => URL.revokeObjectURL(x.url));
      return [];
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const selected = Array.from(files).slice(0, room);
    setCompressing(true);
    try {
      const compressed = await Promise.all(
        selected.map(async (file) => {
          const out = await imageCompression(file, {
            maxWidthOrHeight: 1200,
            maxSizeMB: 1,
            useWebWorker: true,
          });
          return { url: URL.createObjectURL(out), file: out };
        }),
      );
      setPhotos((p) => [...p, ...compressed]);
    } catch {
      toast.error(t("imageError"));
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removePhoto = (url: string) => {
    setPhotos((p) => {
      const target = p.find((x) => x.url === url);
      if (target) URL.revokeObjectURL(target.url);
      return p.filter((x) => x.url !== url);
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || rating === 0) {
      toast.error(t("reviewNeedsNameRating"));
      return;
    }

    // Local demo (no backend): just acknowledge.
    if (!isSupabaseConfigured) {
      toast.success(t("reviewPending"));
      reset();
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      // Upload photos to media/reviews/* (anon-allowed via the 0002 policy).
      const urls: string[] = [];
      for (const p of photos) {
        const ext = p.file.name.split(".").pop() ?? "jpg";
        const path = `reviews/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("media")
          .upload(path, p.file, { contentType: p.file.type });
        if (error) {
          toast.error(t("imageError"));
          setSubmitting(false);
          return;
        }
        urls.push(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
      }

      // Insert as pending; RLS requires is_approved = false for anon.
      const { error } = await supabase.from("product_reviews").insert({
        product_id: productId,
        customer_name: name.trim(),
        rating,
        comment: comment.trim() || null,
        review_media_urls: urls,
        is_approved: false,
      });
      if (error) {
        toast.error(error.message);
        setSubmitting(false);
        return;
      }

      toast.success(t("reviewPending"));
      reset();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.form
            onSubmit={submit}
            className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">{t("reviewTitle", { name: productName })}</h3>
              <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400">
                <X size={22} />
              </button>
            </div>

            <label className="mb-1 block text-sm font-medium">{t("yourName")}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mb-4 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue"
              placeholder={t("namePlaceholderExample")}
            />

            <label className="mb-1 block text-sm font-medium">{t("yourRating")}</label>
            <div className="mb-4">
              <StarRatingInput value={rating} onChange={setRating} />
            </div>

            <label className="mb-1 block text-sm font-medium">{t("comment")}</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT))}
              rows={3}
              className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue"
              placeholder={t("commentPlaceholder")}
            />
            <p className="mb-4 mt-1 text-right text-xs text-gray-400">
              {comment.length}/{MAX_COMMENT}
            </p>

            <div className="mb-5">
              <div className="flex flex-wrap gap-2">
                {photos.map((p) => (
                  <div key={p.url} className="relative h-16 w-16 overflow-hidden rounded-lg">
                    {/* object URL preview — next/image not needed for transient blobs */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(p.url)}
                      aria-label="Remove photo"
                      className="absolute end-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={compressing}
                    className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400"
                  >
                    {compressing ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                capture="environment"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-interactive-blue py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {t("submitReview")}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
