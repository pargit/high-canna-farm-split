-- Optional Hebrew/Thai translations for the customer-facing free-text fields.
-- English (the existing columns) stays the main value and the fallback.
-- Run after the earlier migrations.

alter table products   add column if not exists description_he text;
alter table products   add column if not exists description_th text;

alter table businesses add column if not exists location_text_he text;
alter table businesses add column if not exists location_text_th text;
