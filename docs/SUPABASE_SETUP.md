# Supabase Setup

## Status

Supabase support is prepared but not activated.

The dashboard should stay in local mode until Auth, RLS, and private hosting are verified.

## Existing Project

The connected Supabase account currently shows one active project:

- Name: `srithangade's Project`
- Ref: `tfuwldozmyflrskvtawu`
- Region: `us-east-2`

No schema was applied during the readiness check.

## Environment Variables

Keep real values only in `.env.local`.

```env
SRITHANOS_DATA_SOURCE="local-vault"
OBSIDIAN_VAULT_PATH="C:/Users/srith/OneDrive/Srithan's vault/Srithan's vault"
OBSIDIAN_VAULT_NAME="Set this to your real Obsidian vault name"
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
SRITHANOS_SUPABASE_USER_ID=""
```

Rules:

- `NEXT_PUBLIC_SUPABASE_URL` can be public.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` can be used by browser clients but still must be treated carefully.
- `SUPABASE_SERVICE_ROLE_KEY` is server/local-only and must never be committed or exposed to the browser.
- `SRITHANOS_SUPABASE_USER_ID` should be the Auth user id for Srithan before real sync.

## Setup Order

1. Confirm the Supabase project is private and intended for SrithanOS.
2. Create or confirm Srithan's Auth user.
3. Copy the Auth user id into `SRITHANOS_SUPABASE_USER_ID` in `.env.local`.
4. Review `supabase/schema.sql`.
5. Apply the schema in the Supabase SQL editor or with the Supabase CLI.
6. Run Supabase advisors.
7. Run local dry-run sync.
8. Only then run apply sync.

## Commands

Dry-run sync:

```powershell
npm run sync:vault:dry
```

Apply sync:

```powershell
npm run sync:vault:apply
```

Cloud-mode local test:

```powershell
$env:SRITHANOS_DATA_SOURCE="supabase"
npm run dev -- --hostname 127.0.0.1 --port 3100
```

## Hard Blocks Before Public Hosting

- Login must be real.
- RLS must be tested with at least two users.
- Hosted app must not read a local filesystem path.
- Service role key must never be available to client components.
- Agent actions must remain approval-only.
- Gmail, Calendar, OpenAI, and automation writes must stay disabled until the approval system is implemented.
