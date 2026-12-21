-- ============================================================================
-- Tanvir Hossain — Personal Developer Portfolio & CMS
-- Migration 0001: Initial Schema, Triggers, Indexes, RLS & Storage Buckets
-- ============================================================================

-- 1. Custom Enums
create type public.content_status as enum ('draft', 'published', 'archived');

-- 2. Shared Utility Trigger Functions
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.sync_published_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

-- ============================================================================
-- 3. Tables (Ordered by Foreign-Key Dependencies)
-- ============================================================================

-- 3.1 admin_users (Single-owner authorization registry)
create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null default 'owner' check (role = 'owner'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.2 media_assets (Centralized metadata for Supabase Storage objects)
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('media', 'resumes')),
  storage_path text not null unique,
  public_url text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt_text text not null default '',
  uploaded_by uuid references public.admin_users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.3 site_profile (Singleton row enforced via unique boolean constraint)
create table public.site_profile (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton = true),
  full_name text not null,
  display_name text not null,
  headline text not null,
  short_bio text not null,
  about_content_json jsonb,
  engineering_philosophy text,
  availability_status text not null default 'Open to opportunities',
  is_available boolean not null default true,
  public_email text,
  location text,
  social_links jsonb not null default '{}'::jsonb,
  profile_image_id uuid references public.media_assets (id) on delete set null,
  resume_asset_id uuid references public.media_assets (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.4 site_settings (Key-value JSONB settings for nav, footer, SEO defaults, toggles)
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.5 project_categories
create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.6 projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_description text not null,
  overview_json jsonb,
  problem_statement text,
  solution_summary text,
  architecture_notes text,
  features jsonb not null default '[]'::jsonb,
  challenges text,
  lessons_learned text,
  category_id uuid references public.project_categories (id) on delete set null,
  cover_image_id uuid references public.media_assets (id) on delete set null,
  github_url text,
  live_url text,
  project_stage text not null default 'completed'
    check (project_stage in ('in_progress', 'completed', 'maintained', 'archived')),
  status public.content_status not null default 'draft',
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  og_image_id uuid references public.media_assets (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.7 project_images (Gallery images per project)
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  media_asset_id uuid not null references public.media_assets (id) on delete cascade,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.8 technologies
create table public.technologies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  category text,
  icon_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.9 project_technologies (Many-to-many junction)
create table public.project_technologies (
  project_id uuid not null references public.projects (id) on delete cascade,
  technology_id uuid not null references public.technologies (id) on delete cascade,
  primary key (project_id, technology_id)
);

-- 3.10 categories (Blog article categories)
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.11 posts (Technical blog articles with Tiptap JSON content)
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  category_id uuid references public.categories (id) on delete set null,
  cover_image_id uuid references public.media_assets (id) on delete set null,
  status public.content_status not null default 'draft',
  is_featured boolean not null default false,
  reading_time_minutes integer not null default 1 check (reading_time_minutes >= 1),
  seo_title text,
  seo_description text,
  og_image_id uuid references public.media_assets (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.12 tags
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.13 post_tags (Many-to-many junction)
create table public.post_tags (
  post_id uuid not null references public.posts (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (post_id, tag_id)
);

-- 3.14 skill_groups
create table public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.15 skills
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.skill_groups (id) on delete cascade,
  name text not null,
  proficiency_label text not null
    check (proficiency_label in ('Learning', 'Familiar', 'Working Knowledge', 'Proficient')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, name)
);

-- 3.16 experiences (Employment, internship, leadership, milestones)
create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role_title text not null,
  type text not null check (type in ('employment', 'internship', 'leadership', 'milestone')),
  location text,
  display_period text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  summary text not null,
  highlights jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.17 education
create table public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  field_of_study text,
  location text,
  display_period text,
  start_date date,
  end_date date,
  summary text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.18 certifications
create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  display_period text,
  issue_date date,
  credential_id text,
  credential_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.19 contact_messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(sender_name) between 2 and 120),
  sender_email text not null check (char_length(sender_email) between 5 and 254),
  subject text not null check (char_length(subject) between 2 and 180),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. Indexes
-- ============================================================================
create index idx_admin_users_auth_active on public.admin_users (auth_user_id) where is_active = true;
create index idx_media_assets_bucket_created on public.media_assets (bucket, created_at desc);
create index idx_projects_status_featured_sort on public.projects (status, is_featured desc, sort_order asc);
create index idx_projects_category on public.projects (category_id);
create index idx_project_images_project_sort on public.project_images (project_id, sort_order asc);
create index idx_project_tech_tech on public.project_technologies (technology_id);
create index idx_posts_status_published on public.posts (status, published_at desc);
create index idx_posts_category on public.posts (category_id);
create index idx_post_tags_tag on public.post_tags (tag_id);
create index idx_skills_group_sort on public.skills (group_id, sort_order asc);
create index idx_experiences_pub_sort on public.experiences (is_published, sort_order asc);
create index idx_education_pub_sort on public.education (is_published, sort_order asc);
create index idx_certifications_pub_sort on public.certifications (is_published, sort_order asc);
create index idx_contact_messages_status_created on public.contact_messages (status, created_at desc);
create index idx_contact_messages_ip_created on public.contact_messages (ip_hash, created_at desc);

-- ============================================================================
-- 5. Triggers
-- ============================================================================
create trigger trg_admin_users_updated_at before update on public.admin_users for each row execute function public.set_updated_at();
create trigger trg_media_assets_updated_at before update on public.media_assets for each row execute function public.set_updated_at();
create trigger trg_site_profile_updated_at before update on public.site_profile for each row execute function public.set_updated_at();
create trigger trg_site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create trigger trg_project_categories_updated_at before update on public.project_categories for each row execute function public.set_updated_at();
create trigger trg_projects_updated_at before update on public.projects for each row execute function public.set_updated_at();
create trigger trg_projects_sync_published_at before insert or update on public.projects for each row execute function public.sync_published_at();
create trigger trg_project_images_updated_at before update on public.project_images for each row execute function public.set_updated_at();
create trigger trg_technologies_updated_at before update on public.technologies for each row execute function public.set_updated_at();
create trigger trg_categories_updated_at before update on public.categories for each row execute function public.set_updated_at();
create trigger trg_posts_updated_at before update on public.posts for each row execute function public.set_updated_at();
create trigger trg_posts_sync_published_at before insert or update on public.posts for each row execute function public.sync_published_at();
create trigger trg_tags_updated_at before update on public.tags for each row execute function public.set_updated_at();
create trigger trg_skill_groups_updated_at before update on public.skill_groups for each row execute function public.set_updated_at();
create trigger trg_skills_updated_at before update on public.skills for each row execute function public.set_updated_at();
create trigger trg_experiences_updated_at before update on public.experiences for each row execute function public.set_updated_at();
create trigger trg_education_updated_at before update on public.education for each row execute function public.set_updated_at();
create trigger trg_certifications_updated_at before update on public.certifications for each row execute function public.set_updated_at();
create trigger trg_contact_messages_updated_at before update on public.contact_messages for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. Security Helper Functions
-- ============================================================================

-- Checks whether current authenticated user is an active single-owner admin.
-- SECURITY DEFINER prevents RLS recursion when querying admin_users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.admin_users
    where auth_user_id = auth.uid()
      and is_active = true
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- Sliding-window rate-limit check for /api/contact (returns boolean only; leaks zero message rows).
create or replace function public.is_contact_rate_limited(
  p_ip_hash text,
  p_window_minutes integer default 15,
  p_max_count integer default 5
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(*) >= p_max_count
  from public.contact_messages
  where ip_hash = p_ip_hash
    and created_at >= (now() - make_interval(mins => p_window_minutes));
$$;

grant execute on function public.is_contact_rate_limited(text, integer, integer) to anon, authenticated;

-- ============================================================================
-- 7. Enable Row Level Security on ALL 19 Tables
-- ============================================================================
alter table public.admin_users enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_profile enable row level security;
alter table public.site_settings enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.technologies enable row level security;
alter table public.project_technologies enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;
alter table public.tags enable row level security;
alter table public.post_tags enable row level security;
alter table public.skill_groups enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.contact_messages enable row level security;

-- ============================================================================
-- 8. RLS Policies
-- ============================================================================

-- 8.1 admin_users: authenticated users can inspect ONLY their own row; mutations restricted to SQL/DB owner
create policy "admin_users_select_own"
  on public.admin_users for select
  to authenticated
  using (auth_user_id = auth.uid());

-- 8.2 Public read + Admin full access (config, taxonomy, media, skills)
create policy "media_assets_public_select" on public.media_assets for select to anon, authenticated using (true);
create policy "media_assets_admin_all" on public.media_assets for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "site_profile_public_select" on public.site_profile for select to anon, authenticated using (true);
create policy "site_profile_admin_all" on public.site_profile for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "site_settings_public_select" on public.site_settings for select to anon, authenticated using (true);
create policy "site_settings_admin_all" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "project_categories_public_select" on public.project_categories for select to anon, authenticated using (true);
create policy "project_categories_admin_all" on public.project_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "technologies_public_select" on public.technologies for select to anon, authenticated using (true);
create policy "technologies_admin_all" on public.technologies for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "categories_public_select" on public.categories for select to anon, authenticated using (true);
create policy "categories_admin_all" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "tags_public_select" on public.tags for select to anon, authenticated using (true);
create policy "tags_admin_all" on public.tags for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "skill_groups_public_select" on public.skill_groups for select to anon, authenticated using (true);
create policy "skill_groups_admin_all" on public.skill_groups for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "skills_public_select" on public.skills for select to anon, authenticated using (true);
create policy "skills_admin_all" on public.skills for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 8.3 Projects & child junction tables (published-only for public)
create policy "projects_public_select"
  on public.projects for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

create policy "projects_admin_all"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "project_images_public_select"
  on public.project_images for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_images.project_id and p.status = 'published'
    )
  );

create policy "project_images_admin_all"
  on public.project_images for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "project_technologies_public_select"
  on public.project_technologies for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_technologies.project_id and p.status = 'published'
    )
  );

create policy "project_technologies_admin_all"
  on public.project_technologies for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8.4 Posts & post_tags (published-only for public)
create policy "posts_public_select"
  on public.posts for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

create policy "posts_admin_all"
  on public.posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "post_tags_public_select"
  on public.post_tags for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.posts p
      where p.id = post_tags.post_id and p.status = 'published'
    )
  );

create policy "post_tags_admin_all"
  on public.post_tags for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8.5 Timeline entities (is_published = true for public)
create policy "experiences_public_select"
  on public.experiences for select
  to anon, authenticated
  using (is_published = true or public.is_admin());
create policy "experiences_admin_all"
  on public.experiences for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "education_public_select"
  on public.education for select
  to anon, authenticated
  using (is_published = true or public.is_admin());
create policy "education_admin_all"
  on public.education for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "certifications_public_select"
  on public.certifications for select
  to anon, authenticated
  using (is_published = true or public.is_admin());
create policy "certifications_admin_all"
  on public.certifications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8.6 contact_messages (public insert as unread only; admin read/update/delete)
create policy "contact_messages_public_insert"
  on public.contact_messages for insert
  to anon, authenticated
  with check (status = 'unread');

create policy "contact_messages_admin_select"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

create policy "contact_messages_admin_update"
  on public.contact_messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "contact_messages_admin_delete"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 9. Supabase Storage Buckets & Policies
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('resumes', 'resumes', true, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy "portfolio_storage_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('media', 'resumes'));

create policy "portfolio_storage_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('media', 'resumes') and public.is_admin());

create policy "portfolio_storage_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('media', 'resumes') and public.is_admin())
  with check (bucket_id in ('media', 'resumes') and public.is_admin());

create policy "portfolio_storage_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('media', 'resumes') and public.is_admin());