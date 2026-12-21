# System & Application Architecture

## 1. Architectural Pattern
The application is a **Modular Monolith** built on Next.js 16 App Router. All public UI, administrative CMS views, API handlers, validation schemas, and database queries reside in one strictly typed TypeScript codebase with clear unidirectional module boundaries.

## 2. Overall System Architecture

```mermaid
flowchart TB
    subgraph Client["Client (Desktop & Mobile Browser)"]
        PublicUI["Public Portfolio (RSC + Interactive Islands)"]
        AdminUI["Private Admin CMS (/admin)"]
    end

    subgraph App["Vercel — Next.js 16 Application"]
        Proxy["src/proxy.ts (SSR Session Refresh + /admin Redirect)"]
        RSC["React Server Components & Feature Queries"]
        Actions["Server Actions & API Routes (requireAdminAction + Zod)"]
        Reval["Next.js Cache Revalidation (revalidatePath)"]
    end

    subgraph Supabase["Hosted Supabase"]
        Auth["Supabase Auth (Email/Password + PKCE)"]
        DB[("PostgreSQL (19 Tables + RLS)")]
        Storage["Supabase Storage (media, resumes)"]
    end

    PublicUI -->|HTTPS| Proxy
    AdminUI -->|HTTPS| Proxy
    Proxy <-->|getUser() Cookie Refresh| Auth
    Proxy --> RSC
    Proxy --> Actions
    RSC -->|User-Scoped SSR Client| DB
    Actions -->|Validated Mutations| DB
    Actions -->|Validated Uploads| Storage
    Actions --> Reval
    DB -.->|RLS Enforcement via is_admin()| Auth
```

## 3. Public Content Flow

```mermaid
sequenceDiagram
    actor Visitor
    participant RSC as Next.js Server Component
    participant Query as Feature Query Module
    participant DB as Supabase PostgreSQL (RLS: anon)

    Visitor->>RSC: GET /projects/librax-library-management-php
    RSC->>Query: getProjectBySlug(slug, allowPreview)
    Query->>DB: Parallel SELECT (projects, categories, project_technologies, project_images, media_assets)
    DB-->>Query: Published rows only (enforced by RLS)
    Query-->>RSC: Hydrated ProjectWithRelations DTO
    RSC->>RSC: Render TiptapRenderer + Shiki server-side
    RSC-->>Visitor: Streamed HTML + JSON-LD + Zero highlighter JS
```

## 4. Admin Authentication & Publishing Workflows

### Admin Authentication Flow
```mermaid
sequenceDiagram
    actor Owner
    participant Proxy as src/proxy.ts
    participant Login as /admin/login
    participant Auth as Supabase Auth
    participant Guard as requireAdmin()
    participant DB as PostgreSQL (admin_users + RLS)

    Owner->>Proxy: GET /admin/projects
    Proxy->>Auth: getUser()
    alt Unauthenticated
        Proxy-->>Owner: 307 Redirect -> /admin/login?next=/admin/projects
    end
    Owner->>Login: Submit email + password
    Login->>Auth: signInWithPassword()
    Login->>DB: Verify active row in public.admin_users
    alt Authorized Owner
        Login-->>Owner: Redirect -> safeInternalPath(next)
    else Non-Admin Account
        Login->>Auth: signOut()
        Login-->>Owner: Reject access
    end
    Owner->>Guard: Access /admin/* or invoke Server Action
    Guard->>Auth: Server getUser() check
    Guard->>DB: Active admin_users verification
```

### Content Publishing Lifecycle
```mermaid
stateDiagram-v2
    [*] --> draft: Create Project / Post
    draft --> draft: Edit / Admin Preview (?preview=true)
    draft --> published: Publish (trigger stamps published_at + revalidatePath)
    published --> published: Update Live Record (revalidatePath)
    published --> draft: Unpublish (hidden immediately by RLS)
    published --> archived: Archive (retained in DB, hidden publicly)
    draft --> archived: Archive
    archived --> draft: Restore to Draft
```

## 5. Folder Boundaries
- `src/app/(public)`: Public website layout and pages.
- `src/app/(admin-auth)`: Isolated authentication pages (`login`, `forgot-password`, `reset-password`) without admin chrome.
- `src/app/(admin)`: Protected CMS shell calling `requireAdmin()` at layout level plus per-action guards.
- `src/features/<domain>/{schemas,queries,actions}.ts`: Single source of truth for validation, reads, and mutations across `auth`, `projects`, `posts`, `media`, `skills`, `experience`, `contact`, and `settings`.
- `src/components/*`: Reusable presentation and interactive leaf islands (`"use client"` strictly where interactivity requires it).
- `src/lib/*`: Infrastructure singletons (`supabase/client.ts`, `supabase/server.ts`, `supabase/admin-guard.ts`, `shiki.ts`, `seo/*`, `validations/index.ts`).

## 6. Performance Architecture
- **Server-First Rendering:** Blog content (`TiptapRenderer`) and Shiki syntax highlighting execute 100% on the server.
- **Lazy Client Modules:** `CustomCursor` loads dynamically (`ssr: false`) only on `(pointer: fine) and (hover: hover)` devices; `CommandPalette` fetches `/api/search` only when opened.
- **Targeted Revalidation:** Admin mutations invoke `revalidatePath()` on impacted public routes, `/sitemap.xml`, and `/rss.xml`.