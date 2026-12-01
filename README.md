# SrithanOS Dashboard

A local-first, read-only dashboard for a structured Obsidian vault. It parses Markdown frontmatter, surfaces projects and follow-ups, and links each item back to its source note.

**Stack** · Next.js 15, React 19, TypeScript, gray-matter, Vitest

## Run locally

Use Node.js 22.12 or newer. Install dependencies with `npm ci`, then copy `.env.example` to `.env.local` and set these values.

```dotenv
SRITHANOS_DATA_SOURCE="local-vault"
OBSIDIAN_VAULT_PATH="/absolute/path/to/demo-vault"
OBSIDIAN_VAULT_NAME="Demo Vault"
```

For a clean demo, create a temporary folder with `00 Home`, `01 Daily`, `02 Projects`, and `03 Clients` subfolders. Add `02 Projects/Demo.md` with this content.

```markdown
---
type: project
status: active
priority: high
next_action: Review the demo project
---

# Demo project

A synthetic note for trying the dashboard locally.
```

Point `OBSIDIAN_VAULT_PATH` to the folder and run `npm run dev`. Open [localhost:3000](http://localhost:3000), then visit Projects to see the note. If you use Obsidian deep links, set `OBSIDIAN_VAULT_NAME` to the name registered in Obsidian.

## How it works

- [`lib/vault`](lib/vault) reads vault files, parses frontmatter, classifies notes, and ranks next actions.
- [`lib/data`](lib/data) provides the interface used by the dashboard and implementations for local files and Supabase.
- [`app`](app) renders separate views for projects, actions, and notes.
- [`test`](test) covers parsing, classification, action ranking, Obsidian links, and file path handling.

## Checks

```sh
npm run lint
npm test
npm run build
```

## Experimental cloud mode

Local vault mode is the supported demo. The Supabase data source, schema, auth setup, and vault sync are experimental. Review the [hosting checklist](docs/HOSTING_CHECKLIST.md) and [auth and row-level security verification](docs/SUPABASE_AUTH_RLS_VERIFICATION.md) before deploying. Vault sync defaults to a dry run with `npm run sync:vault:dry`.
