# Database Schema Reference

- **Migration DDL:** `supabase/migrations/0001_initial_schema.sql`
- **Seed Script:** `supabase/seed.sql`
- **RLS Verification SQL:** `supabase/tests/rls_verification.sql`
- **TypeScript Types:** `src/types/database.ts`

## 1. Custom Enum
- `public.content_status`: `'draft' | 'published' | 'archived'`

## 2. Table Specifications (19 Tables)
All 19 tables include `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` and `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`.

| # | Table | Key Columns & Constraints | Indexes |
| :--- | :--- | :--- | :--- |
| 1 | `admin_users` | `id (UUID PK)`, `auth_user_id (UUID UK FK -> auth.users)`, `email (TEXT UK)`, `role ('owner')`, `is_active (BOOL)` | `idx_admin_users_auth_active` (partial where `is_active`) |
| 2 | `media_assets` | `id (UUID PK)`, `bucket ('media'\|'resumes')`, `storage_path (UK)`, `public_url`, `file_name`, `mime_type`, `file_size (>0)`, `width`, `height`, `alt_text`, `uploaded_by (FK)` | `idx_media_assets_bucket_created` |
| 3 | `site_profile` | `id (UUID PK)`, `singleton (BOOL UK CHECK true)`, `full_name`, `display_name`, `headline`, `short_bio`, `about_content_json (JSONB)`, `engineering_philosophy`, `availability_status`, `is_available`, `public_email`, `location`, `social_links (JSONB)`, `profile_image_id (FK)`, `resume_asset_id (FK)` | Unique on `singleton` |
| 4 | `site_settings` | `id (UUID PK)`, `key (TEXT UK)`, `value (JSONB)`, `description` | Unique on `key` |
| 5 | `project_categories` | `id (UUID PK)`, `name (UK)`, `slug (UK)`, `description`, `sort_order` | Unique on `name`, `slug` |
| 6 | `projects` | `id (UUID PK)`, `title`, `slug (UK)`, `short_description`, `overview_json (JSONB)`, `problem_statement`, `solution_summary`, `architecture_notes`, `features (JSONB)`, `challenges`, `lessons_learned`, `category_id (FK)`, `cover_image_id (FK)`, `github_url`, `live_url`, `project_stage`, `status (content_status)`, `is_featured`, `sort_order`, `seo_title`, `seo_description`, `og_image_id (FK)`, `published_at` | `idx_projects_status_featured_sort`, `idx_projects_category` |
| 7 | `project_images` | `id (UUID PK)`, `project_id (FK CASCADE)`, `media_asset_id (FK CASCADE)`, `caption`, `sort_order` | `idx_project_images_project_sort` |
| 8 | `technologies` | `id (UUID PK)`, `name (UK)`, `slug (UK)`, `category`, `icon_name` | Unique on `name`, `slug` |
| 9 | `project_technologies` | Composite PK `(project_id, technology_id)` with `ON DELETE CASCADE` | `idx_project_tech_tech` |
| 10 | `categories` | `id (UUID PK)`, `name (UK)`, `slug (UK)`, `description`, `sort_order` | Unique on `name`, `slug` |
| 11 | `posts` | `id (UUID PK)`, `title`, `slug (UK)`, `excerpt`, `content_json (JSONB)`, `category_id (FK)`, `cover_image_id (FK)`, `status (content_status)`, `is_featured`, `reading_time_minutes (>=1)`, `seo_title`, `seo_description`, `og_image_id (FK)`, `published_at` | `idx_posts_status_published`, `idx_posts_category` |
| 12 | `tags` | `id (UUID PK)`, `name (UK)`, `slug (UK)` | Unique on `name`, `slug` |
| 13 | `post_tags` | Composite PK `(post_id, tag_id)` with `ON DELETE CASCADE` | `idx_post_tags_tag` |
| 14 | `skill_groups` | `id (UUID PK)`, `name (UK)`, `slug (UK)`, `description`, `sort_order` | Unique on `name`, `slug` |
| 15 | `skills` | `id (UUID PK)`, `group_id (FK CASCADE)`, `name`, `proficiency_label ('Learning'\|'Familiar'\|'Working Knowledge'\|'Proficient')`, `is_featured`, `sort_order`, `UNIQUE(group_id, name)` | `idx_skills_group_sort` |
| 16 | `experiences` | `id (UUID PK)`, `organization`, `role_title`, `type ('employment'\|'internship'\|'leadership'\|'milestone')`, `location`, `display_period`, `start_date`, `end_date`, `is_current`, `summary`, `highlights (JSONB)`, `is_published`, `sort_order` | `idx_experiences_pub_sort` |
| 17 | `education` | `id (UUID PK)`, `institution`, `degree`, `field_of_study`, `location`, `display_period`, `start_date`, `end_date`, `summary`, `is_published`, `sort_order` | `idx_education_pub_sort` |
| 18 | `certifications` | `id (UUID PK)`, `title`, `issuer`, `display_period`, `issue_date`, `credential_id`, `credential_url`, `is_published`, `sort_order` | `idx_certifications_pub_sort` |
| 19 | `contact_messages` | `id (UUID PK)`, `sender_name (2..120)`, `sender_email (5..254)`, `subject (2..180)`, `message (10..5000)`, `status ('unread'\|'read'\|'archived')`, `ip_hash`, `user_agent` | `idx_contact_messages_status_created`, `idx_contact_messages_ip_created` |

## 3. Supabase Storage Buckets
- **`media`:** Public read, `5,242,880` bytes (5 MB) limit, MIME allowlist: `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
- **`resumes`:** Public read, `10,485,760` bytes (10 MB) limit, MIME allowlist: `application/pdf`.