# SrithanOS Dashboard

Friendly, read-only personal OS dashboard for Srithan's Obsidian vault.

The current stable mode is local vault mode. Cloud/Supabase mode now has an Auth foundation behind a feature flag, but it is not public-deploy safe yet.

## Safety rules

- Obsidian remains the source of truth in local mode.
- The app does not write to markdown.
- The app does not send email.
- The app does not book calendar events.
- The app does not call AI models.
- The app does not restore quarantined notes.
- Do not deploy publicly until Auth, RLS, and hosted data access are verified.
- Do not deploy publicly without auth and without moving data to Supabase, GitHub sync, Drive sync, or another safe server-side source.

## Local mode

Use local mode for the current dashboard.

`.env.local`:

```env
SRITHANOS_DATA_SOURCE="local-vault"
OBSIDIAN_VAULT_PATH="C:/Users/srith/OneDrive/Srithan's vault/Srithan's vault"
OBSIDIAN_VAULT_NAME="Set this to your real Obsidian vault name"
SRITHANOS_AUTH_EMAIL="srithan.gade@gmail.com"
SRITHANOS_SUPABASE_USER_ID=""
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
```

`OBSIDIAN_VAULT_NAME` must match the real Obsidian vault name because it is used in `obsidian://open?vault=<vaultName>&file=<relativePath>` links.

Run:

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:3000`.

## Cloud mode

Cloud mode is experimental.

```env
SRITHANOS_DATA_SOURCE="supabase"
SRITHANOS_AUTH_EMAIL="srithan.gade@gmail.com"
SRITHANOS_SUPABASE_USER_ID=""
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
```

If Supabase env vars are missing, the app shows setup state instead of crashing.

Supabase mode requires login through Supabase Auth. The publishable key belongs in `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the service role key is server-only and is only for local sync apply work.

Do not use cloud mode publicly until:

- Supabase schema is applied
- Supabase Auth works
- RLS policies are tested
- the app is private
- service role key is server-only
- no local filesystem dependency remains in hosted mode

## Tests

Run once:

```powershell
npm run test
```

Watch mode:

```powershell
npm run test:watch
```

Full local QA:

```powershell
npm run lint
npm run test
npm run build
```

## Supabase schema

Schema file:

```text
supabase/schema.sql
```

Apply it in the Supabase SQL editor or with the Supabase CLI after creating a private project.

Review RLS before public deployment.

## Vault sync

Dry run:

```powershell
npm run sync:vault:dry
```

Apply:

```powershell
npm run sync:vault:apply
```

Dry run is the default and writes nothing. The sync script requires:

- `OBSIDIAN_VAULT_PATH`
- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only for apply mode
- `SRITHANOS_SUPABASE_USER_ID` for apply mode

It skips quarantine, review, backups, Codex reports, archive folders, and template examples. It also writes `reports/sync-dry-run-latest.md` and blocks apply if `_Quarantine` or `_Review` paths are ever present in the sync plan.

## Routes

- `/` Home
- `/today`
- `/actions`
- `/clients`
- `/leads`
- `/outreach`
- `/projects`
- `/college`
- `/proof`
- `/assistant`
- `/assistant/approvals`
- `/cloud`
- `/manual-steps`
- `/login`
- `/notes`
- `/note/[...path]`
- `/system`

## Current limitations

- Supabase login foundation exists, but Auth user/key setup may still be manual
- no public hosted deployment yet
- no Gmail
- no Calendar
- no AI calls
- no editing
- no automatic sync
- no agent execution

See:

- `docs/CLOUD_PLAN.md`
- `docs/AUTH_PLAN.md`
- `docs/HOSTING_CHECKLIST.md`
- `docs/ENV_SETUP.md`
- `docs/GITHUB_SETUP.md`
- `docs/SUPABASE_SETUP.md`
- `docs/SUPABASE_SCHEMA_REVIEW.md`
- `docs/SUPABASE_AUTH_RLS_VERIFICATION.md`
- `docs/SUPABASE_AUTH_USER_CHECKLIST.md`
- `docs/SCHEMA_APPLY_RUNBOOK.md`
- `docs/RLS_TEST_PLAN.md`
- `docs/NEXT_MANUAL_STEPS.md`
- `docs/AGENTIC_OS_PLAN.md`
- `docs/APPROVAL_SYSTEM.md`
- `docs/MANUAL_AUTH_USER_CREATION.md`
- `docs/MANUAL_SUPABASE_KEYS.md`
- `docs/AGENT_APPROVAL_ROADMAP.md`
- `docs/VERCEL_DEPLOYMENT_PLAN.md`
