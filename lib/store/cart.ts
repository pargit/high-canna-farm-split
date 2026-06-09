"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useSyncExternalStore } from "react";
import type { Product, ProductVariation } from "../types";

// A cart line is uniquely identified by its product variation. Display fields
// are denormalized onto the line so the cart/checkout render without re-fetching.
export interface CartLine {
  variationId: string;
  productId: string;
  productName: string;
  variationLabel: string; // e.g. "20g Set" or "5g"
  unitPrice: number;
  quantity: number;
  imageUrl: string | null;
}

interface CartState {
  lines: CartLine[];
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (variationId: string, quantity: number) => void;
  increment: (variationId: string) => void;
  decrement: (variationId: string) => void;
  remove: (variationId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.variationId === line.variationId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.variationId === line.variationId
                  ? { ...l, quantity: l.quantity + quantity }
                  : l,
              ),
            };
          }
          return { lines: [...state.lines, { ...line, quantity }] };
        }),
      setQuantity: (variationId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.variationId !== variationId)
              : state.lines.map((l) =>
                  l.variationId === variationId ? { ...l, quantity } : l,
                ),
        })),
      increment: (variationId) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.variationId === variationId ? { ...l, quantity: l.quantity + 1 } : l,
          ),
        })),
      decrement: (variationId) =>
        set((state) => ({
          lines: state.lines
            .map((l) =>
              l.variationId === variationId ? { ...l, quantity: l.quantity - 1 } : l,
            )
            .filter((l) => l.quantity > 0),
        })),
      remove: (variationId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.variationId !== variationId),
        })),
      clear: () => set({ lines: [] }),
    }),
    // skipHydration: read localStorage only after mount (see useCartHydrated),
    // so the server and first client render agree and hydration never breaks.
    { name: "high-canna-cart", skipHydration: true }, // localStorage key (PRD §2)
  ),
);

// Derived selectors — pass to useCartStore(selector) to avoid extra re-renders.
export const selectItemCount = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectSubtotal = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

/** Build a cart line from a product + chosen variation. */
export function lineFromVariation(
  product: Product,
  variation: ProductVariation,
  variationLabel: string,
): Omit<CartLine, "quantity"> {
  return {
    variationId: variation.id,
    productId: product.id,
    productName: product.name,
    variationLabel,
    unitPrice: variation.price,
    imageUrl: product.media_urls[0] ?? null,
  };
}

/**
 * Guards against hydration mismatches: the persisted cart only exists in the
 * browser, so components reading cart totals should gate on this until the
 * store has rehydrated from localStorage. useSyncExternalStore subscribes to
 * the persist layer and reports `false` on the server snapshot.
 */
export function useCartHydrated(): boolean {
  // Trigger rehydration once on the client (store uses skipHydration).
  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);
  return useSyncExternalStore(
    (cb) => useCartStore.persist.onFinishHydration(cb),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}
