# 4DCall — Full Feature Catalog (Pre-MVP)

Version: 0.2 | Date: 2026-11-03 | Status: Draft | Owner: Product Owner / PM
Purpose: every feature 4DCall COULD have, across the whole product, before any MVP cut. A menu, not a commitment.

What changed in v0.2
- Added sections that were missing entirely: Supervisor & quality (§3A), Tickets (§6), Channels & customer identity (§7), Organization & access (§11), Workspace settings (§12), Onboarding & home (§14).
- Expanded AI automation (§9) with the full trigger/step model and the AI agent builder.
- Expanded Analytics (§10) from 15 to 60+ items: every report seen in Hatif's live product plus every report already designed in our Figma file.
- Added features already designed in Figma that were not in the catalog (call-flow task library, agent skills and concurrency, branches/departments/portfolios, permission modules, data retention, system status, reports & exports).
- Folded in decisions D-025 to D-028 (one app, chat center as hub, ticket from message, channel-agnostic).

Sources
- Master Doc, 02_feature_inventory.md (competitor matrix), 03_hatif_deep_dive.md (site + live trial), 00_decision_log.md (D-001 to D-028).
- Figma design file "Untitled" (S0LlnIG8piqrSY1bl0bm0j), Page 1, Design System and Support Ticket pages, read 2026-11-03.

Tags
- Confidence: **Core** (required by a Confirmed decision) · **Match** (a competitor has it) · **Idea** (not validated).
- Origin, where it adds information: **[PO]** product owner stated it · **[Fig]** already designed in our Figma file · **[H-O]** observed in Hatif's live product · **[H-A]** on Hatif's website.
- Module: every item maps to one module doc (MOD-01 … MOD-12) — see §15.

No MVP/Later labels here on purpose. Phasing lives in the IA/Sitemap board and the module docs.

---

## 1. Numbers & core telephony → MOD-03

- Unified business number (9200/800/01/mobile) — Core (D-002)
- Multiple numbers per org (per department/branch) — Match
- Number porting / link an existing number — Match
- Number detail: assigned call flow, default destination, status — Match [Fig]
- Browser softphone, docked on every screen — Core (D-026)
- Native mobile app (iOS/Android) — Match (D-019 open)
- High concurrent calls on one number — Core
- Click-to-call from contact, conversation or ticket — Match
- Call forwarding / external transfer to an outside number — Match [Fig]
- Call transfer (cold/warm, attended) — Match
- Hold and resume — Match [Fig]
- Conference calling — Idea
- Voicemail (recorded, transcribed into the thread) — Match [Fig] (D-026)
- Internal extensions / internal calls — Match
- Call recording, configurable retention — Match [Fig]
- Pause/resume recording mid-call — Idea
- Live notes during a call — Match
- Blacklist / block numbers — Match
- Whitelist / VIP caller recognition — Idea
- Number masking (agent's personal number hidden on outbound) — Match [H-A]
- Outbound caller ID selection — Idea
- Outbound dialer campaigns (power/predictive) — Idea
- Outbound IVR (automated call that asks a question) — Idea
- Bring-your-own-carrier / SIP trunk — Idea
- Call settings: recording on/off, missed-call behavior, outbound behavior — Match [Fig]

## 2. Call flow, IVR, routing → MOD-03

- Visual no-code call-flow builder (canvas, task library, node properties panel) — Match [Fig]
- Multiple flows per number; draft / publish; only published flow runs — Match [Fig]
- Flow list with status (Published, Draft, Unassigned), version, owner, last updated — Match [Fig]
- Flow tasks [Fig]: Start/incoming call · Business hours (schedule routing, time zone, when open / when closed) · IVR menu (prompt, language AR+EN, DTMF input, timeout, retries, no-input behavior, after-max-retries route, key mappings, repeat menu) · Queue · Connect team · Agent group · Team routing (branch/region, distribution strategy, eligible teams L1→L2, priority rules, fallback) · Transfers / external transfer · Voicemail · Send message template · AI voice agent · Conditions / branch conditions · Customer information (collect or look up) · Fallback (announcement) · End call
- Arabic text-to-speech greetings; upload or record audio — Match
- Business hours + holidays with out-of-hours path — Core
- Ring-all and round-robin distribution — Core
- Skills-based routing (language, channel) — Match [Fig]
- Priority / VIP routing — Idea [Fig]
- Preferred-agent / sticky routing (smart reconnect) — Match
- Route by caller country / region / branch — Idea [Fig]
- **Flow validation** before publish: missing destination, required config, loops — Core (our edge) [Fig]
- **Test flow / test call** before publish — Core (our edge) [Fig]
- Flow version history / change log — Match
- Urgent announcement override — Idea

## 3. Queue & contact-center core → MOD-03

- **Real waiting queue**: hold audio, position and estimated-wait announcement, announcement interval — Core (D-021) [Fig]
- Max wait / timeout / overflow destination — Core [Fig]
- Abandoned-call tracking — Core
- Abandoned-call callback — Match
- Web callback request — Idea
- Agent states: Available, Busy, Away, Break, Offline — Core (D-009)
- After-call work (ACW) — Match
- Custom agent statuses — Idea
- Agent concurrency limits per channel (e.g. voice 1 call, WhatsApp 5 chats) — Match [Fig]
- Agent eligibility and skills (language, channel) — Match [Fig]
- Call disposition / wrap-up codes — Match
- CSAT after call (keypad) and after chat close (stars) — Match

## 3A. Supervisor & quality → MOD-07 (restored and expanded in v0.2)

Live
- **Live wallboard**: queues, callers waiting, longest wait, agents by state, in real time — Core (D-011, D-021)
- Queue performance live: available agents, waiting, avg wait, SLA % — Core [Fig]
- **Listen** (silent monitoring) — Core (D-011)
- **Whisper** (coach without the customer hearing) — Core (D-011)
- **Barge / join** — Core (D-011)
- Reassign an interaction live from the wallboard — Match
- Change an agent's state as supervisor (force break, log out) — Idea
- Change agent queues on the fly — Match
- Real-time SLA alerts (at risk, breached) — Match
- Operational alerts (number without flow, channel check failed) — Match [Fig]
- "Waiting for reply now" counter for messaging — Match [H-O]
- Agent presence now and presence history; activity heatmap — Match [H-O]
- Keyword alerts on live calls — Idea
- Agent geolocation on login — Idea

Quality
- Recordings and transcripts library with search inside transcripts — Match (D-026)
- Player with synced transcript and AI summary — Match [Fig]
- CSAT responses review (negative feedback first) — Match [H-A]
- QA scorecards (manual) — Idea
- AI QA scoring against a checklist — Idea
- Coaching notes linked to a call or conversation — Idea

## 4. Chat center (unified conversations) → MOD-01

- **One place for all contacts and all conversations** — Core (D-026) [PO]
- **One thread per contact across every channel** — Core (D-024, D-026)
- **Call card inside the thread: recording + full transcript + AI summary** — Core (D-026) [PO] [Fig]
- Voice notes transcribed in the thread — Match [H-A]
- Reply on any connected channel from the same composer — Core (D-028)
- Conversation list views: Mine, Unassigned, My team, All, Resolved — Core [Fig]
- Filters: waiting for reply, unread, channel, tag, assignee, team, custom field, date, sort — Match
- Assignment to a person or a team; auto-assign (round robin, team) — Core
- Transfer / reassign conversation — Core [Fig]
- Internal notes and @mentions, invisible to customer — Core [Fig]
- Saved / quick replies with attachments — Match [Fig]
- Send attachments — Match [Fig]
- Conversation tags and priority — Match [Fig]
- Close, reopen conversation — Core [Fig]
- Merge conversations — Match [Fig]
- **Create ticket from any message (shortcut)**: select one or more messages or part of a transcript → new ticket pre-filled, assigned to an agent or department, linked back — Core (D-027) [PO]
- Contact panel inside the conversation (profile, fields, past conversations, linked tickets, tasks, notes) — Core [Fig]
- Recent activity in the panel (conversation opened, call completed with duration) — Match [Fig]
- Tasks created from any message (assignee, due date, status) — Match
- Conversation summary across the whole history with one contact — Match
- AI call suggestions: extract customer data from a call for review and save — Match [H-A]
- Cross-channel SLA timer on the thread — Core (D-021)
- Smart reconnect (returning customer to last agent) — Match
- Customer lifecycle stage on the thread — Match
- Team chat (internal, agent to agent) — Match [H-A]
- AI agent activity in the thread and human handoff with context — Core (D-022)

## 5. WhatsApp specifics → MOD-02

- Shared WhatsApp inbox on the business number — Core (D-002)
- Meta templates: build with variables, preview, submit for approval in-app — Core
- WhatsApp business profile management (name, photo, about) — Match
- Quality rating and daily message limit visibility — Match
- Free Meta message allowance and usage per number — Match [H-O]
- 24-hour customer-service window: free-form replies inside it, templates outside it — Core (Meta rule)
- WhatsApp catalog — Idea
- WhatsApp calling (Meta Calling API) — Idea

## 6. Tickets → MOD-04

- Regular ticket system, independent of conversations — Core (D-027) [PO]
- Create ticket: standalone form (subject, description, contact, account, channel, priority, status, category, assignee, team/department, attachments) — Core [Fig]
- **Create ticket from conversation**: shortcut that pre-fills contact, channel and the selected messages / transcript excerpt — Core (D-027) [PO]
- Ticket ID with prefix (e.g. INC-89410-SA) — Match [Fig]
- Ticket list (table) and ticket board (Kanban by status) — Match [Fig]
- Views: My tickets, Unassigned, My team, All, Overdue / SLA breached, Escalated, Closed — Match
- Search by ticket ID, subject, customer, company; filter by status, number, creator, company, channel — Match [Fig]
- Ticket detail: description, state, priority, channel, updated, contact detail, notes, recent activity, linked conversation thread, call recording + summary — Match [Fig]
- Reply to the customer from the ticket on the original channel — Match [Fig]
- Internal notes on tickets — Match [Fig]
- Assign / reassign to agent or department — Core [Fig]
- Statuses: New, Assigned/Open, In progress, Waiting on customer, Escalated, Resolved, Closed, Reopened — Match (lifecycle proposal on the Journeys board)
- Priorities: Low, Medium, High (+ Urgent) — Match [Fig]
- Ticket categories — Match [Fig]
- Ticket SLA: estimated first response and resolution targets shown on the ticket — Match [Fig]
- Merge tickets; link related tickets — Match [Fig]
- Reopen resolved tickets — Match [Fig]
- Delete tickets (permissioned) — Match [Fig]
- Export ticket data — Match [Fig]
- Custom ticket fields — Match
- Routing and escalation rules for tickets — Match
- Customer notified on ticket updates on the same channel — Match
- Tickets in analytics (volume, backlog, resolution time, by category, created from conversations) — Match
- Support ticket from the customer org to 4DCall (vendor support, separate from the ticket system) — Match [Fig]

## 7. Channels & customer identity → MOD-02

Channels
- **Channel-agnostic chat center; any channel can be added** — Core (D-028) [PO]
- Channel hub: connected channels, add a channel, channel health, test connection — Match [Fig]
- Voice (phone numbers) — Core
- WhatsApp Business — Core
- Instagram DM — Match (D-020)
- Facebook Messenger — Match (D-020)
- Email — Match (D-020)
- Live chat / web widget — Match (D-020)
- SMS — Idea
- Telegram — Idea
- Channel credentials, routing, availability, templates, webhooks per channel — Match [Fig]
- Per-channel member list (who answers which channel/number) — Match [H-A]
- Disconnect / reconnect a channel; connection failure alert — Match [Fig]

Customer identity (the omnichannel challenge) [PO]
- **One contact holds many identities**: phone (E.164), WhatsApp ID, email, Instagram ID + @username, Messenger ID, live-chat visitor ID, external CRM ID — Core (D-026)
- Phone-based channels (voice, WhatsApp, SMS) auto-match on the normalized phone number (KSA: 05x → +9665x) — Core
- Email auto-matches on exact address — Core
- Social channels (Instagram, Messenger) arrive without a phone: contact is created as "not linked to a phone" — Core
- Link a social identity to a phone contact by: customer types a phone number in chat (detected, one-click link) · flow/AI step asks for the phone number · verification code or "continue on WhatsApp" link · click-to-WhatsApp ads and links · agent manual link — Core
- Merge suggestions (same phone, same email, similar name + company) with agent confirmation — Match [Fig]
- Never auto-merge on name alone; auto-link only on a deterministic identifier — Core (Master Doc 19.3)
- Merge and unmerge are logged and reversible — Core
- Merged threads combine into one timeline in time order — Core
- Customer identifier per contact (e.g. CUS-10284) and "primary channel" — Match [Fig]

Campaigns (outbound)
- WhatsApp broadcasts with audiences and results — Idea
- Outbound dialer — Idea

## 8. Contacts / lightweight CRM → MOD-05

- Contact list with search, filters, tags, owner, segment — Core [Fig]
- Contact record with custom attributes (role, company, address, segment, requirements, budget…) — Core [Fig]
- Companies (accounts) linked to contacts — Match [Fig]
- Contact ownership / creator / access scope — Match [Fig]
- Notes thread on a contact, timestamped per team member — Match [Fig]
- Unified interaction timeline on the contact (same as chat center) — Core
- Interaction count per contact — Match [Fig]
- Block a contact (team-wide) — Match
- Import / export contacts — Match [Fig]
- Consent preferences (marketing, recording) — Match [Fig]
- Duplicate detection and merge — Match [Fig] (see §7)
- Customer lifecycle / stage labels (New, Sales lead, Qualified, Proposal, Activation, Active customer, Returning, Priority) — Match [Fig]
- Sales pipeline / funnel widget — Idea (D-023 open)
- CRM integrations (sync contacts) — Match [Fig]

## 9. AI automation → MOD-06

Automation flows (admin builds a path per case) [PO]
- **Admin creates different automation paths, each for a specific case** — Core (D-022) [PO]
- Visual flow builder: trigger → conditions → steps; multiple flows; draft/publish — Match
- Triggers [H-A]: message received on a channel · call flow of a channel · employee did not reply · customer did not reply · conversation assigned · conversation closed · custom property changed · lifecycle stage changed · task created · task completed · SLA breached · ticket created/updated · manual (run from a conversation)
- Steps [H-A]: notify (push/email) · wait (business-hours aware) · condition branch · assign / reassign · send message · send template · create task · create ticket · add/remove tag · update contact field · ask for information (e.g. phone number) · call AI agent · hand off to human · close
- Flow stops when an employee replies (configurable) — Match [H-A]
- Templates (e.g. "missed call, nobody called back", "no reply in 30 min → reassign") — Match
- Business-hours awareness and out-of-hours replies — Match
- WhatsApp message/menu flows with buttons — Match
- Test run before publish; run history with step trace and errors — Match
- Plan limits on number of automations — Idea (D-014)

AI agent builder
- AI agent for WhatsApp and for voice, configured separately — Match [H-O]
- Identity, company overview, personality / tone — Match [H-O]
- Role preset: sales, customer service, retention — Match [H-O]
- Directives (instructions) and quality checklist — Match
- Knowledge base: products/services, FAQ, policies, restricted info, offers; files, website URLs, Q&A pairs; sync status — Match [H-O]
- Actions & tools: built-in actions (create ticket, assign, tag, send template, look up contact), integrations, custom API / webhook — Match
- Handoff rules: name, owner (team or person), default fallback, example questions — Match [H-O]
- Test playground / test chat before going live; "ask the agent" helper to draft instructions — Match [H-O]
- Publish and versions — Match
- AI voice agent as a call-flow task — Match [Fig]
- AI agent analytics: resolved vs handed off, unanswered questions — Match [H-A]
- Usage metering of AI conversations and minutes — Idea (D-014)

## 10. Analytics & reports → MOD-08

Principles (Master Doc §17): every KPI has a written definition; date range and timezone explicit; zero vs missing data; data freshness visible; drill-down reconciles with totals; exports follow permissions.

Global controls
- Date range, compare to previous period, timezone — Core [Fig]
- Filters: channel, branch, team, agent — Core [Fig]
- Data freshness indicator ("Data: ready", updated X min ago) — Core [Fig]
- KPI cards with definition tooltip and delta vs previous period — Core [Fig]
- Metric definitions register (open questions D-013) — Core [Fig]

Overview
- Totals: interactions, calls, messages, conversations, first response, rating — Core [Fig] [H-O]
- Daily volume by channel — Core [H-O]
- Activity heatmap (day × hour) — Match [Fig] [H-O]

Calls
- Call volume trend — Core [Fig]
- Call outcomes taxonomy: answered inbound, completed outbound, missed, customer didn't answer, left in IVR, abandoned — Core (D-013) [H-O]
- Outcome trends — Core [Fig]
- Answer rate, speed of answer, average wait, average duration, abandoned calls — Core [Fig]
- By number, queue, flow — Core
- Queue performance table: available agents, waiting, avg wait, SLA % — Core [Fig]

Conversations & digital channels
- WhatsApp and digital analytics: message volume over time, incoming vs outgoing, first reply time — Core [Fig] [H-O]
- Open backlog, waiting for reply now — Match [H-O]
- Volume by channel — Core
- Contacts linked across channels vs not linked (identity coverage) — Match [Fig]

Service level
- Avg delay, breach rate, breaches this period — Core [Fig] [H-O]
- On-time vs late replies per day — Core [Fig]
- Breakdown per agent — Match [Fig]
- Late replies drill-down to each conversation with the rule applied — Core (D-021) [Fig]
- Peak hours heatmap for staffing — Match [H-O]

Tickets
- Volume and backlog, resolution time, first response, by category, by priority, created from conversations vs standalone, reopened — Match

Team & agents
- Team performance: active members, calls and conversations per member — Match [Fig] [H-O]
- Agent performance detail: handled, response-time trend, rating — Match [Fig]
- Per-agent activity heatmap and presence vs working hours — Match [H-O]
- Agent self-stats — Idea

Customers
- Customer analytics: total, new, returning, active, inactive; activity trend; primary channel — Match [Fig]
- Customer stage flow (Sankey), win rate, time to close — Idea (D-023) [H-O]

CSAT
- Average rating, satisfied %, submitted ratings, response rate, distribution, trend, feedback list with employee/channel/sentiment — Match [Fig] [H-O]

AI insights
- Topics treemap sized by volume and colored by sentiment — Core (D-022) [H-O]
- Topic clusters; AI-suggested tags with one-click add — Core [H-O]
- Highest-risk topics (volume × negative sentiment) — Match [H-O]
- Sentiment by weekday — Match [H-O]
- Coaching leaderboards (most improved, saves conversations); per-agent sentiment cards — Core [H-O]
- Sentiment × speed scatter with "never replied" flag — Core [H-O]
- Narrative weekly AI report (written insights with mini trends) — Core (D-022) [H-O]
- AI automation analytics: resolved by AI, handoffs, runs per agent/flow — Match
- Marketing attribution per link/campaign — Idea [H-O]

Reports & exports
- Create export (scope, period, format CSV/PDF), export history with status (completed, processing, failed) — Match [Fig]
- Scheduled reports — Match [Fig] (marked as needing engineering approval)
- CDR export — Match
- Dashboard widget management and branch overview (permissioned) — Idea [Fig]

## 11. Organization & access → MOD-09

- Users: invite, list, edit, deactivate, reset sessions, activity log — Core [Fig]
- Agents: create agent (name, alias, email, role, department) — Core [Fig]
- Teams: name, description, type, members, portfolio — Core [Fig]
- Departments — Match [Fig]
- Branches / regions — Match [Fig]
- Portfolios (group teams by business line: Revenue, Service, Customer Experience, Finance) — Idea [Fig]
- Default roles (Admin, Super admin, Supervisor, Agent) — Core (D-010) [Fig]
- **Custom roles with permission modules**: Overview · General settings · Channels · Tickets · Voice & calls · Conversations · Contacts & CRM · Users & teams — Core (D-010) [Fig]
- Scope per permission (own, team, all) — Core [Fig]
- Audit log of configuration changes (old vs new value, filters) — Core (D-021)
- Online presence and presence history — Match

## 12. Workspace settings → MOD-10

- Organization profile: business identity, country, regional defaults, language — Core [Fig]
- Working hours and holiday exceptions — Core [Fig]
- SLA configuration: response and resolution targets, escalation thresholds, pause outside hours, reminder before breach — Core [Fig]
- Transcription & summary: language/dialect, auto summary, who can read transcripts — Core (D-026)
- Customer data fields and reusable conversation/ticket properties — Match [Fig]
- Tags used across customers, conversations, tickets — Match [Fig]
- Quick replies — Match
- Call dispositions — Match
- Ticket settings: categories, priorities, statuses, custom fields, routing & escalation — Match
- Notifications: operational and account notification preferences — Match [Fig]
- Data retention for recordings, transcripts and conversations — Core [Fig]
- CSAT surveys — Match

## 13. Account & platform → MOD-11

- Billing & usage: plan, seats, invoices — Core
- Usage balance for metered items (AI conversations, AI minutes, messages, Meta allowance) — Idea (D-014) [H-O]
- Integrations: CRM/helpdesk, Salla/Zid, Zapier, AI tools — Match [Fig]
- Public API with documented rate limits; API keys — Match
- Webhooks — Match [Fig]
- Security: authentication, password policy, 2FA, sessions, SSO later — Match [Fig]
- System status: service and integration status — Match [Fig]
- Data residency (KSA hosting), encryption in transit and at rest — Core (D-016)
- Licensing claims (CST, ISO 27001, NCA, SAMA readiness) — Core (D-016, gating)

## 14. Onboarding, home & personal → MOD-12

- Sign in, forgot password, accept invite, two-step verification — Core
- Setup wizard / organization setup checklist with progress (profile, number, call flow, team, invite agent, connect WhatsApp) — Core [Fig]
- Role-based home: Admin (setup progress, channel health, operational alerts, quick actions), Supervisor (live snapshot, alerts), Agent (my conversations, my tickets, calls to return) — Core (D-025) [Fig]
- Operational alerts (e.g. number has no call flow, WhatsApp check failed) — Match [Fig]
- Global search / jump to (⌘K) — Match [Fig]
- Notifications center — Core [Fig]
- My profile and availability status — Core
- Help center and support ticket to 4DCall — Match [Fig]
- Arabic / RTL UI — Open (D-012)

## 15. Coverage map: catalog → module docs

| Module doc | Catalog sections |
|---|---|
| MOD-01 Chat center | §4 |
| MOD-02 Channels & customer identity | §5, §7 |
| MOD-03 Voice & telephony | §1, §2, §3 |
| MOD-04 Tickets | §6 |
| MOD-05 Contacts & CRM | §8 |
| MOD-06 AI automation | §9 |
| MOD-07 Supervisor & quality | §3A |
| MOD-08 Analytics & reports | §10 |
| MOD-09 Organization & access | §11 |
| MOD-10 Workspace settings | §12 |
| MOD-11 Account & platform | §13 |
| MOD-12 Onboarding, home & personal | §14 |

## 16. Still open before scoping

- D-005 capacity vs scope · D-006/D-007 providers (queue, listen/whisper/barge, transcription all depend on them) · D-010 roles · D-012 Arabic/RTL and dialect transcription · D-013 metric definitions · D-014 pricing and AI metering · D-018 AI phasing beyond transcription/summary · D-019 mobile · D-020 which channels first · D-023 sales pipeline.
