# Manual Supabase Key Setup

The connector returned the project URL, but publishable key retrieval failed and no service role key retrieval tool was available.

Add keys only to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL="https://tfuwldozmyflrskvtawu.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="paste publishable anon key here"
SUPABASE_SERVICE_ROLE_KEY="paste service role key here only if doing local sync work"
```

Rules:

- Never commit `.env.local`.
- Never print key values in Codex output.
- Never use the service role key in client components.
- Keep `SRITHANOS_DATA_SOURCE="local-vault"` until Auth login and RLS reads are confirmed.
