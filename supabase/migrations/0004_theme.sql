-- Storefront visual theme, chosen in Admin → Settings. 'classic' = the original
-- clean storefront; 'cartoon' = the sticker-style theme (thick ink outlines,
-- hard offset shadows, Baloo 2 / Fredoka). Defaults to 'classic' for existing rows.
-- Run after the earlier migrations.

alter table businesses
  add column if not exists theme text not null default 'classic';

alter table businesses
  drop constraint if exists businesses_theme_check;
alter table businesses
  add constraint businesses_theme_check check (theme in ('classic', 'cartoon'));
