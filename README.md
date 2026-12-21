<div align="center">

# TANVIR.DEV — Personal Developer Portfolio & Administrative CMS

**Editorial Engineering portfolio, technical publication platform, interactive developer shell, and private single-owner CMS for Md Tanvir Hossain.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-101114?style=for-the-badge&logo=next.js&logoColor=F2F0E9)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-101114?style=for-the-badge&logo=react&logoColor=C5F36B)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-101114?style=for-the-badge&logo=typescript&logoColor=C5F36B)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-101114?style=for-the-badge&logo=tailwindcss&logoColor=C5F36B)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-101114?style=for-the-badge&logo=supabase&logoColor=C5F36B)](https://supabase.com/)
[![Playwright](https://img.shields.io/badge/WCAG_2.2_AA-Verified-101114?style=for-the-badge&logo=playwright&logoColor=C5F36B)](https://playwright.dev/)

[Live Portfolio](https://tanvireven.vercel.app) · [Documentation](./docs/PROJECT_OVERVIEW.md) · [Architecture](./docs/ARCHITECTURE.md) · [Security Model](./docs/SECURITY.md) · [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md)

</div>

---

> *"I care more about software that works and can be maintained than about using the newest tech."*

## Overview

**TANVIR.DEV** is a full-stack modular monolithic application engineered as an independent technical publication and portfolio system rather than a static template. Every public section—personal dossier, engineering case studies, technical articles, skills matrix, career timeline, and site configuration—is stored in normalized **PostgreSQL** tables and managed dynamically through a private `/admin` dashboard without editing source code.

### Key Capabilities

| Area | Implemented Features |
| :--- | :--- |
| **Public Portfolio** | Editorial asymmetric Hero, Selected Projects, Core Capabilities, Experience & Education previews, Recent Articles, Interactive Shell preview, About narrative, and Contact CTA. |
| **Projects Showcase** | Asymmetric card layouts (`featured-wide`, `editorial-split`, `compact-mono`), category/technology/keyword filtering, sorting, load-more pagination, full case-study pages (`/projects/[slug]`), and authenticated draft previews. |
| **Technical Publication** | Featured article hero, category/tag/search filtering, Tiptap JSON rendered server-side, zero-client-JS **Shiki** syntax highlighting, sticky scroll-spy Table of Contents, reading progress bar, share actions, prev/next navigation, and dynamic `/rss.xml`. |
| **Interactive Experience** | Keyboard-driven **Global Command Palette (`Ctrl+K` / `Cmd+K`)** backed by `/api/search`, functional **Developer Terminal** (`/playground`) with live portfolio data and command history, GPU-only **Motion for React** animations, and desktop-only contextual cursor. |
| **Private Admin CMS (`/admin`)** | Single-owner dashboard with real Recharts content status metrics, full CRUD for Projects, Blog Posts (**Tiptap v3** rich-text editor), centralized **Supabase Storage Media Library**, Skills, Experience, Education & Certifications, Contact Inbox, and Site Settings. |
| **Security & Reliability** | Triple-layer authorization (`src/proxy.ts` + server `requireAdmin()` + PostgreSQL **RLS** across all 19 tables & 2 Storage buckets), magic-byte upload verification, honeypot + salted SHA-256 IP rate limiting on `/api/contact`, and production HTTP security headers. |

---

## Architecture Snapshot

```mermaid
flowchart TB
    Browser["Browser (Public Portfolio + Admin CMS)"] -->|HTTPS| Proxy["src/proxy.ts (SSR Cookie Refresh & /admin Guard)"]
    Proxy --> RSC["React Server Components & Feature Queries"]
    Proxy --> Actions["Server Actions & Route Handlers (Zod + requireAdminAction)"]
    RSC -->|User-Scoped SSR Client| PG[("Supabase PostgreSQL (19 Tables + RLS)")]
    Actions -->|Validated Mutations| PG
    Actions -->|Magic-Byte Checked Uploads| Storage["Supabase Storage (media, resumes)"]
    Actions -->|revalidatePath| Cache["Next.js On-Demand Cache"]
```

---

## Tech Stack

- **Core:** Next.js 16.5 (App Router, Turbopack), React 19, TypeScript (`strict`, `noUncheckedIndexedAccess`)
- **UI & Motion:** Tailwind CSS 4 (`@tailwindcss/postcss`), Lucide React, Motion for React (`motion/react`), Recharts, Sonner
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Storage, `@supabase/ssr`, Row Level Security), Zod
- **Publishing:** Tiptap v3 (JSON document storage), Shiki (server-side syntax highlighting)
- **Quality & Testing:** Vitest, React Testing Library, Playwright, `@axe-core/playwright`

---

## Quick Start (Local Development — No Docker Required)

### 1. Clone & Install

```bash
git clone [https://github.com/tanvireven/tanvir-portfolio.git](https://github.com/tanvireven/tanvir-portfolio.git)
cd tanvir-portfolio
pnpm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Populate `.env.local` with your hosted Supabase credentials:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-ref.supabase.co](https://your-project-ref.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
CONTACT_RATE_LIMIT_SALT=replace-with-a-64-char-random-hex-secret
```

### 3. Initialize Supabase Database & Single-Owner Admin

1. Run `supabase/migrations/0001_initial_schema.sql` in your Supabase **SQL Editor**.
2. Run `supabase/seed.sql` to load verified profile data, categories, technologies, and initial projects.
3. In **Authentication → Sign In / Providers**, keep **Email** enabled and turn **OFF** *Allow new users to sign up*.
4. In **Authentication → Users**, create your admin user with **Auto Confirm User** enabled, copy the **User UID**, and register the owner record:
   ```sql
   insert into public.admin_users (auth_user_id, email, role, is_active)
   values ('<USER_UID>', '<YOUR_ADMIN_EMAIL>', 'owner', true);
   ```
5. Optionally run `supabase/tests/rls_verification.sql` to confirm `anon` access boundaries.

### 4. Start Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the CMS.

---

## Verification & Quality Gates

| Command | Scope | Verified Result |
| :--- | :--- | :--- |
| `pnpm typecheck` | `next typegen` + strict `tsc --noEmit` | 0 errors |
| `pnpm lint` | ESLint (Next.js + React 19 hooks rules) | 0 errors |
| `pnpm test` | Vitest unit, RTL component & API security tests | 20 / 20 passed |
| `pnpm build` | Production Turbopack build | 30 routes compiled |
| `pnpm test:e2e` | Playwright Desktop + Mobile E2E, live RLS, security headers & WCAG 2.2 AA axe scans | 26 / 26 active passed (1 env-gated admin login test) |
| `pnpm verify` | Runs `typecheck`, `lint`, `test`, and `build` in sequence | Passing |

---

## Project Structure

```text
src/
├── proxy.ts                  # Next.js 16 session refresh & /admin route guard
├── app/
│   ├── (public)/             # Public portfolio routes (/, /about, /projects, /blog, /stack, /experience, /playground, /contact)
│   ├── (admin-auth)/         # Isolated auth routes (/admin/login, /admin/forgot-password, /admin/reset-password)
│   ├── (admin)/              # Protected single-owner CMS (/admin/*)
│   ├── api/                  # /api/contact, /api/search, /api/admin/media/upload
│   ├── auth/callback/        # PKCE callback for password recovery
│   ├── rss.xml/              # Dynamic RSS 2.0 blog feed
│   ├── sitemap.ts            # Dynamic XML sitemap
│   └── robots.ts             # Crawler directives
├── components/               # Reusable UI, layout, animations, terminal, projects, blog & admin components
├── features/                 # Domain-colocated Zod schemas, server queries & Server Actions
├── lib/                      # Supabase SSR clients, admin guard, Shiki, SEO/JSON-LD & validation utils
├── types/                    # PostgreSQL Database & domain TypeScript types
└── config/                   # Zod-validated env loader & site defaults
supabase/
├── migrations/               # Versioned SQL DDL & RLS policies
├── tests/                    # Repeatable SQL RLS verification script
└── seed.sql                  # Idempotent verified profile & project seed data
tests/                        # Vitest unit/component/integration + Playwright E2E/a11y suites
docs/                         # Full architecture, database, security, API, design & ops documentation
```

---

## Documentation

| Document | Description |
| :--- | :--- |
| [Project Overview](./docs/PROJECT_OVERVIEW.md) | Vision, target audience, verified identity baseline & content integrity policy |
| [Requirements](./docs/REQUIREMENTS.md) | Complete functional and non-functional requirements |
| [Technical Specification](./docs/TECHNICAL_SPECIFICATION.md) | Stack justification, packages, and environment variables |
| [Architecture](./docs/ARCHITECTURE.md) | System topology, layering rules, caching, and rendering flows |
| [Database Design](./docs/DATABASE_DESIGN.md) | ERD, relational modeling decisions, triggers, and security functions |
| [Database Schema](./docs/DATABASE_SCHEMA.md) | Complete 19-table and Storage bucket reference |
| [Security](./docs/SECURITY.md) | Defense-in-depth auth, RLS matrix, upload hardening, and rate limiting |
| [API Reference](./docs/API_REFERENCE.md) | HTTP Route Handlers and domain Server Actions reference |
| [Design System](./docs/DESIGN_SYSTEM.md) | Editorial Engineering tokens, typography, grids, and motion rules |
| [Development Guide](./docs/DEVELOPMENT_GUIDE.md) | Local setup, coding conventions, and workflow |
| [Testing Guide](./docs/TESTING_GUIDE.md) | Vitest, Playwright, RLS probes, axe WCAG 2.2 AA & Lighthouse instructions |
| [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md) | Vercel + Supabase production runbook, custom domain & backup strategy |
| [Roadmap](./docs/ROADMAP.md) | Phase-by-phase completion log and post-launch enhancements |

---

## Author

**Md Tanvir Hossain** — B.Sc. in Computer Science & Engineering, Varendra University, Bangladesh  
[GitHub](https://github.com/tanvireven) · [LinkedIn](https://www.linkedin.com/in/tanvireven/) · [TNVCore](https://tnvcore.com/) · [mdtanvir.engr@gmail.com](mailto:mdtanvir.engr@gmail.com)