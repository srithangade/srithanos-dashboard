# Auth Plan

## Goal

Use Supabase Auth for a private single-user SrithanOS dashboard before any hosted deployment.

## Required pieces

- Supabase Auth
- private single-user login
- Row Level Security on all user-owned tables
- no public anonymous access to private data
- redirect unauthenticated users to login
- future route protection for every dashboard page
- user_id ownership on synced records
- all agent actions require authenticated approval

## Future route protection

Every hosted page should check the active Supabase session before reading data.

Unauthenticated users should be redirected to `/login`.

## Agent safety

Agent actions must require auth, approval records, and audit logs before any execution.

Do not fake authentication during MVP work.
