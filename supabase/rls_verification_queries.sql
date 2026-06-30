-- SrithanOS RLS verification queries.
-- Read-only checks for after supabase/schema.sql is applied.
-- Do not run sync writes until these checks pass.

-- 1. Check tables exist.
with expected(table_name) as (
  values
    ('profiles'),
    ('notes'),
    ('clients'),
    ('leads'),
    ('projects'),
    ('evidence'),
    ('action_approvals'),
    ('agent_runs'),
    ('audit_logs')
)
select
  expected.table_name,
  tables.table_name is not null as exists
from expected
left join information_schema.tables tables
  on tables.table_schema = 'public'
  and tables.table_name = expected.table_name
order by expected.table_name;

-- 2. Check RLS enabled.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in ('profiles', 'notes', 'clients', 'leads', 'projects', 'evidence', 'action_approvals', 'agent_runs', 'audit_logs')
order by c.relname;

-- 3. Check policies exist.
select
  schemaname,
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'notes', 'clients', 'leads', 'projects', 'evidence', 'action_approvals', 'agent_runs', 'audit_logs')
order by tablename, policyname;

-- 4. Check no anon table grants. Expected result: zero rows.
select
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee = 'anon'
  and table_name in ('profiles', 'notes', 'clients', 'leads', 'projects', 'evidence', 'action_approvals', 'agent_runs', 'audit_logs')
order by table_name, privilege_type;

-- 5. Check authenticated grants.
select
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee = 'authenticated'
  and table_name in ('profiles', 'notes', 'clients', 'leads', 'projects', 'evidence', 'action_approvals', 'agent_runs', 'audit_logs')
order by table_name, privilege_type;

-- 6. Check audit_logs has no client update/delete policy. Expected result: zero rows.
select
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'audit_logs'
  and cmd in ('UPDATE', 'DELETE');

-- 7. Check action_approvals has no client delete policy. Expected result: zero rows.
select
  tablename,
  policyname,
  cmd,
  roles,
  qual
from pg_policies
where schemaname = 'public'
  and tablename = 'action_approvals'
  and cmd = 'DELETE';

-- 8. Check agent_runs has no client delete policy. Expected result: zero rows.
select
  tablename,
  policyname,
  cmd,
  roles,
  qual
from pg_policies
where schemaname = 'public'
  and tablename = 'agent_runs'
  and cmd = 'DELETE';

-- 9. Check policies use auth.uid() or equivalent own-row checks.
-- Expected result: zero rows, except any intentionally non-user-owned policy reviewed manually.
select
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'notes', 'clients', 'leads', 'projects', 'evidence', 'action_approvals', 'agent_runs', 'audit_logs')
  and coalesce(qual, '') not ilike '%auth.uid%'
  and coalesce(with_check, '') not ilike '%auth.uid%';

-- 10. Check notes table has user_id.
select
  table_schema,
  table_name,
  column_name,
  data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'notes'
  and column_name = 'user_id';

-- 11. Check user-owned tables have user_id.
with expected(table_name) as (
  values
    ('notes'),
    ('clients'),
    ('leads'),
    ('projects'),
    ('evidence'),
    ('action_approvals'),
    ('agent_runs'),
    ('audit_logs')
)
select
  expected.table_name,
  columns.column_name is not null as has_user_id
from expected
left join information_schema.columns columns
  on columns.table_schema = 'public'
  and columns.table_name = expected.table_name
  and columns.column_name = 'user_id'
order by expected.table_name;

-- 12. Check indexes needed for user_id columns.
with expected(table_name) as (
  values
    ('notes'),
    ('clients'),
    ('leads'),
    ('projects'),
    ('evidence'),
    ('action_approvals'),
    ('agent_runs'),
    ('audit_logs')
)
select
  expected.table_name,
  exists (
    select 1
    from pg_indexes indexes
    where indexes.schemaname = 'public'
      and indexes.tablename = expected.table_name
      and indexes.indexdef ilike '%(user_id%'
  ) as has_user_id_index
from expected
order by expected.table_name;
