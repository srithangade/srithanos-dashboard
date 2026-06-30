# Phase 2 Manual Steps

Supabase env validation, Auth user creation, RLS behavior testing, sync dry-run, and smoke testing now pass. No secret values were printed or committed.

## Must do now

1. Complete the real browser login test:

```powershell
$env:SRITHANOS_DATA_SOURCE="supabase"
npm.cmd run dev -- --hostname 127.0.0.1 --port 3010
```

Open `http://127.0.0.1:3010/login`, request the login link for the configured Auth email, and finish the login from the email inbox.

2. After login, open:

```text
http://127.0.0.1:3010/cloud
http://127.0.0.1:3010/assistant/approvals
http://127.0.0.1:3010/system
```

Confirm the pages load under the authenticated session.

## Safe next step

The dry-run says it is safe to consider `sync:vault:apply`, but it must not be run unless Srithan explicitly approves that exact command.

## Still do not do yet

- Do not run `npm run sync:vault:apply` without explicit approval.
- Do not deploy.
- Do not merge PR #11.
- Do not connect OpenAI.
- Do not connect Gmail.
- Do not connect Calendar.
- Do not restore `_Quarantine` or `_Review`.
