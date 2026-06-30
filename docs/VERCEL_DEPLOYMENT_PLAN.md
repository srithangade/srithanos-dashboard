# Vercel Deployment Plan

Do not deploy this app publicly yet.

Minimum deployment requirements:

1. Supabase mode only. No hosted local filesystem reads.
2. Supabase Auth enforced on every private route.
3. RLS verified with real authenticated and anonymous sessions.
4. Vercel environment variables set without exposing service role keys to the browser.
5. No service role key used in pages, client components, middleware, or route handlers reachable by users.
6. Private deployment or additional auth gate enabled.
7. Vault data synced from a safe server-side source.
8. Approval queue tested before adding Gmail, Calendar, or AI actions.

The current dashboard remains a local command center until these are complete.
