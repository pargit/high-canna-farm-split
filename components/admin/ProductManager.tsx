"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category, Product, UnitType } from "@/lib/types";
import { isVideo } from "@/lib/format";
import { deleteProduct, setProductFlag } from "@/lib/admin/actions";
import { ProductEditor } from "./ProductEditor";

export function ProductManager({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  const toggle = async (p: Product, field: "is_hidden" | "is_out_of_stock") => {
    setBusyId(p.id);
    const res = await setProductFlag(p.id, field, !p[field]);
    setBusyId(null);
    if (res.error) toast.error(res.error);
    else router.refresh();
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setBusyId(p.id);
    const res = await deleteProduct(p.id);
    setBusyId(null);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Product deleted.");
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setEditing("new")}
        className="flex w-fit items-center gap-2 rounded-xl bg-interactive-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
      >
        <Plus size={16} />
        Add product
      </button>

      <ul className="flex flex-col gap-2">
        {products.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-100"
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {p.media_urls[0] &&
                (isVideo(p.media_urls[0]) ? (
                  <video className="h-full w-full object-cover" src={p.media_urls[0]} muted playsInline />
                ) : (
                  <Image src={p.media_urls[0]} alt="" fill sizes="56px" className="object-cover" />
                ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-sm font-semibold">
                {p.name}
                {p.is_hidden && (
                  <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                    Hidden
                  </span>
                )}
                {p.is_out_of_stock && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                    Out of stock
                  </span>
                )}
              </p>
              <p className="truncate text-xs text-gray-500">
                {catName(p.category_id)} · {p.variations.length} option
                {p.variations.length !== 1 ? "s" : ""}
              </p>
            </div>

            {busyId === p.id ? (
              <Loader2 size={16} className="animate-spin text-gray-400" />
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggle(p, "is_out_of_stock")}
                  title={p.is_out_of_stock ? "Mark in stock" : "Mark out of stock"}
                  className={`rounded-lg px-2 py-1 text-xs font-medium ${
                    p.is_out_of_stock ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  Stock
                </button>
                <button
                  type="button"
                  onClick={() => toggle(p, "is_hidden")}
                  title={p.is_hidden ? "Show on storefront" : "Hide from storefront"}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
                >
                  {p.is_hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  aria-label="Edit"
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(p)}
                  aria-label="Delete"
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </li>
        ))}
        {products.length === 0 && (
          <li className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500 ring-1 ring-gray-100">
            No products yet.
          </li>
        )}
      </ul>

      {editing && (
        <ProductEditor
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

export const UNIT_TYPES: { value: UnitType; label: string }[] = [
  { value: "weight_g", label: "Weight (g)" },
  { value: "volume_ml", label: "Volume (ml)" },
  { value: "quantity_pcs", label: "Quantity (pcs)" },
];
