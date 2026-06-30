# Agent Approval Roadmap

Phase 1 only creates the approval queue foundation.

Before real agents:

1. Supabase Auth user exists.
2. RLS has been tested with an authenticated session.
3. Vault sync dry run is reviewed.
4. Approval records are created before any risky action.
5. Execution workers refuse actions that are not approved.
6. Gmail, Calendar, OpenAI, and public proof workflows stay disconnected until each has its own approval policy.

Risky actions requiring explicit approval:

- send email
- create Gmail draft from private notes
- book or update calendar events
- publish client claims
- update lead, client, or project status
- write back to Obsidian
