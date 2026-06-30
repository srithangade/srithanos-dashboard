# Phase 2 Manual Steps

The local `.env.local` file is still missing required Supabase keys, and the values pasted into chat appeared duplicated or malformed. I did not copy malformed secret strings into shell commands or commit history.

## Must do now

1. Open the local file `.env.local`.
2. Set these values with one clean value each:

```env
SRITHANOS_AUTH_EMAIL="srithan.gade@gmail.com"
NEXT_PUBLIC_SUPABASE_URL="https://tfuwldozmyflrskvtawu.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="paste one clean anon/publishable key"
SUPABASE_SERVICE_ROLE_KEY="paste one clean service role key"
SRITHANOS_SUPABASE_USER_ID=""
```

3. Run:

```powershell
npm.cmd run supabase:ensure-user
```

This will create or find the Auth user and write `SRITHANOS_SUPABASE_USER_ID` to `.env.local`.

## Should do next

Run:

```powershell
npm.cmd run test:rls
npm.cmd run sync:vault:dry
```

Do not run `npm run sync:vault:apply`.

## Later

After Auth user creation and RLS behavior testing, rotate the service role key in Supabase if you consider the pasted chat copy exposed. Put only the rotated key in `.env.local`.
