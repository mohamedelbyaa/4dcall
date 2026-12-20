# 4DCall — System Map (documented)

Version 0.1 · 10 Nov 2026 · Source: 11_screen_inventory.md (v0.8), modules/MOD-08 and the FigJam board (Sitemap v0.5).
Purpose: one page to see the whole system: sections → screens → KPIs, charts, tables, filters.
Legend: **KPI** = metric tile · **Chart** = bars/lines/heatmap/timeline/sparkline · **Table** = list or grid · **Filter** = controls above the content · "TBD" = not yet specified.

## Mind map (top level)

```mermaid
flowchart LR
  ROOT["4DCall System"]
  ROOT --> S1["1 Auth & onboarding"]
  ROOT --> S2["2 Home"]
  ROOT --> S3["3 Personal"]
  ROOT --> S4["4 Chat center"]
  ROOT --> S5["5 Softphone"]
  ROOT --> S6["6 Tickets"]
  ROOT --> S7["7 Contacts"]
  ROOT --> S8["8 Live & Monitor"]
  ROOT --> S9["9 Quality"]
  ROOT --> S10["10 Analytics"]
  ROOT --> S11["11 Channels"]
  ROOT --> S12["12 AI automation"]
  ROOT --> S13["13 Campaigns"]
  ROOT --> S14["14 Workspace settings"]
  ROOT --> S15["15 Organization"]
  ROOT --> S16["16 Account"]
  ROOT --> S17["17 Agents"]
```

## Section detail

### 1 Auth & onboarding
- Screens: Sign in (1.1) · two-step code (1.1b) · wrong password (1.1c) · forgot password (1.2) · accept invite (1.3) · setup wizard (1.5)
- KPI: none
- Charts: none
- Tables: none
- Filters: none
- Other: centred auth card, 6-digit code input, resend timer, error banner, inline field error

### 2 Home
- **2.1 Admin home**: KPI: plan & usage, team & seats · Charts: channel health · Tables: setup checklist, audit activity
- **2.2 Supervisor home**: KPI: live KPIs · Charts: hourly line · Tables: queues now, agent list, SLA-risk table
- **2.3 Agent home**: Tables: my queue · Other: docked softphone
- Filters: none documented

### 3 Personal
- **3.1 Notifications**: list (no KPI/chart)
- **3.2 Profile & status**: form
- **3.3 My stats**: KPI: own KPIs · Chart: progress bars (ranking) · Table: recent feedback · Other: availability
- **3.4 Help & support**: vendor support page (rebuild in App Shell)

### 4 Chat center
- **4.1–4.3 List + conversation + contact panel**: three-pane view · Table: conversation list · Other: conversation message bubbles
- **4.2a Select → create ticket**: selection bar, modal with AI-suggested subject
- **4.2b Call transcript drawer**: audio player, AI summary, searchable transcript
- **4.2c 24 h window closed + unlinked identity**: identity banner, template-only composer, identity-coverage note
- **4.4 Tasks**: P2, not designed
- Filters: TBD

### 5 Softphone
- **5.1 Dock — 8 states**: Minimized · Incoming · Active · Dialpad · Transfer · After-call work · Missed & voicemail · Error
- **5.2 Voicemail**: partial (inside dock)
- **5.3 Callbacks**: P2

### 6 Tickets
- **6.1 Ticket list**: Table (needs fix: currently shows call-flow columns)
- **6.1b Ticket board**: Board view (needs real sample data)
- **6.2 Ticket detail**: Table/detail; to add source excerpt and SLA due times
- **6.3 New ticket**: modal, incl. "from conversation" variant
- Filters: TBD

### 7 Contacts
- **7.1 Contact list**: Table · Filter: TBD
- **7.2 Contact profile**: profile panel with conversations and tickets
- **7.3 Import / export**: file import & export
- **7.4 Duplicates & merge**: Table of duplicate pairs · Action: merge

### 8 Live & Monitor
- **8.1 Wallboard**: KPI: 5 live KPIs · Table: queue table with service level, agent roster · Other: alert banner
- **8.2 Live calls**: Table: active calls with sentiment · Panel: selected call, Listen / Whisper / Barge · Transcript: live
- **8.3 Agent presence**: Table: agents with state, time in state, queues, calls, open chats · KPI: idle over 15 min · Action: force state
- **8.4 Agent detail**: KPI: agent KPIs · Charts: daily volume, CSAT trend, availability timeline, sentiment, top topics
- **8.5 My stats** (= 3.3)

### 9 Quality
- **9.1 Recordings & transcripts**: Table · Player
- **9.2 CSAT responses** (P2): Table · Chart: partial
- **9.3 QA scorecards** (Later): Table
- **9.4 Keyword alerts** (Idea)

### 10 Analytics
Global filters: date range (today, 7d, 30d, custom) · compare to previous period · channel · branch · team · agent · timezone (default Asia/Riyadh) · refresh · export.

| Tab | KPI | Charts | Tables / other |
|---|---|---|---|
| 10.1 Overview | total interactions, calls, messages, conversations, first response, rating (with deltas) | daily volume by channel, activity heatmap (day × hour) | — |
| 10.2 Calls | answer rate, speed of answer, avg wait, avg duration | volume trend, outcome trends | outcome breakdown; by number / queue / flow; queue performance |
| 10.3 Conversations | message volume, first reply time, waiting now | incoming vs outgoing, by channel | open backlog, identity coverage |
| 10.3b Channels | per-channel volume, backlog | WhatsApp & digital | channel comparison |
| 10.4 Tickets | created, backlog, first response, resolution time, reopen rate | by category / priority / team | — |
| 10.5 Service level | avg delay, breach rate, breaches | on-time vs late per day, peak-hours heatmap | per-agent table; late replies drill-down |
| 10.6 Team | active members | per-agent heatmap | team performance, per-member volume |
| 10.6b Agents | handled, rating | response-time trend | ranked agent table (export) |
| 10.7 CSAT (P2) | avg rating, satisfied %, submitted, response rate | distribution, trend | feedback list (employee, channel, sentiment) |
| 10.8 AI insights (TBD) | — | topics treemap (volume × sentiment), sentiment by weekday, sentiment × speed scatter | topic clusters, AI-suggested tags, highest-risk topics, coaching leaderboard |
| 10.9 Reports | — | — | create export (scope, period, CSV/PDF), export history, scheduled reports, CDR export |
| 10.10 Weekly report (TBD) | — | mini trends | written AI insights with links |
| 10.11 Customer stage | — | Sankey (only if D-023) | — |
| Customers (P2) | total, new, returning, active, inactive | activity trend | primary channel |

### 11 Channels
- **11.1 Channel hub**: Table: channel health
- **11.2 Voice & phone numbers**: Table: numbers
- **11.3 WhatsApp**: channel setup
- **11.4–11.7** (P2/Idea): Instagram & Messenger, Email, Live chat, SMS/Telegram
- **11.8 Call flows & IVR**: flow builder (node graph)
- **11.9 Queues**: Table with priority
- **11.10 Hours & holidays**: calendar/schedule
- **11.11 Extensions**: Table
- **11.12 Audio library** (P2), **11.13 Blocked numbers** (P2): Table

### 12 AI automation (lo-fi only)
- 12.1–12.5: flows list, flow builder, run log, and related screens
- Analytics link: 10.9 AI automation (TBD)
- Filters: TBD

### 13 Campaigns (lo-fi only)
- 13.1 list, 13.1b detail, 13.2 builder — no KPI/chart spec yet

### 14 Workspace settings (lo-fi only)
- 9 pages: SLA, transcription, tags, quick replies, dispositions, retention, and others — forms and tables, no KPI/chart

### 15 Organization
- **15.1 Organization profile**: form
- **15.2 Users**: Table · Filter: TBD · owns identity and role for all users
- **15.3 Teams**: Table
- **15.4 Roles & permissions**: permissions matrix
- **15.5 Audit log**: Table (activity log)

### 16 Account (lo-fi only)
- 16.1–16.5: plan, seats, billing, security, data & privacy — no KPI/chart spec yet

### 17 Agents
- **17.1 Agents — list**: Table · KPI: unassigned to queue · Bulk bar: assign queue, add skill, change team, change role, suspend
- **17.2 Add agent**: 4-step wizard (Routing step) · summary rail
- **17.3 Agent settings**: queues with priority, skills with proficiency, capacity, fallback chain
- **17.4 Agent analytics**: Leaders · Table with sparklines · Chart: utilisation heatmap
- **17.5 Schedules & shifts** (P2): calendar
- **17.6 Skills & routing rules**: ordered WHEN/THEN rules · dry-run "test a route"

## Shared components (cross-section)
KPI tile · Chart (not yet a component) · Card (not yet a component) · Table header/cell · Badge (status) · Tab/filter chip · Select & combobox · Input · Avatar · Progress · Sidebar (Admin/Supervisor/Agent) · App header · Softphone dock · Team member row · Conversation message.

## Open items
- Filters for sections 2, 4, 6, 7, 11, 15 not specified yet.
- KPI and chart specs for 12, 13, 14, 16 are not written (lo-fi only).
- 10.8 / 10.9 / 10.10 are TBD; metric definitions still open (D-013).
- Charts and cards are still hand-drawn in Figma (no component yet).
