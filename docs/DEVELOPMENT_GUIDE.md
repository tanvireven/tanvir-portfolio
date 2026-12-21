# Production Deployment Guide

## 1. Pre-Deployment Checklist
- [ ] `pnpm verify` passes locally (0 TypeScript errors, 0 ESLint errors, 20 Vitest tests passing, clean production build).
- [ ] `pnpm test:e2e` passes locally (26 active Playwright tests passing including WCAG 2.2 AA and live RLS probes).
- [ ] `.env.local`, `playwright-report/`, `test-results/`, and `lighthouse-*.html` are ignored in `.gitignore`.
- [ ] Repository pushed cleanly to GitHub `main` branch.

## 2. Hosted Supabase Production Configuration
1. **Apply Schema & Seed:** Run `supabase/migrations/0001_initial_schema.sql` and `supabase/seed.sql` in the production Supabase **SQL Editor**.
2. **Verify RLS:** Execute `supabase/tests/rls_verification.sql` and confirm `anon` receives `0` rows from drafts, `admin_users`, and `contact_messages`.
3. **Lock Down Registration:** Under **Authentication → Sign In / Providers**, keep **Email** enabled and disable **Allow new users to sign up**.
4. **Provision Owner Account:** Under **Authentication → Users**, create the administrator with **Auto Confirm User** enabled and insert their UID into `public.admin_users`.
5. **Configure Auth URLs:** Under **Authentication → URL Configuration**:
   - **Site URL:** `https://<your-production-domain>`
   - **Redirect URLs:** `https://<your-production-domain>/auth/callback`
6. **Verify Storage:** Confirm `media` (5 MB images) and `resumes` (10 MB PDF) buckets exist with all four `portfolio_storage_*` policies active.

## 3. Vercel Hosting Setup
1. Import the GitHub repository into **Vercel** (`Next.js` preset, `pnpm install --frozen-lockfile`, `pnpm build`).
2. Add environment variables under **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-production-domain>` (no trailing slash)
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<anon-or-publishable-key>`
   - `CONTACT_RATE_LIMIT_SALT` = `<fresh-production-64-char-hex-secret>`
3. Deploy and verify the production build log completes cleanly.

## 4. Custom Domain, SEO & Post-Launch Checks
1. Connect your apex domain and `www` redirect in **Vercel → Domains** and configure DNS records.
2. Update `NEXT_PUBLIC_SITE_URL` in Vercel and **Site URL / Redirect URLs** in Supabase Auth to match the custom domain, then redeploy.
3. Verify live endpoints:
   - `https://<domain>/robots.txt`
   - `https://<domain>/sitemap.xml`
   - `https://<domain>/rss.xml`
   - `https://<domain>/admin` redirects to `/admin/login` when logged out.
4. Sign in to `/admin`:
   - Upload Resume PDF and portrait photo in `/admin/media` and attach them in `/admin/settings`.
   - Update exact dates in `/admin/experience` and `/admin/education`.
   - Publish your first technical article in `/admin/posts`.
5. Submit `https://<domain>/sitemap.xml` in **Google Search Console** and run Desktop + Mobile Lighthouse audits against the live URL.

## 5. Backup & Recovery
- **Schema & Seed:** Version-controlled in Git (`supabase/migrations/` and `supabase/seed.sql`).
- **Logical Backups (Free Tier):** Periodically export the `public` schema using `pg_dump`:
  ```bash
  pg_dump --clean --if-exists --schema=public "$SUPABASE_DB_URL" > "backup-$(date +%F).sql"
  ```
- **Managed Backups (Pro Tier):** Enable automated daily backups and Point-in-Time Recovery (PITR) in Supabase Pro.
- **Storage Assets:** Maintain local copies of uploaded Resume PDFs, portrait photos, and project screenshots.