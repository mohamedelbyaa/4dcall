# 4DCall — MVP Scope (P1)

Version 0.1 · 3 Nov 2026 · Draft for decision · Owner: Product Owner / PM / Eng Lead
Closes: D-005 (proposal) · Inputs: PRD, 05_full_feature_catalog v0.2, modules MOD-01–12, decision log D-001–D-028

## 1. Decision this document asks for
P1 = the smallest product that proves the wedge to paying pilot customers in Saudi Arabia:
**a chat center where calls are readable text, on a real contact-center engine, for voice + WhatsApp.**
Everything that does not prove that, or that a pilot customer cannot run without, moves to P2 or later.

## 2. Assumptions
| Assumption | Source | If wrong |
|---|---|---|
| Team of 5+ engineers | Product owner | Fewer engineers → apply the cut order in §6 |
| ~3 months to first version with real customers | Product owner | Shorter → cut order §6 |
| Telephony provider supports queue, recording, listen/whisper/barge | D-007 (open) | If not, pillar 3 needs another provider before build |
| Arabic (Saudi dialect) transcription is good enough for agents to read | Provider test (14_provider_evaluation) | If not, ship recording + summary, transcript as beta |
| Pilot customers: 3–5 teams of 5–30 agents | Proposal | Larger teams need more wallboard/reporting depth |
| Interface language: Arabic + English with RTL | D-012 (open) | English-only P1 is faster but weaker in KSA |

## 3. P1 success criteria (exit criteria for MVP)
1. A new pilot org goes from invite to first answered call through a queue in under one working day.
2. Calls and WhatsApp from the same customer land in one thread, matched by phone number, with no manual work.
3. ≥ 90% of answered calls show transcript + summary in the thread within 2 minutes of hang-up (target to confirm after provider tests).
4. Supervisors see waiting callers live and can listen / whisper / barge.
5. A broken call flow cannot be published.
6. An agent can turn selected messages into a ticket in under 10 seconds.
7. Service-level report with drill-down to the single late conversation works.

## 4. Scope per module

### MOD-01 Chat center — IN (core)
In: conversation list (Mine, Unassigned, My team, All, Resolved) · filters (channel, status, assignee, tag) · one thread per contact · call card with recording, transcript, AI summary, disposition · voicemail card · reply on WhatsApp from the thread · internal notes + @mentions · assign / reassign / transfer · tags, priority · close / reopen · contact panel · SLA timer on thread · ticket from selected messages.
Out (P2+): tasks, smart reconnect, team chat, full-history summary, AI call suggestions, merge conversations UI (merge happens via contacts).

### MOD-02 Channels & identity — IN (voice + WhatsApp)
In: channel hub (voice numbers, WhatsApp) · WhatsApp connect, templates (create, submit, status), 24h window rule in composer, quality rating · identity model (contact with many identities) · auto-link on normalized phone · manual merge / unmerge with audit.
Out: Instagram, Messenger, email, live chat (D-020 → P2 first one or two) · link suggestions for social contacts (comes with first social channel) · broadcasts.

### MOD-03 Voice & telephony — IN (core)
In: numbers list/detail · softphone dock (dial, answer, hold, mute, transfer cold/warm, keypad, ACW) · agent states (Available, Busy, Break, Offline, ACW) · call-flow builder with tasks: start, business hours, IVR menu, queue, connect team, voicemail, transfer/external, end, fallback · validation before publish · versions · queue with hold audio, position + wait announcement, timeout, overflow · ring all, round robin · recording · transcription + summary · business hours & holidays · blocked numbers · audio uploads.
Out: test call simulator (P2), callbacks (P2), skills routing (D-008), priority/VIP routing, team routing by region, AI voice agent task, send-template task (P2), conditions task (P2), customer-information task (P2), number porting, extensions dialing (P2 unless provider gives it free), Arabic TTS (P2 if provider lacks it).

### MOD-04 Tickets — IN (lean) — phase to confirm
In: create standalone · create from selected messages / transcript · list view + board view · views My / Unassigned / Team / All / Overdue · detail with source excerpt and linked thread · reply on original channel · internal notes · assign to agent or team · statuses (New, Open, In progress, Waiting on customer, Resolved, Closed) · priorities · categories (admin list) · ticket SLA (first response, resolution).
Out: merge, link related, custom fields, routing/escalation rules, export, reopen automation rules beyond "customer replies → reopened".

### MOD-05 Contacts — IN (lean)
In: list, search, filters · profile with fields, notes, tags, unified timeline, tickets · custom fields (text, number, date, select) · CSV import / export · block contact.
Out: companies as objects (use a text field in P1), consent preferences, segments, CRM integrations, pipeline (D-023).

### MOD-06 AI automation — PARTIAL (rule-based only)
In: flow builder (trigger → conditions → steps) with draft/publish/validation · triggers: message received, missed call, voicemail, no reply by agent (N min), no reply by customer, conversation closed, SLA about to breach / breached · steps: wait (business-hours aware), condition, send message, send template, assign/reassign, add tag, create ticket, notify, close · 3 templates (after-hours reply, missed call → WhatsApp template, no reply → reassign) · run log.
Out: AI agent (P2), knowledge base, actions & tools, AI voice agent, ask-for-information step (P2, comes with social channels).

### MOD-07 Supervisor & quality — IN (live)
In: wallboard (queues, waiting, longest wait, agents by state) · live calls list with listen / whisper / barge · reassign from wallboard · real-time SLA alerts · recordings & transcripts search.
Out: presence history, heatmaps, CSAT review, QA scorecards, keyword alerts.

### MOD-08 Analytics — PARTIAL (operational)
In: global controls (date range, compare, channel, team, agent, timezone, freshness) · Overview · Calls (outcomes, answer rate, speed of answer, wait, handle time, abandon, by queue/number) · Conversations (first reply, backlog, by channel) · Service level (breach rate, avg delay, per agent, late-replies drill-down) · Team (per agent) · basic Tickets (created, backlog, resolution time) · CSV export of each table.
Out: CSAT, AI insights, weekly AI report, scheduled reports, customer analytics, attribution.

### MOD-09 Organization & access — IN (lean)
In: users (invite, deactivate) · teams · departments (as team grouping, see §7) · fixed roles Owner, Admin, Supervisor, Agent (08_permissions_matrix) · audit log of config changes.
Out: custom roles (P2, D-010), branches, portfolios, presence history.

### MOD-10 Workspace settings — IN
In: org profile, time zone, language · working hours & holidays · SLA rules · transcription settings · contact fields · tags · quick replies · call dispositions · ticket categories/priorities · notifications · retention.
Out: CSAT surveys, advanced ticket routing.

### MOD-11 Account & platform — PARTIAL
In: plan, seats, invoices (manual billing acceptable for pilots) · usage counters (minutes, WhatsApp conversations, transcription minutes) · basic security (password policy, sessions, 2FA for admins) · KSA hosting.
Out: self-serve payments, API keys, webhooks, integrations, SSO, system status page.

### MOD-12 Onboarding & home — IN
In: sign in, forgot password, accept invite · setup checklist (profile, number, call flow, team, invite agent, WhatsApp) · Admin / Supervisor / Agent homes · notifications · profile & status · global search (contacts, conversations, tickets) · help & contact 4DCall support.
Out: self-serve signup (pilots are sales-led), my stats.

## 5. Out of P1 entirely
Native mobile app (D-019, responsive web only) · channels beyond voice + WhatsApp · AI agent and AI insights · campaigns / dialer · custom roles · public API · integrations · QA scorecards · CSAT.

## 6. Cut order if time runs short (cut from the top first)
1. Ticket board view (keep list)
2. Analytics: Team and Tickets reports (keep Overview, Calls, Service level)
3. Automation templates beyond "missed call → WhatsApp template"
4. Audio uploads (use provider default prompts)
5. Holidays (keep weekly hours)
6. CSV import (manual contact creation)
7. Whole Automation module (keep missed-call follow-up as a fixed setting)
Never cut: one thread per contact · call card with transcript + summary · queue with position announcement · agent states · listen/whisper/barge · call-flow validation · ticket from messages · service-level drill-down.

## 7. Decisions this scope assumes (confirm)
| # | Assumption in this scope | Linked |
|---|---|---|
| 1 | Ticket system is in P1, lean | New |
| 2 | Rule-based automation in P1; AI agent in P2 | D-018 |
| 3 | Transcript after the call in P1; live transcript later | New |
| 4 | Fixed roles in P1; custom roles in P2 | D-010 |
| 5 | Department = a grouping of teams, not a separate routing object | MOD-09 Q2 |
| 6 | Arabic + English UI with RTL in P1 | D-012 |
| 7 | Pilots are sales-led; no self-serve signup or payments | MOD-12 |

## 8. Rough build sequence (12 weeks, to validate with Eng Lead)
| Weeks | Focus |
|---|---|
| 1–2 | Provider integration spikes (telephony, WhatsApp BSP, STT); data model; auth; org/users/roles |
| 3–5 | Softphone, call flows + validation, queue, agent states; WhatsApp inbound/outbound; identity by phone |
| 6–7 | Chat center thread, call card, transcription + summary pipeline, notes, assignment, SLA timer |
| 8–9 | Tickets (from messages + standalone), contacts, settings |
| 10 | Wallboard, listen/whisper/barge, alerts; rule-based automation |
| 11 | Analytics (overview, calls, conversations, service level) |
| 12 | Hardening, Arabic/RTL pass, pilot onboarding |
