# Supabase setup — bring the backend live

Do these once. Until you finish, the site keeps running on built-in demo data
(an automatic fallback), so nothing is broken in the meantime.

## 1. Create the project
1. Go to <https://supabase.com> → sign in → **New project**.
2. Name it (e.g. `high-canna-farm`), set a database password (save it), pick the
   region closest to your customers (**Singapore** is nearest to Thailand).
3. Wait ~2 minutes for it to provision.

## 2. Create the database schema
1. In the project, open **SQL Editor** → **New query**.
2. Paste the entire contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) → **Run**.
   - This creates all tables, security rules (RLS), and the `media` storage bucket.

## 3. (Optional) Load the demo catalog
- New query → paste [`supabase/seed.sql`](supabase/seed.sql) → **Run**.
- Gives you the same sample products to click through. Skip this if you'd rather
  start empty and add everything via the admin dashboard.

## 4. Get your API credentials
1. **Project Settings** (gear) → **API**.
2. Copy **Project URL** and the **anon / public** key.
3. In the project root, create a file named `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
   ```

   > The anon key is safe in the browser — RLS (step 2) is what protects your data.
   > Never put the `service_role` key in this file.

## 5. Create your admin login
1. **Authentication** → **Users** → **Add user** → enter your email + a password.
   This is the account you'll log into the admin dashboard with.
2. **Authentication** → **Sign In / Providers** → **disable** "Allow new users to
   sign up" so only accounts you create can log in.

## 6. Run it
```
npm run dev
```
The customer site now reads from Supabase. Restart the dev server after creating
`.env.local` (env vars are read at startup).

## 7. For the live deployment (Vercel)
Add the same two `NEXT_PUBLIC_SUPABASE_*` variables in your Vercel project under
**Settings → Environment Variables**, then redeploy.

---

### What I need from you to continue building the admin dashboard
Once steps 1–5 are done, tell me and (optionally) share your **Project URL** so I
can verify queries. Keep the `service_role` key and DB password private — I don't
need them. With the DB live I'll build and test: admin login, store settings,
category/product management with image upload, review moderation, and the UI-label
editor.
