-- Seed the current demo catalog into Supabase. Run AFTER 0001_init.sql.
-- Mirrors lib/seed-data.ts. Uses fixed UUIDs so it's safe to re-run (on conflict
-- do nothing). Images point at picsum for now — replace via the admin uploader.

insert into businesses (id, name, cover_media_urls, currency, currency_symbol, working_hours, location_text, phone_number, whatsapp_number)
values (
  '00000000-0000-0000-0000-000000000001',
  'High Canna Farm',
  array[
    'https://picsum.photos/seed/cover-farm/800/800',
    'https://picsum.photos/seed/cover-buds/800/800',
    'https://picsum.photos/seed/cover-shop/800/800'
  ],
  'THB', '฿', '08:00 - 00:00',
  'Patong Beach, Phuket — delivery within 10km',
  '0926969979', '66926969979'
) on conflict (id) do nothing;

insert into categories (id, business_id, name, emoji, sort_order) values
  ('00000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000001','Promotion Set','🎁',0),
  ('00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000001','Premium Flowers','🍁',1),
  ('00000000-0000-0000-0000-000000000013','00000000-0000-0000-0000-000000000001','Hybrid','🌀',2),
  ('00000000-0000-0000-0000-000000000014','00000000-0000-0000-0000-000000000001','Edibles','🍪',3)
on conflict (id) do nothing;

insert into products (id, category_id, name, description, unit_type, media_urls, is_hidden, is_out_of_stock, sort_order) values
  ('00000000-0000-0000-0000-000000000021','00000000-0000-0000-0000-000000000011','Welcome Bundle','A curated starter set of three top-shelf strains. Perfect for first-time visitors who want to sample the farm.','weight_g',
    array['https://picsum.photos/seed/bundle-1/800/800','https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4','https://picsum.photos/seed/bundle-2/800/800'], false, false, 0),
  ('00000000-0000-0000-0000-000000000022','00000000-0000-0000-0000-000000000012','Northern Lights','A classic indica with a sweet, earthy aroma and deeply relaxing effects. Hand-trimmed, slow-cured.','weight_g',
    array['https://picsum.photos/seed/northern-1/800/800','https://picsum.photos/seed/northern-2/800/800'], false, false, 0),
  ('00000000-0000-0000-0000-000000000023','00000000-0000-0000-0000-000000000012','Lemon Haze','Bright, citrus-forward sativa. Uplifting and energetic — a daytime favorite.','weight_g',
    array['https://picsum.photos/seed/haze-1/800/800'], false, true, 1),
  ('00000000-0000-0000-0000-000000000024','00000000-0000-0000-0000-000000000013','Gelato #33','Balanced hybrid with dessert-like sweetness. Euphoric and calming in equal measure.','weight_g',
    array['https://picsum.photos/seed/gelato-1/800/800','https://picsum.photos/seed/gelato-2/800/800','https://picsum.photos/seed/gelato-3/800/800'], false, false, 0),
  ('00000000-0000-0000-0000-000000000025','00000000-0000-0000-0000-000000000014','Mango THC Gummies','10mg per piece. Vegan, made with real mango. Slow onset, long-lasting.','quantity_pcs',
    array['https://picsum.photos/seed/gummies-1/800/800','https://picsum.photos/seed/gummies-2/800/800'], false, false, 0),
  ('00000000-0000-0000-0000-000000000026','00000000-0000-0000-0000-000000000013','Staff-Only Test Batch','Hidden product — should never appear on the customer menu.','weight_g',
    array['https://picsum.photos/seed/secret-1/800/800'], true, false, 1)
on conflict (id) do nothing;

-- Tourist (Site B) price tier.
insert into product_variations (id, product_id, name, value, price, sort_order, site_target) values
  ('00000000-0000-0000-0000-000000000031','00000000-0000-0000-0000-000000000021','20g Set',20,4000,0,'tourist'),
  ('00000000-0000-0000-0000-000000000032','00000000-0000-0000-0000-000000000021','30g Set',30,5500,1,'tourist'),
  ('00000000-0000-0000-0000-000000000033','00000000-0000-0000-0000-000000000022',null,1,350,0,'tourist'),
  ('00000000-0000-0000-0000-000000000034','00000000-0000-0000-0000-000000000022',null,5,1600,1,'tourist'),
  ('00000000-0000-0000-0000-000000000035','00000000-0000-0000-0000-000000000022',null,10,3000,2,'tourist'),
  ('00000000-0000-0000-0000-000000000036','00000000-0000-0000-0000-000000000023',null,1,400,0,'tourist'),
  ('00000000-0000-0000-0000-000000000037','00000000-0000-0000-0000-000000000023',null,5,1800,1,'tourist'),
  ('00000000-0000-0000-0000-000000000038','00000000-0000-0000-0000-000000000024',null,1,450,0,'tourist'),
  ('00000000-0000-0000-0000-000000000039','00000000-0000-0000-0000-000000000024',null,5,2100,1,'tourist'),
  ('00000000-0000-0000-0000-00000000003a','00000000-0000-0000-0000-000000000025','Pack of 10',10,600,0,'tourist'),
  ('00000000-0000-0000-0000-00000000003b','00000000-0000-0000-0000-000000000025','Pack of 20',20,1100,1,'tourist'),
  ('00000000-0000-0000-0000-00000000003c','00000000-0000-0000-0000-000000000026',null,1,999,0,'tourist'),
-- Local Thai (Site A) price tier — lower local pricing.
  ('00000000-0000-0000-0000-000000000051','00000000-0000-0000-0000-000000000021','20g Set',20,3000,0,'local_thai'),
  ('00000000-0000-0000-0000-000000000052','00000000-0000-0000-0000-000000000021','30g Set',30,4200,1,'local_thai'),
  ('00000000-0000-0000-0000-000000000053','00000000-0000-0000-0000-000000000022',null,1,250,0,'local_thai'),
  ('00000000-0000-0000-0000-000000000054','00000000-0000-0000-0000-000000000022',null,5,1100,1,'local_thai'),
  ('00000000-0000-0000-0000-000000000055','00000000-0000-0000-0000-000000000022',null,10,2000,2,'local_thai'),
  ('00000000-0000-0000-0000-000000000056','00000000-0000-0000-0000-000000000023',null,1,300,0,'local_thai'),
  ('00000000-0000-0000-0000-000000000057','00000000-0000-0000-0000-000000000023',null,5,1300,1,'local_thai'),
  ('00000000-0000-0000-0000-000000000058','00000000-0000-0000-0000-000000000024',null,1,320,0,'local_thai'),
  ('00000000-0000-0000-0000-000000000059','00000000-0000-0000-0000-000000000024',null,5,1500,1,'local_thai'),
  ('00000000-0000-0000-0000-00000000005a','00000000-0000-0000-0000-000000000025','Pack of 10',10,450,0,'local_thai'),
  ('00000000-0000-0000-0000-00000000005b','00000000-0000-0000-0000-000000000025','Pack of 20',20,800,1,'local_thai'),
  ('00000000-0000-0000-0000-00000000005c','00000000-0000-0000-0000-000000000026',null,1,700,0,'local_thai')
on conflict (id) do nothing;

insert into product_reviews (id, product_id, customer_name, rating, comment, review_media_urls, is_approved, created_at) values
  ('00000000-0000-0000-0000-000000000041','00000000-0000-0000-0000-000000000021','Liam',5,'Incredible value and the delivery was fast. Will order again!',array['https://picsum.photos/seed/rev-bundle-1/800/800'],true,'2026-05-20T10:00:00Z'),
  ('00000000-0000-0000-0000-000000000042','00000000-0000-0000-0000-000000000021','Noah',4,'Great selection, the 30g set is the way to go.','{}',true,'2026-05-28T14:30:00Z'),
  ('00000000-0000-0000-0000-000000000043','00000000-0000-0000-0000-000000000022','Mia',5,'Smoothest indica I''ve had on the island.',array['https://picsum.photos/seed/rev-nl-1/800/800','https://picsum.photos/seed/rev-nl-2/800/800'],true,'2026-05-30T09:15:00Z'),
  ('00000000-0000-0000-0000-000000000044','00000000-0000-0000-0000-000000000024','Ava',4,'Lovely flavor, very balanced.','{}',true,'2026-06-01T18:00:00Z')
on conflict (id) do nothing;
