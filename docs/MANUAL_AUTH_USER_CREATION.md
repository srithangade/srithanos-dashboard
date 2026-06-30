# Manual Supabase Auth User Creation

The connector did not expose a safe Auth admin create/invite user tool in this session.

Manual steps:

1. Open the Supabase project `tfuwldozmyflrskvtawu`.
2. Go to Authentication, then Users.
3. Create or invite `srithan.gade@gmail.com`.
4. Copy the Auth user UUID.
5. Add it to `.env.local` as `SRITHANOS_SUPABASE_USER_ID`.

Do not paste the UUID into public docs if the repo visibility changes later. Do not run `npm run sync:vault:apply` until this ID is set and RLS has been verified.
