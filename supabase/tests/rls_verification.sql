-- ============================================================================
-- Phase 6: Database-Level Row Level Security Verification Script
-- Safe to run in Supabase SQL Editor (read-only assertions inside transaction)
-- ============================================================================

begin;
  set local role anon;

  select 'anon_published_projects_visible' as check_name, count(*) as row_count from public.projects
  union all
  select 'anon_draft_posts_hidden (expect 0)', count(*) from public.posts where status <> 'published'
  union all
  select 'anon_admin_users_hidden (expect 0)', count(*) from public.admin_users
  union all
  select 'anon_contact_messages_hidden (expect 0)', count(*) from public.contact_messages
  union all
  select 'anon_rate_limit_rpc_callable (expect 0 or 1)', case when public.is_contact_rate_limited('rls-probe-hash') then 1 else 0 end;
commit;