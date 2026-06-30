# Supabase Auth User Checklist

## Goal

Create or confirm the one Srithan Auth user before syncing data.

## Required before schema sync

- Supabase project confirmed.
- Auth user created or confirmed.
- User UUID copied.
- `SRITHANOS_SUPABASE_USER_ID` added to `.env.local`.
- Auth email confirmed if using email login.
- No fake/test user used for production sync.

## Manual steps

1. Open Supabase dashboard.
2. Open project:
   `tfuwldozmyflrskvtawu`
3. Go to Authentication.
4. Create or confirm Srithan user.
5. Copy the Auth user UUID.
6. Add to `.env.local`:

```env
SRITHANOS_SUPABASE_USER_ID="<uuid>"
```

## Warning

Do not sync notes without this value.

Rows must be owned by Srithan's Auth `user_id` for RLS to work.
