# Supabase Auth/RLS Verification

## Goal

Verify that SrithanOS cloud data is private before syncing Obsidian data or hosting the dashboard.

## Current status

- Schema exists locally.
- Schema has not been applied.
- No rows have been synced.
- Auth is not implemented in the app.
- RLS policies need to be tested after schema apply.

## Step 1: Confirm project

Project:

```text
srithangade's Project
```

Ref:

```text
tfuwldozmyflrskvtawu
```

Srithan must confirm this is the correct project before schema apply.

## Step 2: Create or confirm Auth user

Create/sign in user for Srithan in Supabase Auth.

Required:

- user email
- `auth.users.id` UUID

## Step 3: Set local env

Add to `.env.local`:

```env
SRITHANOS_DATA_SOURCE=local-vault
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SRITHANOS_SUPABASE_USER_ID=
```

Rules:

- service role key stays local/server-only
- never expose service role key to browser
- never commit `.env.local`

## Step 4: Apply schema

Apply `supabase/schema.sql` only after Srithan approves.

## Step 5: Run Supabase advisors

After schema apply, run database/security advisors.

Record:

- warnings
- errors
- policy issues
- index suggestions
- unsafe grants

## Step 6: Test RLS with Srithan user

Verify authenticated Srithan user can:

- select own notes
- insert own notes
- update own notes
- delete own notes only where allowed
- select own clients
- select own leads
- select own projects
- select own evidence
- create own action approval requests
- read own action approval requests
- create audit logs

Verify Srithan user cannot:

- select another user's notes
- update another user's rows
- delete another user's rows
- delete audit logs
- access service role behavior

## Step 7: Test with second user

Create or simulate second test user.

Verify:

- user A cannot read user B rows
- user B cannot read user A rows
- policies isolate all user-owned tables

## Step 8: Sync dry run

Run:

```powershell
npm run sync:vault:dry
```

Check:

- no `_Quarantine`
- no `_Review`
- no `99 Archive`
- no `_System/Backups`
- no `_System/Codex Reports`
- no templates/examples
- no fake colleges
- no fake leads
- no fake audits

## Step 9: Sync apply

Only after dry run is reviewed:

```powershell
npm run sync:vault:apply
```

## Step 10: Cloud mode local test

Set:

```env
SRITHANOS_DATA_SOURCE=supabase
```

Run app locally.

Verify:

- dashboard loads
- only Srithan rows show
- no service key in client bundle
- no write actions appear
- local-vault mode still works

## Do not deploy until

- schema applied
- RLS tested
- auth implemented
- private routes protected
- data sync verified
- Vercel env vars configured
- no service role in frontend
- no public anonymous data access
