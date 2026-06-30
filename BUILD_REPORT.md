# SrithanOS Dashboard Build Report

Date: 2026-06-30

## Verdict

Built a local-only, read-only Next.js dashboard at:

`C:\Users\srith\OneDrive\Srithan's vault\srithanos-dashboard`

The app reads the Obsidian vault from:

`C:\Users\srith\OneDrive\Srithan's vault\Srithan's vault`

Obsidian remains the source of truth. The dashboard has no write actions.

## What was created

- Next.js App Router + TypeScript + Tailwind app
- Manual shadcn-style UI primitives
- Shared sidebar/header shell
- Read-only dashboard routes:
  - `/`
  - `/today`
  - `/actions`
  - `/clients`
  - `/leads`
  - `/outreach`
  - `/projects`
  - `/college`
  - `/proof`
  - `/system`
  - `/notes`
  - `/note/[...path]`
- Server-only vault modules under `lib/vault/*`
- Safe markdown preview with raw HTML stripped
- Safe note route path handling
- README with local-only and public-deploy warnings
- `.env.example`
- `.env.local` for this machine

## Required test results

### npm install

Result: worked.

Command:

```powershell
npm.cmd install
```

Notes:

- Installed 369 packages.
- npm reported 2 moderate severity audit findings.
- I did not run `npm audit fix --force` because that can introduce breaking dependency changes.

### npm run build

Result: worked.

Command:

```powershell
npm.cmd run build
```

Build result:

- Next.js compiled successfully.
- TypeScript and route generation passed.
- All vault-reading app routes were dynamic server-rendered on demand.

### Missing env path build check

Result: worked.

I temporarily moved `.env.local` aside, cleared `OBSIDIAN_VAULT_PATH` and `OBSIDIAN_VAULT_NAME` for the build process, ran `npm.cmd run build`, and restored `.env.local`.

The build did not crash without the env file.

### npm run dev

Result: tested.

Command used:

```powershell
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

Dev server smoke-test results:

- `/` returned 200
- `/today` returned 200
- `/actions` returned 200
- `/clients` returned 200
- `/leads` returned 200
- `/outreach` returned 200
- `/projects` returned 200
- `/college` returned 200
- `/proof` returned 200
- `/system` returned 200
- `/notes` returned 200
- `/note/00%20Home/Morning%20Action%20Plan.md` returned 200

The dev server was stopped after testing. Port `3100` was confirmed free.

### Vault parsing

Result: worked.

Observed through the dev-rendered dashboard:

- 132 notes indexed.
- 0 markdown parse errors found in the currently scanned vault files.
- System page rendered without crashing.

Invalid frontmatter handling is implemented per file in `lib/vault/parseMarkdown.ts`: a parse error record is returned instead of crashing the app. No invalid-frontmatter files were present in the current indexed vault during the live parse.

### Obsidian links

Result: tested.

The rendered dashboard included Obsidian links using:

```env
OBSIDIAN_VAULT_NAME="Srithan's vault"
```

Verified pattern:

```text
obsidian://open?vault=Srithan's%20vault&file=...
```

### Safe note path checks

Result: tested.

Valid note preview:

- `/note/00%20Home/Morning%20Action%20Plan.md` returned 200

Unsafe/non-markdown paths:

- `/note/%2E%2E/package.md` returned 404
- `/note/C%3A%2FWindows%2Fwin.ini.md` returned 404
- `/note/00%20Home/Home.txt` returned 404

## Safety checks

- Filesystem code is isolated to server-only vault modules.
- `lib/vault/*` modules import `server-only`.
- Client-side components do not import `fs`.
- Pages that read vault data use `export const dynamic = "force-dynamic"`.
- Markdown preview does not use `dangerouslySetInnerHTML`.
- Dashboard cards use excerpts and properties, not full note bodies.
- Full note body is only shown on the local-only note preview page.
- No UI action writes to markdown.
- No UI action sends email.
- No UI action books calendar events.
- No UI action changes statuses.

## Known limitations

- This is not deployment-safe.
- There is no auth.
- There is no Supabase, GitHub sync, Drive sync, or remote data layer.
- There is no editing workflow.
- There is no Gmail, Calendar, or AI-agent integration.
- Search is simple server-side filtering, not a full index.
- Markdown rendering is intentionally conservative and strips raw HTML.
- npm audit currently reports 2 moderate dependency findings.

## Next recommended build step

Add a small local test suite for:

- parser fixtures with invalid frontmatter
- path traversal rejection
- note excerpt generation
- Obsidian URI encoding
- query grouping for clients, leads, projects, proof, and college

# Friendly OS Redesign Report

## Verdict

The dashboard has been redesigned from a developer-style vault viewer into a friendlier read-only personal OS. The main pages now prioritize what to do next, use plain English labels, hide debug details from Home, and separate real work records from workflow/tool notes.

## Main UX changes

- Home now starts with "Good morning, Srithan" and a single Next Best Action.
- Sidebar labels changed to normal-person terms: Potential Clients, Messages, Builds, Evidence, Ask SrithanOS, Settings & Health.
- Home no longer shows notes indexed, hidden/quarantined counts, parse errors, missing properties, or system warnings.
- Cards are larger, simpler, and use one primary Open button plus a smaller Open in Obsidian link.
- Raw excerpts now strip common wikilink syntax like `[[Home]]` into `Home`.
- Debug language moved to Settings & Health.

## Pages redesigned

- `/` Home: friendly OS screen with Next Best Action, six big tiles, Today Snapshot, end-of-day reminder, and trust reset banner.
- `/today`: daily planner with Top 3, Start Here, Money / School / Build work blocks, and end-of-day checklist.
- `/actions`: renamed in-page to Things To Do, grouped into Do first, Money, College, Build, Evidence, and Do not do yet.
- `/clients`: counts only real `type: client` notes and moves checklists/queues into Client tools.
- `/leads`: renamed Potential Clients and counts only real `type: lead` notes.
- `/outreach`: renamed Messages and only counts real outreach records.
- `/projects`: renamed Builds, features VenoxOS without duplicating it under other projects.
- `/college`: focuses on Common App Essay, confirmed schools, verified deadlines, and college tools.
- `/proof`: renamed Evidence and split into Safe to use, Needs proof, and Do not use yet.
- `/notes`: kept as raw note browser but marked as a power-user page.
- `/system`: renamed Settings & Health and now owns diagnostics, setup, hidden content, skipped folders, and parse errors.
- `/assistant`: added Ask SrithanOS placeholder with no AI calls.

## Counts fixed

- Real clients now means `type === "client"` only.
- Client tools are notes under `03 Clients` where `type !== "client"`.
- Real potential clients now means `type === "lead"` only.
- Lead tools are notes under `04 Leads` where `type !== "lead"`.
- Real messages now means `type === "outreach-draft"` or a real lead with outreach/reply/contact/follow-up fields.
- Actions now require `next_action` plus urgent/high/P0/P1 priority by default, and system/source notes are excluded from the default queue.
- Active review/quarantine content remains excluded from active views.
- Current active scan result: 2 real client notes, 0 real lead notes, and 0 real message records from the included folders.

## What moved to System page

- Notes indexed
- Hidden unsafe note counts
- Review folder counts
- Missing frontmatter/properties
- Missing next_action diagnostics
- Parse errors
- Skipped folders
- Vault path
- Obsidian URI vault name
- Scan folders
- Broken wikilink diagnostics
- Trust reset explanation

## Ask SrithanOS placeholder

Added `/assistant`.

It shows:

- what it can do now
- coming soon capabilities
- safety rules
- disabled chat input saying AI assistant is not connected yet
- button to open Morning Action Plan

It does not call OpenAI, does not use API keys, does not fake responses, and does not perform actions.

## Cloud plan created

Created `docs/CLOUD_PLAN.md`.

It documents the current local-only limitation, future Obsidian/local sync to Supabase to hosted dashboard architecture, Vercel/Supabase hosting target, required auth/RLS/security work, proposed tables, and the explicit warning not to host publicly yet.

## Agentic OS plan created

Created `docs/AGENTIC_OS_PLAN.md`.

It defines practical agent levels from read-only helper through approval-based automation, future tools, safety rules, and the future assistant UI with chat, suggested actions, approval queue, and action log.

## Testing done

Commands:

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

Results:

- `npm.cmd run lint` passed after migrating from `next lint` to `eslint .`.
- `npm.cmd run build` passed.
- Dev smoke test passed on:
  - `/`
  - `/today`
  - `/clients`
  - `/leads`
  - `/outreach`
  - `/college`
  - `/projects`
  - `/proof`
  - `/assistant`
  - `/notes`
  - `/system`
- Home content checks passed:
  - `Good morning, Srithan`
  - `Next best action`
  - `Only confirmed information is shown here`
- Assistant placeholder check passed:
  - `AI assistant is not connected yet.`

## Known issues

- The app is still local-only and not safe to deploy publicly.
- There is still no auth, Supabase, Gmail, Calendar, editing, or real AI assistant.
- Search remains simple filtering, not a full semantic search index.
- Monthly value only displays if confirmed value fields exist in client frontmatter.
- College school display is intentionally conservative and only shows approved/confirmed school notes.
- npm still previously reported 2 moderate audit findings; no force-fix was applied.

## Next recommended prompt

Add a small automated test suite for the friendly dashboard rules:

- real client vs client tool classification
- real lead vs lead tool classification
- real message classification
- quarantine/review exclusion
- Next Best Action selection
- safe note route path blocking
- Obsidian URI encoding

# Cloud Foundation Report

## Verdict

Cloud-ready foundation added without breaking local mode. The dashboard still runs from the local Obsidian vault by default, while Supabase mode now exists behind `SRITHANOS_DATA_SOURCE=supabase` and fails gracefully with setup UI when env vars are missing.

No AI calls, Gmail, Calendar, Obsidian writes, public deployment, or quarantine restoration were added.

## Files created

- `vitest.config.ts`
- `test/server-only-stub.ts`
- `test/helpers.ts`
- `test/parser.test.ts`
- `test/classification.test.ts`
- `test/pathSafety.test.ts`
- `test/obsidianLinks.test.ts`
- `test/nextBestAction.test.ts`
- `lib/vault/pathSafety.ts`
- `lib/vault/nextBestAction.ts`
- `lib/data/getDataSource.ts`
- `lib/data/supabaseSource.ts`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/types.ts`
- `supabase/schema.sql`
- `scripts/sync-vault-to-supabase.ts`
- `docs/AUTH_PLAN.md`
- `docs/HOSTING_CHECKLIST.md`
- `docs/APPROVAL_SYSTEM.md`
- `app/login/page.tsx`
- `app/assistant/approvals/page.tsx`

## Files updated

- `package.json`
- `package-lock.json`
- `.env.example`
- `.env.local`
- `README.md`
- `app/page.tsx`
- `app/assistant/page.tsx`
- all dashboard pages that read data now import the data reader from `lib/data/getDataSource`
- `lib/data/types.ts`
- `lib/data/localVaultSource.ts`
- `lib/data/source.ts`
- `lib/vault/queries.ts`
- `lib/vault/readVault.ts`
- `lib/vault/obsidianLinks.ts`
- `lib/vault/scoring.ts`

## Tests added

Added Vitest tests for:

- parser behavior
- blank and invalid frontmatter
- wikilink stripping in excerpts
- title and id fallback
- client/lead/message classification
- quarantine/review exclusion
- safe note path resolution
- Obsidian URI encoding
- Next Best Action priority behavior

## Test results

Command:

```powershell
npm.cmd run test
```

Result:

- 5 test files passed
- 22 tests passed

## Supabase schema created

Created `supabase/schema.sql` with:

- `profiles`
- `notes`
- `clients`
- `leads`
- `projects`
- `evidence`
- `action_approvals`
- `agent_runs`
- `audit_logs`

RLS is enabled on every table.

Basic own-row policies were added for select, insert, update, and safe deletes. `audit_logs` intentionally has no client delete policy.

## Sync script status

Created `scripts/sync-vault-to-supabase.ts`.

Commands:

```powershell
npm.cmd run sync:vault:dry
npm.cmd run sync:vault:apply
```

Dry run is default. `--apply` is required to write.

Dry-run result during this pass:

- Supabase env vars were not configured.
- Script exited cleanly.
- No rows were written.

Output:

```text
Supabase sync is not configured.
Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
Dry run exited without writing.
```

## Data source abstraction status

Added `DashboardDataSource` with:

- `getAllNotes`
- `getDashboardData`
- `getTodayData`
- `getActions`
- `getClients`
- `getLeads`
- `getMessages`
- `getProjects`
- `getCollege`
- `getEvidence`
- `getSystemHealth`
- `getNoteByPath`

Current sources:

- `local-vault`: working default
- `supabase`: experimental read mode with graceful setup state when env vars are missing

## Auth status

Created `docs/AUTH_PLAN.md` and `/login`.

Auth is not implemented yet. The `/login` route clearly says Supabase Auth comes next and does not fake authentication.

## Hosting readiness

Created `docs/HOSTING_CHECKLIST.md`.

The app is not ready for public hosting. It now has the foundation for hosted mode, but still needs auth, RLS testing, safe sync, and private deployment setup.

## Approval system foundation

Created:

- `docs/APPROVAL_SYSTEM.md`
- `/assistant/approvals`

The page shows local-mode empty state and safety copy. In Supabase mode it can read pending `action_approvals` when configured.

No agent action execution was implemented.

## What still blocks deployment

- Supabase schema has not been applied to a real project.
- Supabase Auth is not connected.
- RLS has not been tested with real users.
- No hosted private route protection exists yet.
- Local vault data has not been safely synced to Supabase.
- Vercel env vars are not configured.
- Service role usage needs deployment review.
- No production privacy review has been done.

## What still blocks AI agents

- No OpenAI API integration.
- No authenticated user session.
- No approval execution backend.
- No audit-log write path.
- No Gmail connector.
- No Calendar connector.
- No write-back policy for Obsidian or Supabase mutations.
- No proof-claim enforcement engine.

## Commands run and results

```powershell
npm.cmd install @supabase/supabase-js
npm.cmd install -D vitest tsx
npm.cmd run lint
npm.cmd run test
npm.cmd run build
npm.cmd run sync:vault:dry
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

Results:

- install worked
- lint passed
- tests passed
- build passed
- sync dry-run exited safely without writes because Supabase env vars are missing
- local dev smoke test passed for dashboard routes
- Supabase mode without env vars returned setup state instead of crashing

## Next recommended prompt

Implement Supabase Auth and private route protection for SrithanOS, keeping `SRITHANOS_DATA_SOURCE=local-vault` as the default local mode and adding a protected hosted `supabase` mode only after RLS is tested.
