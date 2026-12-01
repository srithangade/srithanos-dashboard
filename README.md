# SrithanOS Dashboard

[![Dashboard checks](https://github.com/srithangade/srithanos-dashboard/actions/workflows/checks.yml/badge.svg)](https://github.com/srithangade/srithanos-dashboard/actions/workflows/checks.yml)

A local-first, read-only dashboard for a structured Obsidian vault. It parses Markdown frontmatter, surfaces projects and follow-ups, and links each item back to its source note.

**Stack** · Next.js 15, React 19, TypeScript, gray-matter, Vitest

![SrithanOS Today view showing a daily plan and next actions from the bundled synthetic vault](docs/images/srithanos-demo.png)

## Try the demo

Use Node.js 22.12 or newer.

```sh
npm ci
npm run demo
```

Open [localhost:3000](http://localhost:3000). The demo uses the bundled [synthetic vault](examples/demo-vault) and needs no account, credentials, or Obsidian installation.

- [Today](http://localhost:3000/today) shows the daily plan and current work.
- [Things To Do](http://localhost:3000/actions) ranks high-priority tasks. Open **Trail Index** to see its parsed note and metadata.
- [Clients](http://localhost:3000/clients) shows the sample field guide review.

## Use your own vault

Copy `.env.example` to `.env.local`, set `OBSIDIAN_VAULT_PATH` to your vault's absolute path, and run `npm run dev`. The dashboard looks for at least four of the folders `00 Home`, `01 Daily`, `02 Projects`, `03 Clients`, `04 Leads`, and `05 College`.

Set `OBSIDIAN_VAULT_NAME` to the name registered in Obsidian to enable links to source notes.

## Design choices

**Read-only by design.** Obsidian stays the source of truth. The dashboard reads note frontmatter to rank next actions and links back to the original note for edits. That keeps updates in one place.

**A local demo with sample data.** `npm run demo` starts a server on localhost with a bundled synthetic vault. Reviewers can try the project, action, and note views with the same sample data, without an account or access to my vault.

**Project scope.** SrithanOS is built around how I track projects and follow-ups in Obsidian. Codex assisted with the bundled demo and cross-platform note path fixes.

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
