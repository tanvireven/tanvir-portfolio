# Testing & Quality Assurance Guide

## 1. Verification Pipeline Overview
The project maintains four automated test layers plus manual Lighthouse performance auditing:

| Layer | Runner | Location | Coverage |
| :--- | :--- | :--- | :--- |
| **Static Analysis & Build** | `tsc`, `eslint`, `next build` | Project root | Strict TypeScript, React 19 hook rules, full 30-route production compilation |
| **Unit & Component Tests** | Vitest + React Testing Library | `tests/unit/` | Schemas, slug/TOC/reading-time helpers, open-redirect defense, `ContactForm`, `InteractiveTerminal`, `CommandPalette` |
| **API Security Tests** | Vitest (Node runtime) | `tests/integration/` | `/api/admin/media/upload` auth `401`, SVG block, PNG magic-byte spoof block, valid PNG persistence; `/api/contact` honeypot & `429` rate limit |
| **E2E, RLS & Accessibility** | Playwright + `@axe-core/playwright` | `tests/e2e/` | Public journeys, desktop (`1280x800`) & mobile (`390x844`) overflow checks, `/admin/*` redirects, draft preview `404`, HTTP security headers, live Supabase REST RLS probes, WCAG 2.2 AA axe scans |

## 2. Running Tests Locally

### Full Pre-Commit Verification
```bash
pnpm verify
```

### Playwright E2E, Security, Mobile & Accessibility Suite
Playwright runs against the production build (`pnpm start`), so build first if you changed source files:
```bash
pnpm build
pnpm test:e2e
```

### Optional Authenticated Admin E2E Check
Never commit credentials to disk; pass them temporarily in your shell session:
```powershell
$env:E2E_ADMIN_EMAIL="your-admin@email.com"
$env:E2E_ADMIN_PASSWORD="your-admin-password"
pnpm test:e2e tests/e2e/security-auth-rls.spec.ts
Remove-Item Env:E2E_ADMIN_EMAIL, Env:E2E_ADMIN_PASSWORD
```

### SQL-Level RLS Verification
Paste and execute `supabase/tests/rls_verification.sql` in the Supabase SQL Editor to verify `anon` receives `0` rows from unpublished posts, `admin_users`, and `contact_messages`.

## 3. Lighthouse Performance Audit
Start the production server (`pnpm start`) and run Lighthouse on Desktop and Mobile (or against your live Vercel deployment):
```bash
pnpm dlx lighthouse http://localhost:3000 --only-categories=performance,accessibility,best-practices,seo --output=html --output-path=./lighthouse-home.html
```
Target thresholds: Performance `>= 90`, Accessibility `>= 95`, LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1`.