"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import type { Business, Theme } from "@/lib/types";
import { formatPrice, isVideo } from "@/lib/format";
import {
  selectItemCount,
  selectSubtotal,
  useCartHydrated,
  useCartStore,
} from "@/lib/store/cart";
import { buildOrderMessage, buildWhatsAppLink, type CheckoutDetails } from "@/lib/whatsapp";
import { useI18n } from "@/lib/i18n/context";
import { cartoonFontVars, luxuryFontVars } from "@/lib/fonts";

// Per-theme class fragments for the floating bar, the drawer sheet, and the
// send-order CTA. Classic keeps the original Tailwind look.
function cartSkin(theme: Theme) {
  if (theme === "cartoon") {
    return {
      bar: `ctn-bar ${cartoonFontVars}`,
      sheet: `ctn-overlay ctn-sheet ${cartoonFontVars}`,
      send: "ctn-cta flex w-full items-center justify-center gap-2 py-3.5 text-white",
    };
  }
  if (theme === "luxury") {
    return {
      bar: `lux-bar ${luxuryFontVars}`,
      sheet: `lux-overlay lux-sheet ${luxuryFontVars}`,
      send: "lux-cta flex w-full items-center justify-center gap-2 py-3.5",
    };
  }
  return {
    bar: "bg-cart-orange shadow-[0_-4px_20px_rgba(0,0,0,0.15)]",
    sheet: "bg-white",
    send: "flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp-green py-3.5 font-semibold text-white transition hover:brightness-110 active:scale-[0.99]",
  };
}

// Floating cart bar (PRD-addons §4.1) + slide-up cart drawer with the embedded
// checkout form and WhatsApp hand-off (PRD Feature 4).
export function Cart({ business, theme = "classic" }: { business: Business; theme?: Theme }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const hydrated = useCartHydrated();
  const count = useCartStore(selectItemCount);
  const subtotal = useCartStore(selectSubtotal);
  const skin = cartSkin(theme);

  // Avoid SSR/client mismatch: the persisted cart only exists after hydration.
  const showBar = hydrated && count > 0;

  return (
    <>
      <AnimatePresence>
        {showBar && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            className={`fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-md items-center justify-between px-5 py-4 text-white ${skin.bar}`}
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
          >
            <span className="flex items-center gap-2 font-semibold">
              <ShoppingCart size={20} />
              {t("cartLabel")} ·{" "}
              {count === 1 ? t("itemOne", { count }) : t("itemOther", { count })}
            </span>
            <span className="font-bold">{formatPrice(subtotal, business.currency_symbol)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <CartDrawer open={open} onClose={() => setOpen(false)} business={business} skin={skin} />
    </>
  );
}

function CartDrawer({
  open,
  onClose,
  business,
  skin,
}: {
  open: boolean;
  onClose: () => void;
  business: Business;
  skin: ReturnType<typeof cartSkin>;
}) {
  const { t } = useI18n();
  const lines = useCartStore((s) => s.lines);
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore(selectSubtotal);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutDetails>({ defaultValues: { name: "", location: "", notes: "" } });

  const onSubmit = (details: CheckoutDetails) => {
    const message = buildOrderMessage(lines, details, business, new Date());
    const link = buildWhatsAppLink(message, business);
    // Order is handed off — empty the cart and close the drawer so returning to
    // the tab shows a clean state.
    clear();
    onClose();
    // Hand off to WhatsApp Business (PRD Feature 4).
    window.location.assign(link);
  };

  const sym = business.currency_symbol;

  // Confirm before emptying the cart — a tap on the toast action clears it.
  const confirmClear = () => {
    toast(t("clearCartConfirm"), {
      action: { label: t("clearCart"), onClick: () => clear() },
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className={`relative z-10 flex max-h-[92vh] w-full max-w-md flex-col rounded-t-3xl ${skin.sheet}`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h2 className="text-lg font-bold">{t("yourCart")}</h2>
              <div className="flex items-center gap-3">
                {lines.length > 0 && (
                  <button
                    type="button"
                    onClick={confirmClear}
                    className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                    {t("clearCart")}
                  </button>
                )}
                <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400">
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {lines.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-500">{t("cartEmpty")}</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {lines.map((l) => (
                    <li key={l.variationId} className="flex gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {l.imageUrl &&
                          (isVideo(l.imageUrl) ? (
                            <video className="h-full w-full object-cover" src={l.imageUrl} muted playsInline />
                          ) : (
                            <Image src={l.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                          ))}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between">
                          <p className="text-sm font-semibold">{l.productName}</p>
                          <button
                            type="button"
                            onClick={() => remove(l.variationId)}
                            aria-label="Remove item"
                            className="text-gray-300 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500">{l.variationLabel}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => decrement(l.variationId)}
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-5 text-center text-sm font-medium">{l.quantity}</span>
                            <button
                              type="button"
                              onClick={() => increment(l.variationId)}
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">
                            {formatPrice(l.unitPrice * l.quantity, sym)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {lines.length > 0 && (
                <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-3">
                  <div>
                    <input
                      {...register("name", { required: true })}
                      placeholder={t("checkoutName")}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
                        errors.name ? "border-red-400" : "border-gray-200 focus:border-interactive-blue"
                      }`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-500">{t("errName")}</p>}
                  </div>
                  <div>
                    <input
                      {...register("location", { required: true })}
                      placeholder={t("checkoutLocation")}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
                        errors.location ? "border-red-400" : "border-gray-200 focus:border-interactive-blue"
                      }`}
                    />
                    {errors.location && (
                      <p className="mt-1 text-xs text-red-500">{t("errLocation")}</p>
                    )}
                  </div>
                  <textarea
                    {...register("notes")}
                    rows={2}
                    placeholder={t("checkoutNotes")}
                    className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-interactive-blue"
                  />
                </form>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-gray-100 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-gray-500">{t("total")}</span>
                  <span className="text-lg font-bold">{formatPrice(subtotal, sym)}</span>
                </div>
                <button
                  type="submit"
                  form="checkout-form"
                  className={skin.send}
                >
                  <ShoppingCart size={18} />
                  {t("sendOrder")}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
