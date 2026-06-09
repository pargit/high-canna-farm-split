-- Allow anonymous customers to upload review photos, scoped to the media/reviews/
-- folder only. Reviews are still moderated (is_approved defaults false), so these
-- images don't appear on the storefront until an admin approves the review.
-- Run this after 0001_init.sql.

create policy "media public submit review photos" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = 'reviews'
  );
