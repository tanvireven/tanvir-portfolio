# Development Guide

## 1. Prerequisites
- **Node.js:** v20+ LTS
- **Package Manager:** `pnpm`
- **Backend:** Hosted Supabase project (no local Docker installation required)

## 2. First-Time Local Setup
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Create `.env.local` from `.env.example` and populate:
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `CONTACT_RATE_LIMIT_SALT` (generate a random 64-character hex string)
3. Apply database schema & seed in Supabase **SQL Editor**:
   - Run `supabase/migrations/0001_initial_schema.sql`
   - Run `supabase/seed.sql`
   - Verify RLS via `supabase/tests/rls_verification.sql`
4. Configure single-owner admin access in Supabase:
   - Turn **OFF** *Allow new users to sign up* under **Authentication → Sign In / Providers** (keep **Email** ON).
   - Add `http://localhost:3000/auth/callback` under **Authentication → URL Configuration → Redirect URLs**.
   - Create your owner account under **Authentication → Users** with **Auto Confirm User** checked.
   - Insert your User UID into `public.admin_users`:
     ```sql
     insert into public.admin_users (auth_user_id, email, role, is_active)
     values ('<USER_UID>', '<YOUR_ADMIN_EMAIL>', 'owner', true);
     ```
5. Start the development server:
   ```bash
   pnpm dev
   ```

## 3. Useful Scripts
```bash
pnpm dev          # Start Turbopack dev server on http://localhost:3000
pnpm typecheck    # Generate Next.js route types + strict tsc --noEmit
pnpm lint         # Run ESLint
pnpm test         # Run Vitest unit, component & API security tests
pnpm build        # Run production build
pnpm start        # Serve production build locally
pnpm verify       # Run typecheck, lint, test, and build sequentially
pnpm test:e2e     # Run Playwright desktop/mobile E2E, RLS & WCAG 2.2 AA tests
```

## 4. Coding Standards
- Strict TypeScript (`noImplicitAny`, `strictNullChecks`, `noUncheckedIndexedAccess`); avoid `any`.
- Default to React Server Components; mark Client Components (`"use client"`) only at interactive leaves.
- Keep all database queries and mutations in `src/features/*` — never query Supabase directly inside UI primitives.
- Avoid calling `setState` synchronously inside `useEffect` (use derived values, callbacks, or `useSyncExternalStore`).
- Always run `pnpm verify` before pushing changes.