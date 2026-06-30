# RLS Structural Verification

Generated: 2026-06-30

Project: `tfuwldozmyflrskvtawu`

## Result

Structural verification passed.

## Checks

- Required tables exist: yes, all 9 SrithanOS tables are present.
- RLS enabled on every table: yes.
- Anon table grants: none found.
- Authenticated grants: present.
- Policies use own-row `auth.uid()` checks: yes.
- `action_approvals` client delete policy: none found.
- `agent_runs` client delete policy: none found.
- `audit_logs` client update/delete policies: none found.
- `user_id` indexes: present on all user-owned tables.
- Real data inserted: no.
- Vault data synced: no.

## Notes

The structural checks are not a substitute for the temporary two-user behavior test. That behavior test is blocked until `.env.local` has valid Supabase anon and service role keys.
