# Approval System

## Why approvals exist

SrithanOS should help queue work, but it must not take external actions without Srithan explicitly approving them.

Approvals protect against:

- sending the wrong email
- booking the wrong meeting
- changing client status incorrectly
- publishing unsupported claims
- using client proof without permission

## Action types

- `draft_outreach`
- `send_email`
- `book_calendar`
- `update_status`
- `create_note`
- `publish_case_study`
- `use_proof_claim`

## Risk levels

- `low`
- `medium`
- `high`
- `critical`

## Status lifecycle

- `pending -> approved -> executed`
- `pending -> rejected`

## Audit log requirement

Every approval decision and every executed action must create an audit log entry.

## Hard rule

No external action runs without approval.
