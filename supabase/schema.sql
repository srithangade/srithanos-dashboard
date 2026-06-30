-- SrithanOS cloud foundation schema.
-- For production, review RLS before public deployment.
-- Do not use the service role key in frontend code.
-- This schema grants Data API access only to authenticated users.
-- RLS policies still enforce per-user row ownership.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.notes (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text,
  file_path text,
  folder text,
  type text,
  status text,
  priority text,
  next_action text,
  deadline date null,
  next_followup date null,
  created_date date null,
  updated_date date null,
  tags text[],
  excerpt text,
  body text,
  raw_frontmatter jsonb,
  links text[],
  source text default 'obsidian',
  is_active boolean default true,
  is_quarantined boolean default false,
  is_review boolean default false,
  synced_at timestamptz default now()
);

create table if not exists public.clients (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  note_id text references public.notes(id) on delete set null,
  business text,
  location text,
  service text,
  monthly_value numeric null,
  one_time_value numeric null,
  delivery_status text,
  next_action text,
  next_followup date null,
  confirmed boolean default false,
  synced_at timestamptz default now()
);

create table if not exists public.leads (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  note_id text references public.notes(id) on delete set null,
  business text,
  industry text,
  location text,
  website text,
  score numeric null,
  outreach_status text,
  reply_status text,
  next_action text,
  next_followup date null,
  confirmed boolean default false,
  synced_at timestamptz default now()
);

create table if not exists public.projects (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  note_id text references public.notes(id) on delete set null,
  area text,
  current_phase text,
  next_milestone text,
  blocked_reason text,
  next_action text,
  synced_at timestamptz default now()
);

create table if not exists public.evidence (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  note_id text references public.notes(id) on delete set null,
  claim text,
  evidence_status text,
  source text,
  confidence text,
  next_action text,
  confirmed boolean default false,
  synced_at timestamptz default now()
);

create table if not exists public.action_approvals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text,
  description text,
  action_type text,
  status text default 'pending',
  risk_level text default 'medium',
  related_note_id text,
  payload jsonb,
  created_at timestamptz default now(),
  approved_at timestamptz null,
  rejected_at timestamptz null,
  executed_at timestamptz null
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  mode text,
  status text,
  input text,
  output text,
  tool_calls jsonb,
  created_at timestamptz default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  event_type text,
  description text,
  metadata jsonb,
  created_at timestamptz default now()
);

create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists notes_visible_user_id_idx on public.notes(user_id, is_active, is_quarantined, is_review, file_path);
create index if not exists clients_user_id_idx on public.clients(user_id);
create index if not exists clients_note_id_idx on public.clients(note_id);
create index if not exists leads_user_id_idx on public.leads(user_id);
create index if not exists leads_note_id_idx on public.leads(note_id);
create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists projects_note_id_idx on public.projects(note_id);
create index if not exists evidence_user_id_idx on public.evidence(user_id);
create index if not exists evidence_note_id_idx on public.evidence(note_id);
create index if not exists action_approvals_user_id_idx on public.action_approvals(user_id);
create index if not exists agent_runs_user_id_idx on public.agent_runs(user_id);
create index if not exists audit_logs_user_id_idx on public.audit_logs(user_id);

alter table public.profiles enable row level security;
alter table public.notes enable row level security;
alter table public.clients enable row level security;
alter table public.leads enable row level security;
alter table public.projects enable row level security;
alter table public.evidence enable row level security;
alter table public.action_approvals enable row level security;
alter table public.agent_runs enable row level security;
alter table public.audit_logs enable row level security;

grant usage on schema public to authenticated;
grant usage on schema public to service_role;
revoke all on schema public from anon;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.notes to authenticated;
grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.evidence to authenticated;
grant select, insert, update on public.action_approvals to authenticated;
grant select, insert, update on public.agent_runs to authenticated;
grant select, insert on public.audit_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant select, insert, update, delete on public.profiles to service_role;
grant select, insert, update, delete on public.notes to service_role;
grant select, insert, update, delete on public.clients to service_role;
grant select, insert, update, delete on public.leads to service_role;
grant select, insert, update, delete on public.projects to service_role;
grant select, insert, update, delete on public.evidence to service_role;
grant select, insert, update on public.action_approvals to service_role;
grant select, insert, update on public.agent_runs to service_role;
grant select, insert on public.audit_logs to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke all on public.profiles from anon;
revoke all on public.notes from anon;
revoke all on public.clients from anon;
revoke all on public.leads from anon;
revoke all on public.projects from anon;
revoke all on public.evidence from anon;
revoke all on public.action_approvals from anon;
revoke all on public.agent_runs from anon;
revoke all on public.audit_logs from anon;
revoke usage, select on all sequences in schema public from anon;

alter default privileges for role postgres in schema public revoke select, insert, update, delete on tables from anon;
alter default privileges for role postgres in schema public revoke execute on functions from anon;
alter default privileges for role postgres in schema public revoke usage, select on sequences from anon;

create policy "profiles select own rows" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles insert own rows" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles update own rows" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles delete own rows" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

create policy "notes select own rows" on public.notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "notes insert own rows" on public.notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notes update own rows" on public.notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notes delete own rows" on public.notes for delete to authenticated using ((select auth.uid()) = user_id);

create policy "clients select own rows" on public.clients for select to authenticated using ((select auth.uid()) = user_id);
create policy "clients insert own rows" on public.clients for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "clients update own rows" on public.clients for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "clients delete own rows" on public.clients for delete to authenticated using ((select auth.uid()) = user_id);

create policy "leads select own rows" on public.leads for select to authenticated using ((select auth.uid()) = user_id);
create policy "leads insert own rows" on public.leads for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "leads update own rows" on public.leads for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "leads delete own rows" on public.leads for delete to authenticated using ((select auth.uid()) = user_id);

create policy "projects select own rows" on public.projects for select to authenticated using ((select auth.uid()) = user_id);
create policy "projects insert own rows" on public.projects for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "projects update own rows" on public.projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "projects delete own rows" on public.projects for delete to authenticated using ((select auth.uid()) = user_id);

create policy "evidence select own rows" on public.evidence for select to authenticated using ((select auth.uid()) = user_id);
create policy "evidence insert own rows" on public.evidence for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "evidence update own rows" on public.evidence for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "evidence delete own rows" on public.evidence for delete to authenticated using ((select auth.uid()) = user_id);

create policy "action approvals select own rows" on public.action_approvals for select to authenticated using ((select auth.uid()) = user_id);
create policy "action approvals insert own rows" on public.action_approvals for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "action approvals update own rows" on public.action_approvals for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- No client-side delete policy for action_approvals. Approval records are part of the safety trail.

create policy "agent runs select own rows" on public.agent_runs for select to authenticated using ((select auth.uid()) = user_id);
create policy "agent runs insert own rows" on public.agent_runs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "agent runs update own rows" on public.agent_runs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- No client-side delete policy for agent_runs. Run history should stay reviewable.

create policy "audit logs select own rows" on public.audit_logs for select to authenticated using ((select auth.uid()) = user_id);
create policy "audit logs insert own rows" on public.audit_logs for insert to authenticated with check ((select auth.uid()) = user_id);
-- No client-side update or delete policy for audit_logs. Audit records should be append-only from the app perspective.
