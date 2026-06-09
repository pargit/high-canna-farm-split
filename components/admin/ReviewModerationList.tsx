"use client";

import { useState } from "react";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { Check, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { PendingReview } from "@/lib/admin/data";
import { approveReview, deleteReview } from "@/lib/admin/actions";
import { StarRating } from "@/components/StarRating";

export function ReviewModerationList({ reviews }: { reviews: PendingReview[] }) {
  const [busyId, setBusyId] = useState<string | null>(null);

  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500 ring-1 ring-gray-100">
        No reviews waiting for approval. 🎉
      </p>
    );
  }

  const act = async (id: string, fn: (id: string) => Promise<{ error?: string }>, ok: string) => {
    setBusyId(id);
    const res = await fn(id);
    setBusyId(null);
    if (res.error) toast.error(res.error);
    else toast.success(ok);
  };

  return (
    <ul className="flex flex-col gap-3">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                {r.customer_name}{" "}
                <span className="font-normal text-gray-400">on {r.product_name}</span>
              </p>
              <div className="my-1">
                <StarRating value={r.rating} size={14} />
              </div>
            </div>
            <span className="shrink-0 text-xs text-gray-400">
              {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
            </span>
          </div>

          {r.comment && <p className="mt-1 text-sm text-gray-700">{r.comment}</p>}

          {r.review_media_urls.length > 0 && (
            <div className="mt-2 flex gap-2">
              {r.review_media_urls.map((url) => (
                <div key={url} className="relative h-16 w-16 overflow-hidden rounded-lg">
                  <Image src={url} alt="" fill sizes="64px" className="object-cover" />
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busyId === r.id}
              onClick={() => act(r.id, approveReview, "Review approved.")}
              className="flex items-center gap-1.5 rounded-lg bg-whatsapp-green px-3 py-1.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {busyId === r.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Approve
            </button>
            <button
              type="button"
              disabled={busyId === r.id}
              onClick={() => act(r.id, deleteReview, "Review deleted.")}
              className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
