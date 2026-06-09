import type { Business } from "./types";
import type { CartLine } from "./store/cart";
import { formatAmount } from "./format";

export interface CheckoutDetails {
  name: string;
  location: string;
  notes: string;
}

/** Timestamp in the PRD's DD/MM/YYYY HH:MM format. */
function formatTimestamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/**
 * Build the exact WhatsApp order payload from PRD §4 / addons §5. The structure
 * (separators, emoji, per-item loop, total line) is a hard spec — keep it literal.
 */
export function buildOrderMessage(
  lines: CartLine[],
  details: CheckoutDetails,
  business: Business,
  now: Date,
): string {
  const sym = business.currency_symbol;

  const items = lines
    .map((l) => {
      const subtotal = l.unitPrice * l.quantity;
      return [
        `• ${l.productName} (${l.variationLabel})`,
        `  Qty: ${l.quantity} x ${formatAmount(l.unitPrice)} ${sym}`,
        `  Subtotal: ${formatAmount(subtotal)} ${sym}`,
      ].join("\n");
    })
    .join("\n\n");

  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const notes = details.notes.trim() ? details.notes.trim() : "None";

  return `====================================
🛍️ NEW ORDER FROM CATALOG APP
====================================

👤 CUSTOMER DETAILS:
------------------------------------
Name: ${details.name}
Delivery Location: ${details.location}
Timestamp: ${formatTimestamp(now)}

🛒 ORDER SUMMARY:
------------------------------------
${items}

------------------------------------
💰 TOTAL AMOUNT DUE: ${formatAmount(total)} ${sym}
------------------------------------

📝 CUSTOMER NOTES:
"${notes}"

====================================
👉 Please confirm availability and send payment instructions.
====================================`;
}

/** wa.me deep link with the URL-encoded order message. */
export function buildWhatsAppLink(message: string, business: Business): string {
  return `https://wa.me/${business.whatsapp_number}?text=${encodeURIComponent(message)}`;
}
