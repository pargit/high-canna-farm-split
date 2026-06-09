"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Category, Product, UnitType } from "@/lib/types";
import {
  createProduct,
  updateProduct,
  type ProductInput,
  type VariationInput,
} from "@/lib/admin/actions";
import { MediaUploader } from "./MediaUploader";
import { UNIT_TYPES } from "./ProductManager";

interface VarRow {
  name: string;
  value: string;
  price: string;
}

const label = "mb-1 block text-sm font-medium";
const input =
  "w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue";

export function ProductEditor({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionHe, setDescriptionHe] = useState(product?.description_he ?? "");
  const [descriptionTh, setDescriptionTh] = useState(product?.description_th ?? "");
  const [unitType, setUnitType] = useState<UnitType>(product?.unit_type ?? "weight_g");
  const [media, setMedia] = useState<string[]>(product?.media_urls ?? []);
  const [isHidden, setIsHidden] = useState(product?.is_hidden ?? false);
  const [isOos, setIsOos] = useState(product?.is_out_of_stock ?? false);
  const [variations, setVariations] = useState<VarRow[]>(
    product && product.variations.length
      ? product.variations.map((v) => ({
          name: v.name ?? "",
          value: String(v.value),
          price: String(v.price),
        }))
      : [{ name: "", value: "", price: "" }],
  );
  const [saving, setSaving] = useState(false);

  const setVar = (i: number, key: keyof VarRow, val: string) =>
    setVariations((rows) => rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  const addVar = () => setVariations((r) => [...r, { name: "", value: "", price: "" }]);
  const removeVar = (i: number) => setVariations((r) => r.filter((_, idx) => idx !== i));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required.");
    if (!categoryId) return toast.error("Pick a category.");

    const parsed: VariationInput[] = variations
      .filter((v) => v.price.trim() !== "" && v.value.trim() !== "")
      .map((v) => ({ name: v.name.trim() || null, value: Number(v.value), price: Number(v.price) }));
    if (parsed.length === 0) return toast.error("Add at least one option with a value and price.");
    if (parsed.some((v) => Number.isNaN(v.value) || Number.isNaN(v.price)))
      return toast.error("Option value and price must be numbers.");

    const payload: ProductInput = {
      category_id: categoryId,
      name: name.trim(),
      description: description.trim(),
      description_he: descriptionHe.trim(),
      description_th: descriptionTh.trim(),
      unit_type: unitType,
      media_urls: media,
      is_hidden: isHidden,
      is_out_of_stock: isOos,
    };

    setSaving(true);
    const res = product
      ? await updateProduct(product.id, payload, parsed)
      : await createProduct(payload, parsed);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success(product ? "Product updated." : "Product created.");
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={save}
        className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-4">
          <h2 className="text-lg font-bold">{product ? "Edit product" : "New product"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400">
            <X size={22} />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <div>
            <label className={label}>Name</label>
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Category</label>
              <select
                className={input}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji ? `${c.emoji} ` : ""}
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Sold by</label>
              <select
                className={input}
                value={unitType}
                onChange={(e) => setUnitType(e.target.value as UnitType)}
              >
                {UNIT_TYPES.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={label}>Description</label>
            <textarea
              className={`${input} resize-none`}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="English (main)"
            />
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <textarea
                className={`${input} resize-none`}
                dir="rtl"
                rows={2}
                value={descriptionHe}
                onChange={(e) => setDescriptionHe(e.target.value)}
                placeholder="עברית (optional)"
              />
              <textarea
                className={`${input} resize-none`}
                rows={2}
                value={descriptionTh}
                onChange={(e) => setDescriptionTh(e.target.value)}
                placeholder="ไทย (optional)"
              />
            </div>
          </div>

          <div>
            <label className={label}>Media (images / MP4)</label>
            <MediaUploader value={media} onChange={setMedia} max={5} />
          </div>

          <div>
            <label className={label}>Options &amp; pricing</label>
            <div className="flex flex-col gap-2">
              {variations.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    className={`${input} flex-1`}
                    placeholder="Label (optional)"
                    value={v.name}
                    onChange={(e) => setVar(i, "name", e.target.value)}
                  />
                  <input
                    className="w-20 rounded-xl border border-gray-200 px-2 py-2 text-sm outline-none focus:border-interactive-blue"
                    placeholder="Amt"
                    inputMode="decimal"
                    value={v.value}
                    onChange={(e) => setVar(i, "value", e.target.value)}
                  />
                  <input
                    className="w-24 rounded-xl border border-gray-200 px-2 py-2 text-sm outline-none focus:border-interactive-blue"
                    placeholder="Price"
                    inputMode="decimal"
                    value={v.price}
                    onChange={(e) => setVar(i, "price", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeVar(i)}
                    aria-label="Remove option"
                    className="text-gray-300 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addVar}
              className="mt-2 flex items-center gap-1.5 text-sm font-medium text-interactive-blue"
            >
              <Plus size={16} />
              Add option
            </button>
          </div>

          <div className="flex gap-5">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={isOos} onChange={(e) => setIsOos(e.target.checked)} />
              Out of stock
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={isHidden} onChange={(e) => setIsHidden(e.target.checked)} />
              Hidden from menu
            </label>
          </div>
        </div>

        <div className="border-t border-gray-100 p-4">
          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-interactive-blue py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {product ? "Save changes" : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
}
