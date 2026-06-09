-- High Canna Farm — initial schema (PRD §3) + UI-label table + RLS + storage.
-- Run this in the Supabase SQL editor (or `supabase db push`). Idempotent-ish:
-- safe to run once on a fresh project.

-- ─────────────────────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  cover_media_urls text[] not null default '{}',
  menu_language varchar(50) default 'English',
  show_translate_button boolean default true,
  currency varchar(10) default 'THB',
  currency_symbol varchar(8) default '฿',
  working_hours varchar(100) default '08:00 - 00:00',
  location_text text,
  phone_number varchar(50),
  whatsapp_number varchar(50),          -- digits only, international, for wa.me
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  name varchar(100) not null,
  emoji varchar(16),
  sort_order int not null default 0,
  created_at timestamptz default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete cascade,
  name varchar(255) not null,
  description text,
  unit_type varchar(20) not null check (unit_type in ('weight_g','volume_ml','quantity_pcs')),
  media_urls text[] not null default '{}',
  is_hidden boolean default false,
  is_out_of_stock boolean default false,
  sort_order int not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists product_variations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  name varchar(100),
  value numeric(10,2) not null,
  price numeric(10,2) not null,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

create table if not exists product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  customer_name varchar(100) not null,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  review_media_urls text[] default '{}',
  is_approved boolean default false,      -- admin moderation gate
  created_at timestamptz default now()
);

-- Editable UI-chrome labels. The app uses its built-in dictionary as the base
-- and overlays any rows present here, so this table only needs rows for labels
-- that have been customized. `key` matches StringKey in lib/i18n/translations.ts.
create table if not exists ui_strings (
  key text primary key,
  en text,
  he text,
  th text,
  updated_at timestamptz default now()
);

create index if not exists idx_categories_business on categories(business_id);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_variations_product on product_variations(product_id);
create index if not exists idx_reviews_product on product_reviews(product_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- updated_at trigger
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_businesses_updated on businesses;
create trigger trg_businesses_updated before update on businesses
  for each row execute function set_updated_at();

drop trigger if exists trg_products_updated on products;
create trigger trg_products_updated before update on products
  for each row execute function set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
--   anon (customers): read public data, submit pending reviews.
--   authenticated (admin): full access.
-- ─────────────────────────────────────────────────────────────────────────────
alter table businesses        enable row level security;
alter table categories        enable row level security;
alter table products          enable row level security;
alter table product_variations enable row level security;
alter table product_reviews   enable row level security;
alter table ui_strings        enable row level security;

-- Businesses: public read; admin write.
create policy "businesses public read" on businesses for select using (true);
create policy "businesses admin write" on businesses for all to authenticated using (true) with check (true);

-- Categories: public read; admin write.
create policy "categories public read" on categories for select using (true);
create policy "categories admin write" on categories for all to authenticated using (true) with check (true);

-- Products: public reads only non-hidden; admin reads/writes all.
create policy "products public read visible" on products for select using (is_hidden = false);
create policy "products admin all" on products for all to authenticated using (true) with check (true);

-- Variations: public read only for variations of visible products; admin all.
create policy "variations public read visible" on product_variations for select
  using (exists (select 1 from products p where p.id = product_id and p.is_hidden = false));
create policy "variations admin all" on product_variations for all to authenticated using (true) with check (true);

-- Reviews: public reads approved only; public may submit pending (is_approved=false); admin all.
create policy "reviews public read approved" on product_reviews for select using (is_approved = true);
create policy "reviews public submit pending" on product_reviews for insert to anon with check (is_approved = false);
create policy "reviews admin all" on product_reviews for all to authenticated using (true) with check (true);

-- UI strings: public read; admin write.
create policy "ui_strings public read" on ui_strings for select using (true);
create policy "ui_strings admin write" on ui_strings for all to authenticated using (true) with check (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- Storage: a public bucket for product / cover / review media.
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin write" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media');
