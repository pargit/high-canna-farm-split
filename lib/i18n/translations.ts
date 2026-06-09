// Lightweight i18n for the storefront UI chrome. Catalog content (product names,
// descriptions) is data-driven and stays in its source language — this only
// covers the app's own strings. English / Hebrew / Thai are the minimum set.

export const LOCALES = ["en", "he", "th"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<
  Locale,
  { flag: string; label: string; dir: "ltr" | "rtl" }
> = {
  en: { flag: "🇬🇧", label: "EN", dir: "ltr" },
  he: { flag: "🇮🇱", label: "עברית", dir: "rtl" },
  th: { flag: "🇹🇭", label: "ไทย", dir: "ltr" },
};

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale].dir;
}

const en = {
  chat: "Chat",
  all: "All",
  fromPrice: "from {price}",
  from: "From",
  outOfStock: "Out of stock",
  unavailable: "Unavailable",
  addToCart: "Add to cart",
  chooseOption: "Choose an option",
  addFor: "Add for {price}",
  addedToCart: "{name} added to cart",
  optionsOne: "{count} option",
  optionsOther: "{count} options",
  customerReviews: "Customer Reviews",
  noReviews: "No reviews yet — be the first!",
  basedOnOne: "Based on {count} review",
  basedOnOther: "Based on {count} reviews",
  writeReview: "Write a Review",
  reviewTitle: "Review {name}",
  yourName: "Your name",
  yourRating: "Your rating",
  comment: "Comment",
  commentPlaceholder: "Share your experience…",
  namePlaceholderExample: "e.g. Alex",
  submitReview: "Submit Review",
  reviewPending: "Thank you! Your review is pending approval.",
  reviewNeedsNameRating: "Please add your name and a star rating.",
  imageError: "Could not process one of the images.",
  yourCart: "Your Cart",
  clearCart: "Clear cart",
  clearCartConfirm: "Clear all items from your cart?",
  cartEmpty: "Your cart is empty.",
  cartLabel: "cart",
  itemOne: "{count} item",
  itemOther: "{count} items",
  total: "Total",
  sendOrder: "Send Order via WhatsApp",
  checkoutName: "Your name *",
  checkoutLocation: "Delivery address / hotel & room *",
  checkoutNotes: "Special instructions (optional)",
  errName: "Please enter your name.",
  errLocation: "Please enter a delivery location.",
} as const;

export type StringKey = keyof typeof en;

const he: Record<StringKey, string> = {
  chat: "צ׳אט",
  all: "הכל",
  fromPrice: "החל מ-{price}",
  from: "החל מ-",
  outOfStock: "אזל מהמלאי",
  unavailable: "לא זמין",
  addToCart: "הוספה לעגלה",
  chooseOption: "בחרו אפשרות",
  addFor: "הוספה ב-{price}",
  addedToCart: "{name} נוסף לעגלה",
  optionsOne: "אפשרות {count}",
  optionsOther: "{count} אפשרויות",
  customerReviews: "ביקורות לקוחות",
  noReviews: "אין עדיין ביקורות — היו הראשונים!",
  basedOnOne: "מבוסס על ביקורת {count}",
  basedOnOther: "מבוסס על {count} ביקורות",
  writeReview: "כתבו ביקורת",
  reviewTitle: "ביקורת על {name}",
  yourName: "השם שלכם",
  yourRating: "הדירוג שלכם",
  comment: "תגובה",
  commentPlaceholder: "שתפו את החוויה שלכם…",
  namePlaceholderExample: "לדוגמה: אלכס",
  submitReview: "שליחת ביקורת",
  reviewPending: "תודה! הביקורת שלכם ממתינה לאישור.",
  reviewNeedsNameRating: "אנא הוסיפו שם ודירוג כוכבים.",
  imageError: "לא ניתן היה לעבד אחת מהתמונות.",
  yourCart: "העגלה שלכם",
  clearCart: "ניקוי עגלה",
  clearCartConfirm: "לרוקן את כל הפריטים מהעגלה?",
  cartEmpty: "העגלה שלכם ריקה.",
  cartLabel: "עגלה",
  itemOne: "פריט {count}",
  itemOther: "{count} פריטים",
  total: "סה״כ",
  sendOrder: "שליחת הזמנה ב-WhatsApp",
  checkoutName: "השם שלכם *",
  checkoutLocation: "כתובת למשלוח / מלון וחדר *",
  checkoutNotes: "הערות מיוחדות (לא חובה)",
  errName: "אנא הזינו את שמכם.",
  errLocation: "אנא הזינו כתובת למשלוח.",
};

const th: Record<StringKey, string> = {
  chat: "แชท",
  all: "ทั้งหมด",
  fromPrice: "เริ่มต้น {price}",
  from: "เริ่มต้น",
  outOfStock: "สินค้าหมด",
  unavailable: "ไม่พร้อมจำหน่าย",
  addToCart: "เพิ่มลงตะกร้า",
  chooseOption: "เลือกตัวเลือก",
  addFor: "เพิ่ม {price}",
  addedToCart: "เพิ่ม {name} ลงตะกร้าแล้ว",
  optionsOne: "{count} ตัวเลือก",
  optionsOther: "{count} ตัวเลือก",
  customerReviews: "รีวิวจากลูกค้า",
  noReviews: "ยังไม่มีรีวิว — มาเป็นคนแรกกัน!",
  basedOnOne: "จาก {count} รีวิว",
  basedOnOther: "จาก {count} รีวิว",
  writeReview: "เขียนรีวิว",
  reviewTitle: "รีวิว {name}",
  yourName: "ชื่อของคุณ",
  yourRating: "คะแนนของคุณ",
  comment: "ความคิดเห็น",
  commentPlaceholder: "แบ่งปันประสบการณ์ของคุณ…",
  namePlaceholderExample: "เช่น อเล็กซ์",
  submitReview: "ส่งรีวิว",
  reviewPending: "ขอบคุณ! รีวิวของคุณกำลังรอการอนุมัติ",
  reviewNeedsNameRating: "กรุณาใส่ชื่อและให้คะแนนดาว",
  imageError: "ไม่สามารถประมวลผลรูปภาพได้",
  yourCart: "ตะกร้าของคุณ",
  clearCart: "ล้างตะกร้า",
  clearCartConfirm: "ล้างสินค้าทั้งหมดออกจากตะกร้า?",
  cartEmpty: "ตะกร้าของคุณว่างเปล่า",
  cartLabel: "ตะกร้า",
  itemOne: "{count} ชิ้น",
  itemOther: "{count} ชิ้น",
  total: "รวม",
  sendOrder: "ส่งคำสั่งซื้อผ่าน WhatsApp",
  checkoutName: "ชื่อของคุณ *",
  checkoutLocation: "ที่อยู่จัดส่ง / โรงแรมและห้อง *",
  checkoutNotes: "คำแนะนำพิเศษ (ไม่บังคับ)",
  errName: "กรุณากรอกชื่อของคุณ",
  errLocation: "กรุณากรอกที่อยู่จัดส่ง",
};

const STRINGS: Record<Locale, Record<StringKey, string>> = { en, he, th };

/** Built-in defaults, exposed for the admin UI-labels editor. */
export const DEFAULT_STRINGS = STRINGS;
export const STRING_KEYS = Object.keys(en) as StringKey[];

// Admin-editable overrides loaded from the DB (partial — only customized keys).
export type UiOverrides = Partial<Record<Locale, Record<string, string>>>;

export type TFunction = (
  key: StringKey,
  vars?: Record<string, string | number>,
) => string;

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    k in vars ? String(vars[k]) : `{${k}}`,
  );
}

/**
 * Build a translator bound to a locale. Resolution order per key:
 * DB override → built-in locale string → built-in English. Empty overrides are
 * ignored so a blank admin field falls back to the default.
 */
export function createTranslator(locale: Locale, overrides?: UiOverrides): TFunction {
  return (key, vars) => {
    const override = overrides?.[locale]?.[key];
    const template = (override && override.trim()) || STRINGS[locale][key] || STRINGS[DEFAULT_LOCALE][key];
    return interpolate(template, vars);
  };
}
