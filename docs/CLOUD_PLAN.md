# SrithanOS Cloud Plan

## Current

Local-only Next.js app reads Obsidian markdown from the filesystem.

## Limitation

A hosted app cannot read Srithan's local Obsidian folder.

## Future architecture

Obsidian or local sync script -> Supabase -> hosted dashboard

## Hosting

- Vercel for Next.js
- Supabase for database and auth

## Required before hosting

1. Supabase schema
2. Auth
3. Row Level Security
4. Sync script from Obsidian to Supabase
5. Private deployment
6. No secrets in frontend
7. Agent approval system

## Data model

Tables:

- notes
- tasks
- clients
- leads
- projects
- evidence
- messages
- agent_runs
- action_approvals
- audit_logs

## Security

- all user data behind login
- RLS enabled
- no public write access
- agent actions require approval
- audit log for every action

## Do not host publicly yet

Until authentication and database security are ready.
