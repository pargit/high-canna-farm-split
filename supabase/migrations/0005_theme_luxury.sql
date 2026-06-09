-- Add the 'luxury' storefront theme (deep green/black + champagne gold, Fraunces
-- serif). Extends the theme check constraint from 0004. Run after 0004.

alter table businesses
  drop constraint if exists businesses_theme_check;
alter table businesses
  add constraint businesses_theme_check check (theme in ('classic', 'cartoon', 'luxury'));
