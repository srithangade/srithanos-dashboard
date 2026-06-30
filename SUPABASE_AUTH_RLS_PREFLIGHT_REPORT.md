# Supabase Auth/RLS Preflight Report

## Verdict

blocked by missing Auth user

The Supabase project is confirmed and the local schema/preflight files are ready for manual review, but schema application should not happen until Srithan's Supabase Auth user exists and `SRITHANOS_SUPABASE_USER_ID` is set.

## Supabase project check

- project ref: `tfuwldozmyflrskvtawu`
- project health: `ACTIVE_HEALTHY`
- schema already applied: no
- auth user visible: yes, auth metadata could be queried
- Srithan user found: no, project currently has 0 Auth users
- writes performed: no

Additional project details:

- project name: `srithangade's Project`
- region: `us-east-2`
- database version: `17.6.1.127`
- postgres engine: `17`
- public tables found: none
- public table data found: none

## Env status

- `.env.local` present: yes
- Supabase URL set: no
- anon key set: no
- service role key set: no
- `SRITHANOS_SUPABASE_USER_ID` set: no
- secrets committed: no

## Files created

- `docs/ENV_SETUP.md`
- `docs/SUPABASE_AUTH_USER_CHECKLIST.md`
- `docs/SCHEMA_APPLY_RUNBOOK.md`
- `docs/RLS_TEST_PLAN.md`
- `supabase/rls_verification_queries.sql`
- `lib/supabase/syncSafety.ts`
- `test/supabasePreflight.test.ts`
- `SUPABASE_AUTH_RLS_PREFLIGHT_REPORT.md`

## Files updated

- `README.md`
- `supabase/schema.sql`
- `scripts/sync-vault-to-supabase.ts`
- `lib/data/supabaseSource.ts`

## Schema review result

The schema is still not applied.

Local schema changes made during preflight:

- added `user_id` indexes for user-owned tables
- added a compound notes visibility index for the dashboard query shape
- kept grants scoped to `authenticated`
- kept no table grants for `anon`
- kept RLS enabled on every SrithanOS table
- kept no client-side delete policy for `action_approvals`
- kept no client-side delete policy for `agent_runs`
- kept no client-side update/delete policy for `audit_logs`

Result:

The schema is suitable for manual approval review after the Auth user exists. Do not apply it yet.

## RLS verification files

- `supabase/rls_verification_queries.sql`
- `docs/RLS_TEST_PLAN.md`
- `docs/SUPABASE_AUTH_RLS_VERIFICATION.md`

The SQL verification file contains read-only checks for:

- table existence
- RLS enabled state
- policy presence
- no anon table grants
- authenticated grants
- no audit log update/delete policy
- no action approval delete policy
- no agent run delete policy
- own-row `auth.uid()` policy checks
- `user_id` columns
- `user_id` indexes

## Sync preflight result

Review result:

- dry-run is default
- `--apply` is required for writes
- `_Quarantine` is excluded
- `_Review` is excluded
- `99 Archive` is excluded
- `_System/Backups` is excluded
- `_System/Codex Reports` is excluded
- `11 Templates/Examples` is excluded
- service role key is used only in the sync script/server context
- `SRITHANOS_SUPABASE_USER_ID` is now required before apply writes
- dry-run output clearly exits without writing when Supabase env vars are blank

Dry-run output:

```text
Supabase sync is not configured.
Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
Dry run exited without writing.
```

## Supabase source preflight result

Review result:

- `lib/data/supabaseSource.ts` is server-only
- it handles missing env vars with setup state
- it does not write
- it filters to active, non-quarantine, non-review rows
- it returns setup state when Supabase is not configured
- it no longer chooses the service-role client for dashboard reads
- service role usage remains limited to server/local sync write code

## Test results

- lint: passed
- test: passed, 6 test files and 24 tests
- build: passed
- sync dry-run: passed safely and wrote nothing

## What Srithan must do manually

1. Confirm `tfuwldozmyflrskvtawu` is the correct Supabase project.
2. Open Supabase Authentication.
3. Create or confirm the real Srithan Auth user.
4. Copy the Auth user UUID.
5. Add `SRITHANOS_SUPABASE_USER_ID="<uuid>"` to `.env.local`.
6. Add `NEXT_PUBLIC_SUPABASE_URL` to `.env.local`.
7. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
8. Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` only.
9. Re-run `npm run sync:vault:dry`.
10. Approve schema application only by using the exact phrase below.

## Exact approval phrase for schema apply

```text
APPROVE_SCHEMA_APPLY
```

## What not to do yet

- Do not apply the schema.
- Do not run `sync:vault:apply`.
- Do not deploy.
- Do not connect OpenAI.
- Do not connect Gmail.
- Do not connect Calendar.
- Do not add agent execution.
- Do not expose secrets.
- Do not use service role key in frontend code.
- Do not sync `_Quarantine`.
- Do not sync `_Review`.
- Do not restore quarantined notes.

## Next recommended Codex prompt

```text
I confirmed the Supabase Auth user and added SRITHANOS_SUPABASE_USER_ID to .env.local. Re-run the Supabase Auth/RLS preflight and prepare schema application, but do not apply until I say APPROVE_SCHEMA_APPLY.
```
