import type { Business, Category, Product } from "./types";

// In-memory seed data for local development before Supabase is provisioned.
// Images come from picsum.photos (stable per seed); the video is a small public
// sample to exercise the carousel's <video> path. Replace wholesale once the
// real catalog lives in Supabase — see lib/data.ts.

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;
const SAMPLE_VIDEO =
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";

export const business: Business = {
  id: "biz-1",
  name: "High Canna Farm",
  theme: "classic",
  theme_local_thai: "classic",
  cover_media_urls: [img("cover-farm"), img("cover-buds"), img("cover-shop")],
  menu_language: "English",
  show_translate_button: true,
  currency: "THB",
  currency_symbol: "฿",
  working_hours: "08:00 - 00:00",
  location_text: "Patong Beach, Phuket — delivery within 10km",
  phone_number: "0926969979",
  whatsapp_number: "66926969979",
};

export const categories: Category[] = [
  { id: "cat-promo", name: "Promotion Set", emoji: "🎁", sort_order: 0 },
  { id: "cat-premium", name: "Premium Flowers", emoji: "🍁", sort_order: 1 },
  { id: "cat-hybrid", name: "Hybrid", emoji: "🌀", sort_order: 2 },
  { id: "cat-edibles", name: "Edibles", emoji: "🍪", sort_order: 3 },
];

export const products: Product[] = [
  {
    id: "prod-bundle",
    category_id: "cat-promo",
    name: "Welcome Bundle",
    description:
      "A curated starter set of three top-shelf strains. Perfect for first-time visitors who want to sample the farm.",
    unit_type: "weight_g",
    media_urls: [img("bundle-1"), SAMPLE_VIDEO, img("bundle-2")],
    is_hidden: false,
    is_out_of_stock: false,
    variations: [
      { id: "var-bundle-20", product_id: "prod-bundle", name: "20g Set", value: 20, price: 4000, site_target: "tourist" },
      { id: "var-bundle-30", product_id: "prod-bundle", name: "30g Set", value: 30, price: 5500, site_target: "tourist" },
      { id: "var-bundle-20-th", product_id: "prod-bundle", name: "20g Set", value: 20, price: 3000, site_target: "local_thai" },
      { id: "var-bundle-30-th", product_id: "prod-bundle", name: "30g Set", value: 30, price: 4200, site_target: "local_thai" },
    ],
    reviews: [
      {
        id: "rev-1",
        product_id: "prod-bundle",
        customer_name: "Liam",
        rating: 5,
        comment: "Incredible value and the delivery was fast. Will order again!",
        review_media_urls: [img("rev-bundle-1")],
        is_approved: true,
        created_at: "2026-05-20T10:00:00Z",
      },
      {
        id: "rev-2",
        product_id: "prod-bundle",
        customer_name: "Noah",
        rating: 4,
        comment: "Great selection, the 30g set is the way to go.",
        review_media_urls: [],
        is_approved: true,
        created_at: "2026-05-28T14:30:00Z",
      },
    ],
  },
  {
    id: "prod-northern",
    category_id: "cat-premium",
    name: "Northern Lights",
    description:
      "A classic indica with a sweet, earthy aroma and deeply relaxing effects. Hand-trimmed, slow-cured.",
    unit_type: "weight_g",
    media_urls: [img("northern-1"), img("northern-2")],
    is_hidden: false,
    is_out_of_stock: false,
    variations: [
      { id: "var-nl-1", product_id: "prod-northern", name: null, value: 1, price: 350, site_target: "tourist" },
      { id: "var-nl-5", product_id: "prod-northern", name: null, value: 5, price: 1600, site_target: "tourist" },
      { id: "var-nl-10", product_id: "prod-northern", name: null, value: 10, price: 3000, site_target: "tourist" },
      { id: "var-nl-1-th", product_id: "prod-northern", name: null, value: 1, price: 250, site_target: "local_thai" },
      { id: "var-nl-5-th", product_id: "prod-northern", name: null, value: 5, price: 1100, site_target: "local_thai" },
      { id: "var-nl-10-th", product_id: "prod-northern", name: null, value: 10, price: 2000, site_target: "local_thai" },
    ],
    reviews: [
      {
        id: "rev-3",
        product_id: "prod-northern",
        customer_name: "Mia",
        rating: 5,
        comment: "Smoothest indica I've had on the island.",
        review_media_urls: [img("rev-nl-1"), img("rev-nl-2")],
        is_approved: true,
        created_at: "2026-05-30T09:15:00Z",
      },
    ],
  },
  {
    id: "prod-haze",
    category_id: "cat-premium",
    name: "Lemon Haze",
    description:
      "Bright, citrus-forward sativa. Uplifting and energetic — a daytime favorite.",
    unit_type: "weight_g",
    media_urls: [img("haze-1")],
    is_hidden: false,
    is_out_of_stock: true, // demonstrates the out-of-stock overlay + disabled CTA
    variations: [
      { id: "var-haze-1", product_id: "prod-haze", name: null, value: 1, price: 400, site_target: "tourist" },
      { id: "var-haze-5", product_id: "prod-haze", name: null, value: 5, price: 1800, site_target: "tourist" },
      { id: "var-haze-1-th", product_id: "prod-haze", name: null, value: 1, price: 300, site_target: "local_thai" },
      { id: "var-haze-5-th", product_id: "prod-haze", name: null, value: 5, price: 1300, site_target: "local_thai" },
    ],
    reviews: [],
  },
  {
    id: "prod-gelato",
    category_id: "cat-hybrid",
    name: "Gelato #33",
    description:
      "Balanced hybrid with dessert-like sweetness. Euphoric and calming in equal measure.",
    unit_type: "weight_g",
    media_urls: [img("gelato-1"), img("gelato-2"), img("gelato-3")],
    is_hidden: false,
    is_out_of_stock: false,
    variations: [
      { id: "var-gel-1", product_id: "prod-gelato", name: null, value: 1, price: 450, site_target: "tourist" },
      { id: "var-gel-5", product_id: "prod-gelato", name: null, value: 5, price: 2100, site_target: "tourist" },
      { id: "var-gel-1-th", product_id: "prod-gelato", name: null, value: 1, price: 320, site_target: "local_thai" },
      { id: "var-gel-5-th", product_id: "prod-gelato", name: null, value: 5, price: 1500, site_target: "local_thai" },
    ],
    reviews: [
      {
        id: "rev-4",
        product_id: "prod-gelato",
        customer_name: "Ava",
        rating: 4,
        comment: "Lovely flavor, very balanced.",
        review_media_urls: [],
        is_approved: true,
        created_at: "2026-06-01T18:00:00Z",
      },
    ],
  },
  {
    id: "prod-gummies",
    category_id: "cat-edibles",
    name: "Mango THC Gummies",
    description: "10mg per piece. Vegan, made with real mango. Slow onset, long-lasting.",
    unit_type: "quantity_pcs",
    media_urls: [img("gummies-1"), img("gummies-2")],
    is_hidden: false,
    is_out_of_stock: false,
    variations: [
      { id: "var-gum-10", product_id: "prod-gummies", name: "Pack of 10", value: 10, price: 600, site_target: "tourist" },
      { id: "var-gum-20", product_id: "prod-gummies", name: "Pack of 20", value: 20, price: 1100, site_target: "tourist" },
      { id: "var-gum-10-th", product_id: "prod-gummies", name: "Pack of 10", value: 10, price: 450, site_target: "local_thai" },
      { id: "var-gum-20-th", product_id: "prod-gummies", name: "Pack of 20", value: 20, price: 800, site_target: "local_thai" },
    ],
    reviews: [],
  },
  {
    id: "prod-secret",
    category_id: "cat-hybrid",
    name: "Staff-Only Test Batch",
    description: "Hidden product — should never appear on the customer menu.",
    unit_type: "weight_g",
    media_urls: [img("secret-1")],
    is_hidden: true, // demonstrates server-side hidden filtering
    is_out_of_stock: false,
    variations: [
      { id: "var-secret-1", product_id: "prod-secret", name: null, value: 1, price: 999, site_target: "tourist" },
      { id: "var-secret-1-th", product_id: "prod-secret", name: null, value: 1, price: 700, site_target: "local_thai" },
    ],
    reviews: [],
  },
];
