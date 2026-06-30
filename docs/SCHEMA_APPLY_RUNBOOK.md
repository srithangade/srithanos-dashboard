# Schema Apply Runbook

## Goal

Apply `supabase/schema.sql` safely after explicit approval.

## Do not continue unless

Srithan explicitly says:

```text
APPROVE_SCHEMA_APPLY
```

## Pre-checks

- GitHub repo is private.
- Secrets scan clean.
- `.env.local` ignored.
- Supabase project confirmed.
- Auth user exists.
- `SRITHANOS_SUPABASE_USER_ID` known.
- `schema.sql` reviewed.
- no production data will be overwritten.

## Apply options

### Option A: Supabase SQL Editor

1. Open Supabase SQL Editor.
2. Paste `supabase/schema.sql`.
3. Run.
4. Save output.

### Option B: Supabase CLI if configured

The Supabase CLI is not currently available on this machine.

After installing and linking the CLI, discover the current commands first:

```powershell
supabase --help
supabase db --help
```

Do not assume CLI command syntax without checking installed CLI help.

## After apply

1. Run Supabase advisors.
2. Run RLS verification queries.
3. Run local app in supabase mode.
4. Run sync dry-run.
5. Review output.
6. Run sync apply only after approval.

## Rollback

For fresh project only:

- Drop created tables if needed.
- Do not use rollback blindly if data exists.
