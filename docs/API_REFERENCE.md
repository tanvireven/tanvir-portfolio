# API & Server Action Reference

## 1. HTTP Route Handlers

### `POST /api/contact`
- **Access:** Public (honeypot + hashed-IP rate limiting: 5 requests / 15 minutes)
- **Request Body (`application/json`):**
  ```json
  {
    "senderName": "Jane Doe",
    "senderEmail": "jane@company.com",
    "subject": "Software Engineering Role",
    "message": "We reviewed your portfolio and would like to connect.",
    "website": ""
  }
  ```
- **Responses:**
  - `201 Created`: `{ "ok": true, "message": "..." }`
  - `200 OK`: Silent success when honeypot (`website`) is populated (no DB write)
  - `400 Bad Request`: `{ "ok": false, "error": "..." }` (Zod validation failure)
  - `429 Too Many Requests`: Rate limit exceeded
  - `500 Internal Server Error`: Safe generic persistence error

### `GET /api/search`
- **Access:** Public (RLS-bounded to `published` projects and posts)
- **Query Parameters:** `?q=<optional filter string>`
- **Response (`200 OK`):** `{ "projects": [...], "posts": [...], "resumeUrl": string | null }`
- **Cache Header:** `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

### `POST /api/admin/media/upload`
- **Access:** Verified Admin only (`requireAdminAction()`)
- **Request Body (`multipart/form-data`):**
  - `file`: `File` (JPEG/PNG/WebP/GIF `<= 5 MB` for `media`; PDF `<= 10 MB` for `resumes`)
  - `bucket`: `"media" | "resumes"`
  - `folder`: optional logical subfolder
  - `altText`: optional accessibility label (`<= 240` chars)
- **Responses:** `201 Created` `{ "ok": true, "asset": MediaAsset }`, `400` invalid MIME/size/magic bytes, `401` unauthorized, `500` upload failure.

### `GET /auth/callback`
- **Access:** Public PKCE callback for Supabase password recovery (`?code=...&next=/admin/reset-password`). Validates `next` through `safeInternalPath()`.

### Discovery & SEO Endpoints
- `GET /sitemap.xml` (`src/app/sitemap.ts`): Dynamic XML sitemap combining static routes with published project and post slugs.
- `GET /robots.txt` (`src/app/robots.ts`): Allows `/` and disallows `/admin` and `/api/admin`.
- `GET /rss.xml` (`src/app/rss.xml/route.ts`): Dynamic RSS 2.0 XML feed of up to 50 recent published articles.

---

## 2. Domain Server Actions (`src/features/*/actions.ts`)
All CMS mutation actions verify `requireAdminAction()`, validate inputs with Zod, return `{ ok, message?, error?, ... }`, and trigger targeted `revalidatePath()` calls.

| Domain | File | Exported Actions |
| :--- | :--- | :--- |
| **Authentication** | `src/features/auth/actions.ts` | `signInAction`, `signOutAction`, `requestPasswordResetAction`, `updatePasswordAction` |
| **Projects** | `src/features/projects/actions.ts` | `createProjectAction`, `updateProjectAction`, `deleteProjectAction`, `updateProjectStatusAction`, `toggleProjectFeaturedAction`, `reorderProjectsAction`, `createProjectCategoryAction`, `deleteProjectCategoryAction`, `createTechnologyAction`, `deleteTechnologyAction` |
| **Blog Posts** | `src/features/posts/actions.ts` | `createPostAction`, `updatePostAction`, `deletePostAction`, `updatePostStatusAction`, `togglePostFeaturedAction`, `createBlogCategoryAction`, `deleteBlogCategoryAction`, `createTagAction`, `deleteTagAction` |
| **Media** | `src/features/media/actions.ts` | `updateMediaAltAction`, `deleteMediaAssetAction` |
| **Skills** | `src/features/skills/actions.ts` | `createSkillGroupAction`, `updateSkillGroupAction`, `deleteSkillGroupAction`, `createSkillAction`, `updateSkillAction`, `deleteSkillAction` |
| **Timeline & Credentials** | `src/features/experience/actions.ts` | `createExperienceAction`, `updateExperienceAction`, `deleteExperienceAction`, `createEducationAction`, `updateEducationAction`, `deleteEducationAction`, `createCertificationAction`, `updateCertificationAction`, `deleteCertificationAction` |
| **Contact Inbox** | `src/features/contact/actions.ts` | `updateContactMessageStatusAction`, `deleteContactMessageAction` |
| **Settings & Profile** | `src/features/settings/actions.ts` | `updateSiteProfileAction`, `updateSiteSettingsAction` |