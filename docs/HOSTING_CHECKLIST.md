# Hosting Checklist

## Do not deploy publicly until

- Supabase schema applied
- Auth working
- RLS enabled and tested
- local vault data synced safely
- service role key only server-side
- environment variables set in Vercel
- no local filesystem dependency in hosted mode
- no private data accidentally public
- agent actions disabled or approval-only

## Vercel env vars

- `SRITHANOS_DATA_SOURCE=supabase`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` only if used server-side
- `OPENAI_API_KEY` later, server-side only

## Local env vars

- `SRITHANOS_DATA_SOURCE=local-vault`
- `OBSIDIAN_VAULT_PATH`
- `OBSIDIAN_VAULT_NAME`

## First safe hosted version

- read-only
- login required
- no agent actions
- no Gmail
- no Calendar
- no editing
