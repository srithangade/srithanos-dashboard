# GitHub + Supabase Readiness Report

## A. Verdict

Safe to commit locally.

Do not push publicly. This is safe to push only after a private GitHub repository is created or confirmed and Srithan intentionally adds the private remote.

## B. Git Status

- Local git repository initialized.
- Default branch set to `main`.
- Required `.gitignore` baseline is present.
- `.env.local` is ignored.
- `.next` is ignored.
- `node_modules` is ignored.
- No GitHub remote was configured.
- No GitHub push was performed.

## C. Secrets Scan

Result: no actual secrets found.

The scan found only placeholders, env variable names, documentation text, and test strings for:

- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`
- `service_role`
- `secret`

`.env.local` was inspected and contains blank Supabase values:

- `NEXT_PUBLIC_SUPABASE_URL=""`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=""`
- `SUPABASE_SERVICE_ROLE_KEY=""`

## D. GitHub Readiness

GitHub connector was used read-only.

Accessible account: `srithangade`.

No existing repository named `srithanos-dashboard` was found in the accessible repository list.

Recommended repository:

- Name: `srithanos-dashboard`
- Visibility: private
- Default branch: `main`

Created docs:

- `docs/GITHUB_SETUP.md`

Local commit message:

```text
initial SrithanOS dashboard foundation
```

## E. Supabase Project Status

Supabase connector was used read-only.

One active project was visible:

- Name: `srithangade's Project`
- Ref: `tfuwldozmyflrskvtawu`
- Region: `us-east-2`
- Postgres: `17.6.1.127`

No schema was applied.

No Supabase writes were performed.

## F. Supabase Schema Review

Reviewed file:

```text
supabase/schema.sql
```

Status: acceptable foundation for a fresh private project after manual review.

Changes made:

- Added explicit `grant` statements for `authenticated` Data API access.
- Added `to authenticated` to RLS policies.
- Changed policy predicates to use `(select auth.uid())`.
- Removed client-side delete policies for `action_approvals`.
- Removed client-side delete policies for `agent_runs`.
- Removed client-side update policy for `audit_logs`.
- Kept `audit_logs` append-only from the client perspective.

Safety checks:

- RLS enabled on all tables.
- No table grants to `anon`.
- No policies scoped to `anon`.
- Own-row checks exist on user-owned tables.
- Update policies include `with check`.
- `profiles.id` references `auth.users(id)`.
- Service role key is documented as server/local-only.

Created docs:

- `docs/SUPABASE_SCHEMA_REVIEW.md`
- `docs/SUPABASE_SETUP.md`

## G. Supabase Risks

- Schema has not been applied or advisor-checked in Supabase.
- The schema is a fresh-project SQL file, not a full migration history.
- `SRITHANOS_SUPABASE_USER_ID` must be set before real sync or synced rows may not be visible to authenticated RLS reads.
- Synced note bodies may contain private Obsidian data.
- Cloud mode still needs real Auth before hosting.
- Service role key must never enter client components or public env vars.

## H. Tests And Build

`npm install`:

- Direct `npm install` was blocked by PowerShell execution policy for `npm.ps1`.
- `npm.cmd install` worked.
- Result: up to date, 421 packages audited.
- NPM reported 2 moderate vulnerabilities in Next's nested PostCSS dependency.
- No automatic audit fix was run because npm suggested `--force`.

`npm run lint`:

- Passed via `npm.cmd run lint`.

`npm run test`:

- Passed via `npm.cmd run test`.
- 5 test files passed.
- 22 tests passed.

`npm run build`:

- Passed via `npm.cmd run build`.
- Next.js version reported by build: `15.5.19`.
- Dynamic routes built successfully.

## I. Runtime Smoke Test

Dev server test:

- Ran on `http://127.0.0.1:3100`.
- Stopped after test.

Routes tested:

- `/` 200
- `/today` 200
- `/actions` 200
- `/clients` 200
- `/leads` 200
- `/outreach` 200
- `/projects` 200
- `/college` 200
- `/proof` 200
- `/assistant` 200
- `/assistant/approvals` 200
- `/notes` 200
- `/system` 200
- `/login` 200

Unsafe note routes tested:

- `/note/..%2F.env.local` returned 404
- `/note/C:%5CUsers%5Csrith%5Csecret.md` returned 404
- `/note/not-markdown.txt` returned 404

Ports `3000`, `3100`, and `3101` were clear after testing.

## J. Cloud Mode Test

Cloud-mode setup test:

- Ran with `SRITHANOS_DATA_SOURCE=supabase`.
- Supabase env vars stayed blank.
- `/` returned 200 and showed setup state.
- `/system` returned 200 and showed setup state.
- No Supabase writes were performed.
- Server stopped after test.

## K. Sync Dry-Run

Command:

```powershell
npm.cmd run sync:vault:dry
```

Result:

```text
Supabase sync is not configured.
Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
Dry run exited without writing.
```

This is the correct safe behavior while Supabase keys are blank.

## L. Obsidian Link Check

Obsidian URI generation uses `OBSIDIAN_VAULT_NAME`, not the dashboard display name.

Covered by tests:

- `test/obsidianLinks.test.ts`

Example expected form:

```text
obsidian://open?vault=<encoded OBSIDIAN_VAULT_NAME>&file=<encoded relative path>
```

## M. Manual Steps For Srithan

1. Create a private GitHub repo named `srithanos-dashboard`.
2. Add the private remote locally.
3. Push `main` only after confirming the remote is private.
4. In Supabase, confirm the intended project.
5. Create or confirm Srithan's Supabase Auth user.
6. Put the Auth user id in `SRITHANOS_SUPABASE_USER_ID`.
7. Apply `supabase/schema.sql` only after review.
8. Run Supabase advisors after applying the schema.
9. Run `npm run sync:vault:dry`.
10. Run `npm run sync:vault:apply` only when ready to write.
11. Test RLS with at least two users before hosting.
12. Do not publicly deploy until Auth, RLS, and private data boundaries are verified.

## N. Recommended Next Prompt

```text
Create the private GitHub repo and push the local SrithanOS dashboard only after confirming the remote is private. Then prepare a Supabase Auth/RLS verification checklist without applying the schema yet.
```
