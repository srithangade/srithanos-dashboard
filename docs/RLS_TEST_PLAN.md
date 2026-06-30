# RLS Test Plan

## Goal

Prove that each user can only access their own SrithanOS data.

## Test users

User A:

Srithan

User B:

temporary test user

## Must pass

### User A can

- read own notes
- insert own notes
- update own notes
- delete own notes where allowed
- read own clients
- read own leads
- read own projects
- read own evidence
- create action approvals
- read own action approvals
- create audit logs

### User A cannot

- read User B notes
- update User B rows
- delete User B rows
- delete audit logs
- bypass RLS with anon key
- access service role behavior

### User B cannot

- read User A notes
- read User A clients
- read User A leads
- read User A evidence
- read User A approval queue
- read User A audit logs

## Required result

No hosted deployment until these tests pass.
