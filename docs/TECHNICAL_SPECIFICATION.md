# Technical Specification

## 1. Technology Stack & Decision Rationale

| Layer | Selected Technology | Rationale | Alternatives Considered |
| :--- | :--- | :--- | :--- |
| **Full-Stack Framework** | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript (strict) | Server Components by default, Server Actions, Route Handlers, `src/proxy.ts` request interception, built-in font/image/SEO primitives. | Astro, Remix, Separate React + Express |
| **Styling & Icons** | Tailwind CSS 4 (`@tailwindcss/postcss`), `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` | Zero-runtime CSS custom property tokens (`@theme inline`) with complete editorial layout freedom. | MUI, Chakra UI, Mantine |
| **Database, Auth & Storage** | Hosted Supabase (PostgreSQL, Auth, Storage, `@supabase/supabase-js`, `@supabase/ssr`) | Unified relational DB with PostgreSQL RLS, cookie-based SSR auth, and S3-compatible media storage without requiring local Docker. | Neon + Auth.js + S3, Firebase |
| **Rich Text & Syntax Highlighting** | Tiptap v3 (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-table`) + `shiki` | Structured JSON storage avoids raw HTML XSS vectors; Shiki highlights code on the server with zero client JS cost. | Markdown-only, Quill, Prism.js |
| **Animation & Visualization** | `motion` (`motion/react`), `recharts`, `sonner` | Single unified React motion engine with `reducedMotion="user"`; clean responsive admin charts and toast notifications. | GSAP, CSS-only, Chart.js |
| **Validation** | `zod` | Single schema source shared between forms, Server Actions, Route Handlers, and startup env validation. | Yup, Valibot |
| **Testing** | `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `@axe-core/playwright` | Fast native TS unit/component runs paired with real-browser E2E, live RLS probes, and WCAG 2.2 AA auditing. | Jest, Cypress |

## 2. Environment Variables (`src/config/env.ts`)

All environment variables are validated at runtime via Zod (`getPublicEnv()` and server-only `getServerEnv()`):

| Variable | Required | Exposure | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public | Canonical origin (`https://tanvireven.vercel.app` or custom domain) used for metadata, sitemap, RSS, and auth callbacks |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public | Hosted Supabase project HTTPS URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public | Supabase publishable/anon key (strictly constrained by PostgreSQL RLS) |
| `CONTACT_RATE_LIMIT_SALT` | Recommended in Prod | Server-only | Random 32+ character secret used to SHA-256 hash client IPs for contact rate limiting |

No `SUPABASE_SERVICE_ROLE_KEY` is required or exposed anywhere in the application.

## 3. Build & Runtime Configuration
- **Package Manager:** `pnpm`
- **TypeScript Compiler:** `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`, `allowJs: false`
- **Next.js Image Optimization:** AVIF & WebP enabled; remote image pattern scoped strictly to `https://*.supabase.co/storage/v1/object/public/**`.
- **Route Surface:** 30 compiled App Router routes spanning static metadata routes, dynamic public pages, isolated auth routes, protected admin CMS routes, and JSON/XML API handlers.