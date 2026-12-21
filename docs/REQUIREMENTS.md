# Product & Engineering Requirements

## 1. Functional Requirements

### 1.1 Public Portfolio Routes
- **FR-01 Home (`/`):** Asymmetric editorial Hero (availability indicator, editable headline, bio, CTAs, resume download, engineer dossier), Selected Projects, Core Capabilities, Experience & Education previews, Recent Technical Articles, compact Interactive Developer Terminal, and Contact CTA. All sections can be toggled via CMS settings.
- **FR-02 About (`/about`):** CMS-managed biography, optional rich-text narrative, engineering philosophy, portrait media, resume download, technical focus areas, experience timeline, and education cards.
- **FR-03 Projects (`/projects` & `/projects/[slug]`):** Asymmetric project cards (`featured-wide`, `editorial-split`, `compact-mono`), real-time filtering by category, technology, and search keyword, sorting (`featured`, `newest`, `title`), load-more pagination, full engineering case-study breakdown, screenshot gallery, related projects, and authenticated admin draft preview (`?preview=true`).
- **FR-04 Blog (`/blog` & `/blog/[slug]`):** Featured article layout, category/tag/search filtering, pagination, empty-state handling, server-rendered Tiptap JSON with Shiki syntax highlighting, sticky scroll-spy Table of Contents, top reading progress bar, previous/next navigation, share buttons, related articles, `BlogPosting` JSON-LD, and dynamic `/rss.xml`.
- **FR-05 Technology Stack (`/stack`):** Domain-grouped skills matrix with interactive tier distribution bar, proficiency filtering, and "Core technologies only" toggle.
- **FR-06 Experience (`/experience`):** Animated chronological timeline for employment, internships, leadership, and technical milestones alongside education and verifiable certifications.
- **FR-07 Playground (`/playground`):** Keyboard-accessible developer shell querying live portfolio data (`help`, `about`, `projects`, `skills`, `experience`, `education`, `blog`, `contact`, `resume`, `clear`, `go contact`, `go projects`) with up/down command history and an Experiments Bay for future demos.
- **FR-08 Contact (`/contact` & `POST /api/contact`):** Validated contact form storing submissions in PostgreSQL with honeypot spam defense and hashed-IP sliding-window rate limiting.

### 1.2 Global Interactive Features
- **FR-09 Global Command Palette (`Ctrl+K` / `Cmd+K`):** Accessible dialog indexing published projects, articles, routes, and quick actions via `GET /api/search`.
- **FR-10 Editorial Motion & Desktop Cursor:** GPU-only `motion/react` animations respecting `prefers-reduced-motion`, global scroll progress bar, and desktop-only (`pointer: fine`) contextual cursor.

### 1.3 Private Single-Owner Admin CMS (`/admin`)
- **FR-11 Authentication:** Email/password login (`/admin/login`), logout, password recovery (`/admin/forgot-password`, `/auth/callback`, `/admin/reset-password`), disabled public registration, and strict server-side authorization.
- **FR-12 Dashboard Overview (`/admin`):** Live counts for projects, posts, contact messages, media assets, and skills; Recharts publishing-status distribution chart; recently updated content and inquiries.
- **FR-13 Full Content CRUD:** Working create, read, update, delete, status transitions (`draft`/`published`/`archived`), featured toggles, and deterministic reordering for Projects, Project Categories, Technologies, Blog Posts (Tiptap v3), Blog Categories, Tags, Media Assets (Supabase Storage), Skill Groups, Skills, Experiences, Education, Certifications, Contact Messages, and Site Profile/Settings.

## 2. Non-Functional Requirements
- **NFR-01 Security:** Triple-layer protection (`src/proxy.ts`, server `requireAdmin()`, PostgreSQL RLS on all 19 tables and Storage buckets), Zod validation on every boundary, magic-byte file verification, no runtime `service_role` key, and HTTP security headers.
- **NFR-02 Performance Targets:** Lighthouse Performance `>= 90`, Accessibility `>= 95`, LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1` (to be measured against the live production URL).
- **NFR-03 Accessibility:** WCAG 2.2 AA compliance verified across public routes and `/admin/login` with `@axe-core/playwright`, keyboard navigation, and visible focus rings.
- **NFR-04 Maintainability:** Strict TypeScript (`noUncheckedIndexedAccess`), modular domain boundaries, zero local Docker dependency, and comprehensive automated tests.