# Security Architecture & Policy Matrix

## 1. Defense-in-Depth Authorization
The application never relies on a single security layer:
1. **Request Interception (`src/proxy.ts`):** Refreshes `@supabase/ssr` HTTP-only cookies via `supabase.auth.getUser()`, redirects unauthenticated visitors from `/admin/*` to `/admin/login?next=...`, and returns `401` on `/api/admin/*`.
2. **Server Authorization Guards (`src/lib/supabase/admin-guard.ts`):**
   - `getAdminSession()` validates the JWT with `auth.getUser()` (server round-trip, never `getSession()`) and verifies an active row in `public.admin_users`.
   - `requireAdmin()` protects every `/admin` Server Component.
   - `requireAdminAction()` protects every Admin Server Action and Route Handler.
3. **PostgreSQL Row Level Security (RLS):** Enabled on all 19 tables and `storage.objects`, backed by `public.is_admin()`.

## 2. RLS Security Policy Matrix

| Table / Resource | `anon` (Public) | `authenticated` (Non-Admin) | `authenticated` (Verified Owner Admin) |
| :--- | :--- | :--- | :--- |
| `projects`, `posts` | `SELECT` where `status = 'published'` | `SELECT` where `status = 'published'` | `ALL` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) |
| `project_images`, `project_technologies`, `post_tags` | `SELECT` where parent is `published` | `SELECT` where parent is `published` | `ALL` |
| `experiences`, `education`, `certifications` | `SELECT` where `is_published = true` | `SELECT` where `is_published = true` | `ALL` |
| `site_profile`, `site_settings`, `media_assets`, `project_categories`, `technologies`, `categories`, `tags`, `skill_groups`, `skills` | `SELECT` | `SELECT` | `ALL` |
| `contact_messages` | `INSERT` (`status = 'unread'`) only | `INSERT` (`status = 'unread'`) only | `SELECT`, `UPDATE`, `DELETE` |
| `admin_users` | Deny all | `SELECT` own row only | `SELECT` own row only |
| `storage.objects` (`media`, `resumes`) | `SELECT` | `SELECT` | `INSERT`, `UPDATE`, `DELETE` |

## 3. Application Security Controls
- **No Public Account Creation:** Disabled in Supabase Auth; single-owner account provisioned manually.
- **No Service-Role Key in Runtime Code:** Eliminates risk of accidental key leakage into serverless logs or bundles.
- **Open-Redirect Prevention:** `safeInternalPath()` in `src/features/auth/schemas.ts` strips external origins, protocol-relative URLs (`//`), and backslashes.
- **XSS & Safe Rich-Text Rendering:** Blog/project rich text is stored as structured Tiptap JSON and rendered as React elements in `TiptapRenderer`. Links and images pass an explicit protocol allowlist (`https://`, `http://`, `mailto:`, `/`, `#`).
- **Upload Validation (`POST /api/admin/media/upload`):** Verifies admin session, MIME allowlist, file size limits, and binary magic bytes (JPEG, PNG, WebP, GIF, PDF) before uploading to Supabase Storage; rolls back storage uploads if metadata insertion fails.
- **Contact Form Anti-Spam & Privacy (`POST /api/contact`):** Zod validation, hidden honeypot field, and SHA-256 salted IP hashing (`CONTACT_RATE_LIMIT_SALT`) limiting submissions to 5 per 15-minute window without storing raw IP addresses.
- **HTTP Security Headers (`next.config.ts`):**
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
  - `X-DNS-Prefetch-Control: on`
  - `poweredByHeader: false`

## 4. Architectural Trade-Off Note
Allowing `anon` `INSERT` (`status = 'unread'`) on `contact_messages` keeps the runtime free of any `service_role` key, while `/api/contact` enforces honeypot and rate-limit rules. If direct PostgREST spam is ever observed in production, revoke the `anon` insert policy and route contact inserts through a dedicated server-only credential.