-- Multi-Site Price Segregation (CLAUDE.md §"Multi-Site Target Architecture").
-- Each product_variation belongs to exactly one site target. Customer-facing
-- queries (lib/data.ts) force-filter by the active NEXT_PUBLIC_SITE_TARGET so
-- the two sites' price tiers never cross-expose on the client.
--
--   local_thai (Site A): Thai-only local pricing.
--   tourist    (Site B): EN/HE tourist pricing.
--
-- Existing rows default to 'tourist'. Run AFTER 0001_init.sql.

alter table product_variations
  add column if not exists site_target text not null default 'tourist';

-- Add the check constraint separately so re-running is safe.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'product_variations_site_target_check'
  ) then
    alter table product_variations
      add constraint product_variations_site_target_check
      check (site_target in ('local_thai','tourist'));
  end if;
end $$;

create index if not exists idx_variations_site_target on product_variations(site_target);
