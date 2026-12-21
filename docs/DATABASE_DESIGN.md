# Database Design

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    admin_users {
        uuid id PK
        uuid auth_user_id UK
        text email UK
        text role
        boolean is_active
    }
    media_assets {
        uuid id PK
        text bucket
        text storage_path UK
        text public_url
        text mime_type
        bigint file_size
        text alt_text
        uuid uploaded_by FK
    }
    site_profile {
        uuid id PK
        boolean singleton UK
        text full_name
        text display_name
        text headline
        uuid profile_image_id FK
        uuid resume_asset_id FK
    }
    site_settings {
        uuid id PK
        text key UK
        jsonb value
    }
    project_categories {
        uuid id PK
        text name UK
        text slug UK
        int sort_order
    }
    projects {
        uuid id PK
        text title
        text slug UK
        uuid category_id FK
        uuid cover_image_id FK
        uuid og_image_id FK
        content_status status
        boolean is_featured
        int sort_order
        timestamptz published_at
    }
    project_images {
        uuid id PK
        uuid project_id FK
        uuid media_asset_id FK
        text caption
        int sort_order
    }
    technologies {
        uuid id PK
        text name UK
        text slug UK
        text category
    }
    project_technologies {
        uuid project_id PK,FK
        uuid technology_id PK,FK
    }
    categories {
        uuid id PK
        text name UK
        text slug UK
    }
    posts {
        uuid id PK
        text title
        text slug UK
        uuid category_id FK
        uuid cover_image_id FK
        uuid og_image_id FK
        jsonb content_json
        content_status status
        int reading_time_minutes
        timestamptz published_at
    }
    tags {
        uuid id PK
        text name UK
        text slug UK
    }
    post_tags {
        uuid post_id PK,FK
        uuid tag_id PK,FK
    }
    skill_groups {
        uuid id PK
        text name UK
        text slug UK
        int sort_order
    }
    skills {
        uuid id PK
        uuid group_id FK
        text name
        text proficiency_label
        boolean is_featured
        int sort_order
    }
    experiences {
        uuid id PK
        text organization
        text role_title
        text type
        text display_period
        date start_date
        date end_date
        boolean is_published
    }
    education {
        uuid id PK
        text institution
        text degree
        text display_period
        date start_date
        date end_date
        boolean is_published
    }
    certifications {
        uuid id PK
        text title
        text issuer
        text display_period
        date issue_date
        boolean is_published
    }
    contact_messages {
        uuid id PK
        text sender_name
        text sender_email
        text subject
        text message
        text status
        text ip_hash
    }

    admin_users ||--o{ media_assets : uploads
    media_assets ||--o{ site_profile : profile_and_resume
    project_categories ||--o{ projects : categorizes
    media_assets ||--o{ projects : cover_and_og
    projects ||--o{ project_images : gallery
    media_assets ||--o{ project_images : backs
    projects ||--o{ project_technologies : uses
    technologies ||--o{ project_technologies : linked_to
    categories ||--o{ posts : categorizes
    media_assets ||--o{ posts : cover_and_og
    posts ||--o{ post_tags : tagged_with
    tags ||--o{ post_tags : applied_to
    skill_groups ||--o{ skills : groups
```

## 2. Modeling Decisions
- **Normalization First:** Relationships are modeled using proper foreign keys and composite-key junction tables (`project_technologies`, `post_tags`) rather than comma-separated text columns.
- **Scoped JSONB:** Used strictly for structured rich-text documents (`posts.content_json`, `projects.overview_json`, `site_profile.about_content_json`), ordered bullet strings (`features`, `highlights`), social link maps, and `site_settings.value`.
- **Singleton Profile Constraint:** `site_profile` enforces exactly one row at the database layer using `singleton BOOLEAN NOT NULL DEFAULT true UNIQUE CHECK (singleton = true)`.
- **Flexible Yet Honest Timeline Dates:** `experiences`, `education`, and `certifications` pair nullable `DATE` columns with a nullable `display_period TEXT` column so year ranges (`2025–2026`) or editable placeholders never require invented dates.

## 3. Foreign-Key Cascading Rules
| Relationship | On Delete Behavior | Reason |
| :--- | :--- | :--- |
| `admin_users.auth_user_id -> auth.users(id)` | `CASCADE` | Removing the Auth account revokes CMS membership cleanly. |
| `projects.category_id`, `posts.category_id` | `SET NULL` | Deleting a category preserves articles and projects as uncategorized. |
| `cover_image_id`, `og_image_id`, `profile_image_id`, `resume_asset_id` | `SET NULL` | Prevents accidental content deletion; `deleteMediaAssetAction` additionally blocks deleting referenced assets in the UI. |
| `project_images`, `project_technologies`, `post_tags`, `skills` | `CASCADE` | Child junction and nested records clean up automatically with their parent. |

## 4. Triggers & Security Functions
- **`public.set_updated_at()`:** `BEFORE UPDATE` trigger keeping `updated_at` current on all 19 tables.
- **`public.sync_published_at()`:** `BEFORE INSERT OR UPDATE` trigger on `projects` and `posts` that automatically sets `published_at = now()` on first transition to `'published'`.
- **`public.is_admin()`:** `SECURITY DEFINER` (`SET search_path = public, auth`) function returning `true` only if `auth.uid()` matches an active row in `public.admin_users`. Avoids recursive RLS queries.
- **`public.is_contact_rate_limited(p_ip_hash, p_window_minutes, p_max_count)`:** `SECURITY DEFINER` boolean function enabling serverless IP rate limiting without granting `anon` read access to `contact_messages`.