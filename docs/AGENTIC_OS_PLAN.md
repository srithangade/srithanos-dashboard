# SrithanOS Agentic OS Plan

## Goal

A simple assistant that helps Srithan decide, draft, summarize, and queue actions.

## Agent levels

### Level 0: Read-only helper

- answers questions
- summarizes notes
- finds tasks
- explains next action

### Level 1: Drafting helper

- drafts outreach
- drafts client updates
- drafts daily plans
- drafts call prep
- no sending

### Level 2: Approval workflow

- creates action requests
- asks Srithan to approve
- logs approval
- executes only approved actions

### Level 3: Limited automation

- sends approved drafts
- creates approved calendar events
- updates statuses after approval

### Level 4: Never automate without explicit approval

- deleting notes
- changing client status to won/lost
- sending cold emails
- publishing case studies
- making proof claims
- changing pricing
- booking meetings with clients

## Future tools

- search_notes
- get_today_plan
- get_clients
- get_leads
- draft_outreach
- draft_client_update
- create_approval_request
- update_note_after_approval
- create_calendar_hold
- send_email_after_approval

## Safety

- no invented facts
- no quarantined facts
- no unsupported claims
- no sending without approval
- no booking without approval
- every action logged

## UI

Add an assistant panel with:

- chat
- suggested actions
- approval queue
- action log

Do not implement real AI yet.
