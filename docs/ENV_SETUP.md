# Environment Setup

## Local mode

Required:

```env
OBSIDIAN_VAULT_PATH=
OBSIDIAN_VAULT_NAME=
SRITHANOS_DATA_SOURCE=local-vault
```

## Supabase mode

Required:

```env
SRITHANOS_DATA_SOURCE=supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SRITHANOS_SUPABASE_USER_ID=
```

## Where to find values

`NEXT_PUBLIC_SUPABASE_URL`:

Supabase project settings/API.

`NEXT_PUBLIC_SUPABASE_ANON_KEY`:

Supabase project settings/API.

`SUPABASE_SERVICE_ROLE_KEY`:

Supabase project settings/API.

Local/server only.

Never expose in frontend.

Never commit.

`SRITHANOS_SUPABASE_USER_ID`:

Supabase Auth user UUID for Srithan.

## Safety rules

- `.env.local` must stay ignored.
- service role key must never be used in client components.
- service role key must never be committed.
- cloud sync should use dry-run first.
- schema apply requires explicit approval.
- sync apply requires explicit approval.
