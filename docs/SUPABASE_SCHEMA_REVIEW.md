# Supabase Schema Review

## Status

Reviewed for readiness, not applied to Supabase.

The schema is a foundation for a private, authenticated dashboard. It is not a finished production migration system yet.

## What Looks Safe

- Every table enables row-level security.
- Policies are scoped to `authenticated`.
- No table grants or policies are given to `anon`.
- Owner-scoped policies use `auth.uid()` against `id` or `user_id`.
- Update policies include both `using` and `with check`.
- `profiles.id` references `auth.users(id)`.
- `notes` stores Obsidian markdown sync fields, including path, frontmatter, body, links, flags, and sync time.
- `clients`, `leads`, `projects`, and `evidence` are derived tables tied back to `notes`.
- `action_approvals`, `agent_runs`, and `audit_logs` exist for future agent safety.
- `audit_logs` has no client-side update or delete policy.
- `action_approvals` and `agent_runs` have no client-side delete policy.
- The schema comments warn that the service role key must not be used in frontend code.

## Changes Made During Review

- Added explicit `grant` statements for `authenticated` Data API access.
- Added `to authenticated` to RLS policies.
- Changed `auth.uid()` checks to `(select auth.uid())` in policy predicates.
- Removed client-side delete policies for `action_approvals` and `agent_runs`.
- Removed client-side update policy for `audit_logs`.

## Remaining Risks

- This file uses `create policy` statements, so it is best applied once to a fresh project. For iterative production work, convert it into timestamped migrations.
- The sync script can write with the service role key. Keep `SUPABASE_SERVICE_ROLE_KEY` only in `.env.local` or a private server environment.
- Synced note bodies may contain private information. Do not expose cloud mode without Auth and verified RLS.
- Rows synced with a null `user_id` will not be visible through normal authenticated RLS queries. Set `SRITHANOS_SUPABASE_USER_ID` before real sync.
- A real login/session flow still needs to be completed before hosted mode is useful.
- Supabase advisors have not been run because the schema was not applied.

## Fresh Project Application

The schema is suitable to review and apply to a fresh private Supabase project after the manual setup checklist is complete.

After applying, run Supabase advisors and verify:

- all tables have RLS enabled
- no `anon` table access is granted
- authenticated users can only read/write their own rows
- audit logs cannot be updated or deleted from the client
- service role writes work only from server/local scripts

## References

- Supabase Row Level Security docs: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase API security docs: https://supabase.com/docs/guides/api/securing-your-api
- Supabase changelog: https://supabase.com/changelog
