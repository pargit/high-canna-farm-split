-- Per-site storefront theme. The two build profiles share one businesses row,
-- so a single `theme` column forced both sites to look identical. Add a second
-- theme value for the Local Thai site; the existing `theme` column continues to
-- drive the Tourist site (no data migration needed).
--
--   theme            → Tourist (Site B) storefront theme.
--   theme_local_thai → Local Thai (Site A) storefront theme.
--
-- Customer queries (lib/data.ts) resolve the effective theme by the active
-- NEXT_PUBLIC_SITE_TARGET. Run AFTER 0005_theme_luxury.sql.

alter table businesses
  add column if not exists theme_local_thai text not null default 'classic';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'businesses_theme_local_thai_check'
  ) then
    alter table businesses
      add constraint businesses_theme_local_thai_check
      check (theme_local_thai in ('classic','cartoon','luxury'));
  end if;
end $$;
