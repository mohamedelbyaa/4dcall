# MOD-10 · Workspace Settings

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §12 · Sitemap: section 14 (+ 15.1 Organization profile) · Decisions: D-021, D-026

## 1. Purpose
The shared rules every other module reads: working hours, SLA targets, transcription, tags, fields, quick replies, dispositions, ticket settings, notifications and data retention. Configured once by the admin.

## 2. Users and access
Admin. Supervisors may manage tags and quick replies (proposal). Permission module: **General settings** [Fig] (view org settings, edit org profile, business hours, time zone & locale, audit log settings, data retention, custom fields, tags & labels, notifications, security, authentication, password policies, integrations, API access, webhooks, billing).

## 3. Settings (designed index: Workspace settings 155:9197)
| Setting | What it controls | Phase |
|---|---|---|
| Organization profile | Business identity, country, regional defaults, language, time zone | P1 |
| Working hours | Schedules and holiday exceptions, used by call flows, automations, SLA pause | P1 |
| SLA configuration | First-response and resolution targets per channel/team/priority; escalation thresholds; reminder before breach; pause outside hours | P1 |
| Transcription & summary | Language/dialect, auto summary on/off, who can read transcripts | P1 |
| Customer data fields | Custom contact fields | P1 |
| Data fields | Reusable conversation and ticket properties | P1 |
| Tags | Tags used across customers, conversations, tickets | P1 |
| Quick replies | Saved replies with variables and attachments | P1 |
| Call settings | Recording on/off, missed-call behavior, outbound behavior | P1 |
| Call dispositions | Wrap-up codes after calls | P1 |
| Ticket settings | Categories, priorities, statuses, custom fields, routing & escalation | P1/P2 |
| Notifications | Operational and account notification preferences | P1 |
| Data retention | Retention for recordings, transcripts, conversations | P1 |
| CSAT surveys | When and how surveys are sent | P2 |
| Communication settings | Channels, schedules, routing defaults (links to MOD-02/03) | P1 |
| Security | Authentication, sessions, audit settings (links to MOD-11) | P1 |
| System status | Service and integration status (MOD-11) | P2 |

## 4. Business rules
- Changing working hours affects live call flows and SLA immediately; show a confirmation with what it affects.
- SLA rule matching order: most specific (team + channel + priority) wins.
- Reducing retention deletes data older than the new limit after a grace period and a warning (proposal).
- Deleting a tag removes it everywhere; renaming keeps references.
- All changes go to the audit log.

## 5. Data
OrgProfile, Schedule, Holiday, SLARule (scope, targets, pause rules), TranscriptionConfig, FieldDefinition (object, type, options, required), Tag, QuickReply, Disposition, TicketConfig, NotificationPreference, RetentionPolicy, SurveyConfig.

## 6. Open questions
1. Holidays: preloaded KSA public holidays?
2. Default retention values and legal minimums (D-016).
3. Who can read transcripts by default?
