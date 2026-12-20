# 4DCall — User Stories and Acceptance Criteria (P1)

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / BA
Scope: P1 as defined in 07_mvp_scope. Roles and scopes: 08_permissions_matrix. Metrics: 09_metric_definitions.
Format: **ID — As a … I want … so that …**, then acceptance criteria (AC). Story IDs map to epics E1–E12 (= modules MOD-01–12). Priority: **M** must / **S** should (inside P1).

---

## E1 — Chat center (MOD-01)

**US-101 (M) — As an agent I want to see my conversations, unassigned ones and my team's in one list so that I know what to work on.**
- AC1 Views: Mine, Unassigned, My team, All (per scope), Resolved.
- AC2 Each row shows contact name, channel icon of the last message, last message preview, time, assignee, SLA state (on time / at risk / breached).
- AC3 Filters by channel, status, assignee, tag; sort by last activity (default) or SLA due.
- AC4 New messages update the list without reload.

**US-102 (M) — As an agent I want all calls and WhatsApp messages of a customer in one thread so that I never ask the customer to repeat.**
- AC1 A WhatsApp message and a call from the same normalized phone number appear in the same thread in time order.
- AC2 Each item shows its channel badge and direction.
- AC3 Older history loads on scroll; "jump to date" available.

**US-103 (M) — As an agent I want each call to appear as a card with recording, transcript and summary so that I can read a call instead of listening to it.**
- AC1 After hang-up, a call card appears showing direction, number, duration, outcome, agent, disposition.
- AC2 Recording plays inside the card with play/pause/seek and speed control.
- AC3 Transcript shows speaker labels (Agent / Customer) and timestamps; clicking a line seeks the audio.
- AC4 AI summary shows at the top of the card (3–5 lines).
- AC5 While processing, the card shows "Transcribing…"; on failure, "Transcript unavailable — Retry" and the recording stays playable.
- AC6 Target: transcript and summary ready within 2 minutes of hang-up for 90% of calls.

**US-104 (M) — As an agent I want to reply on WhatsApp from the thread so that I answer without switching tools.**
- AC1 Composer defaults to the channel of the last customer message.
- AC2 Within 24 h of the customer's last WhatsApp message, free text and attachments are allowed.
- AC3 After 24 h, the composer only allows an approved template and explains why.
- AC4 Message status shows sending, sent, delivered, read, failed (with reason and retry).

**US-105 (M) — As an agent I want to write internal notes and @mention colleagues so that we can discuss a case without the customer seeing it.**
- AC1 Notes have a distinct color and an "Internal" label.
- AC2 Sending a note requires the note mode; the customer composer and note composer are visibly different.
- AC3 @mention notifies the user and grants read access to the thread.

**US-106 (M) — As an agent I want to assign, reassign or transfer a conversation so that the right person handles it.**
- AC1 Assign to a person or a team; assignment events show in the thread.
- AC2 The new assignee gets a notification.
- AC3 A draft in progress is kept if the thread is reassigned; the writer sees a warning.

**US-107 (M) — As an agent I want to create a ticket from selected messages so that follow-up work is tracked without copying text.**
- AC1 Agent can select one or more messages, or a range of transcript lines, and choose "Create ticket".
- AC2 The ticket form opens pre-filled: contact, channel, subject suggestion, description = selected text with timestamps and speakers.
- AC3 Agent sets assignee (person or team), priority, category; saves in one step.
- AC4 The thread shows "Ticket #… created" linking to the ticket; the ticket links back to the thread.
- AC5 The thread stays open.

**US-108 (M) — As an agent I want to close and reopen conversations so that my list shows only active work.**
- AC1 Close stops the conversation SLA timer.
- AC2 A new customer message reopens the thread and starts a new SLA timer.

**US-109 (M) — As an agent I want to see the customer's details beside the thread so that I have context.**
- AC1 Panel shows name, identities (phones, WhatsApp), custom fields, tags, notes, open tickets, last interactions.
- AC2 Fields editable inline (per permission).

**US-110 (S) — As an agent I want to tag and prioritize a conversation so that it can be filtered and reported.**
- AC1 Tags from the workspace list; priority Low/Normal/High/Urgent.

**US-111 (M) — As an agent I want to see the SLA countdown on a thread so that I reply before the target.**
- AC1 Timer shows time left; turns "at risk" at 80% of target and "breached" after.

---

## E2 — Channels and identity (MOD-02)

**US-201 (M) — As an admin I want to connect our WhatsApp Business number so that customers' messages reach the chat center.**
- AC1 Guided connection through the BSP flow; status Connected / Pending / Failed with reason.
- AC2 Test message can be sent after connection.
- AC3 Quality rating and messaging limit are visible.

**US-202 (M) — As an admin I want to create WhatsApp templates and submit them for approval so that agents can message customers after 24 h.**
- AC1 Fields: name, language (AR/EN), category, body with variables, buttons; live preview.
- AC2 Status Draft / Submitted / Approved / Rejected (with Meta's reason).

**US-203 (M) — As the system I want to match every call and WhatsApp message to one contact by phone number so that the thread is unified automatically.**
- AC1 Numbers are normalized to E.164 (05XXXXXXXX → +9665XXXXXXXX; 9665… → +9665…).
- AC2 Same normalized number → same contact, every time.
- AC3 Unknown number → new contact with that phone identity.
- AC4 Withheld caller ID → "Unknown caller" contact per call, linkable later.

**US-204 (M) — As a supervisor I want to merge two contacts that are the same person so that their history becomes one thread.**
- AC1 Merge dialog shows both records side by side; user picks field values on conflict.
- AC2 Identities, notes, tickets and threads move to the surviving contact; timelines combine in time order.
- AC3 Merge is logged with user, time and reason.

**US-205 (M) — As a supervisor I want to undo a wrong merge so that data is not lost.**
- AC1 Unmerge restores both contacts and their own identities and messages.
- AC2 Unmerge is logged.

**US-206 (S) — As an admin I want to see the health of each channel so that I know when something breaks.**
- AC1 Channel hub lists each channel with status and last event time.
- AC2 Failed channel raises an alert on Admin home.

---

## E3 — Voice and telephony (MOD-03)

**US-301 (M) — As an agent I want a softphone docked on every screen so that I can take calls while I work.**
- AC1 Incoming call shows caller name (if known), number, queue; Answer / Decline.
- AC2 On answer, the caller's thread opens beside the softphone.
- AC3 Controls: mute, hold, keypad, transfer (cold and warm), hang up.
- AC4 Microphone permission is checked before the agent can go Available.
- AC5 Closing the tab during a call shows a confirmation.

**US-302 (M) — As an agent I want to set my state so that I only receive calls when I can take them.**
- AC1 States: Available, Busy, Break, Offline; ACW is set automatically after a call.
- AC2 Queue calls are only offered to Available agents.
- AC3 ACW ends automatically after the org's max ACW time.

**US-303 (M) — As an agent I want to make outbound calls from a contact, thread or ticket so that I can call back quickly.**
- AC1 Click-to-call on any phone identity; caller ID number selectable when the org has several.
- AC2 The call appears as a card in the contact's thread.

**US-304 (M) — As an agent I want to add a disposition after a call so that outcomes are reportable.**
- AC1 Disposition list from settings; optional note.

**US-305 (M) — As an admin I want to build a call flow visually so that I control where calls go.**
- AC1 Canvas with tasks: Start, Business hours, IVR menu, Queue, Connect team, Voicemail, Transfer / external, Fallback, End.
- AC2 Each task has a properties panel (as designed).
- AC3 Save as draft at any time.

**US-306 (M) — As an admin I want a call flow to be checked before publishing so that broken flows never go live.**
- AC1 Validation lists every issue with the node: missing destination, missing required field, empty IVR option, unreachable node, loop without a retry limit.
- AC2 Publish is disabled while issues exist.
- AC3 Publishing creates a new version; in-progress calls finish on the old version.
- AC4 A number without a published flow raises an alert.

**US-307 (M) — As a caller I want to wait in a queue and know my position so that I don't hang up.**
- AC1 Hold audio plays; position and estimated wait announced at the configured interval (default 60 s).
- AC2 Distribution: ring all or round robin among Available members.
- AC3 After max wait, the call goes to the overflow destination.

**US-308 (M) — As an admin I want calls recorded and transcribed so that every call is readable.**
- AC1 Recording on by default; configurable per number; consent prompt configurable.
- AC2 Each recorded call is sent for transcription and summary in the language set in settings.

**US-309 (M) — As an admin I want working hours and holidays so that out-of-hours calls follow another path.**
- AC1 Weekly schedule per time zone; holiday list with dates.
- AC2 Business hours task uses the selected schedule.

**US-310 (M) — As an agent I want voicemails to arrive in the thread as a card with transcript so that I can follow up.**
- AC1 Voicemail card: recording, transcript, caller; unassigned or routed per flow.

**US-311 (S) — As an admin I want to block numbers so that spam calls do not reach agents.**

---

## E4 — Tickets (MOD-04)

**US-401 (M) — As an agent I want to create a standalone ticket so that I can track work that did not start in a conversation.**
- AC1 Fields: subject, description, contact (search/create), channel, priority, category, assignee (person or team), attachments.
- AC2 Ticket gets a unique number with the org prefix.

**US-402 (M) — As an agent I want to see tickets in a list with views so that I find my work.**
- AC1 Views: My tickets, Unassigned, My team, All (scope), Overdue.
- AC2 Search by number, subject, contact; filter by status, priority, category, assignee.

**US-403 (S) — As a supervisor I want a board view by status so that I see the flow of work.**
- AC1 Columns = statuses; drag to change status (permission check).

**US-404 (M) — As an agent I want a ticket detail page so that I have everything to resolve it.**
- AC1 Shows description, source excerpt (if from a conversation) with link to the thread, contact panel, notes, activity, SLA due times.
- AC2 Reply to the customer goes out on the source channel (WhatsApp rules apply).
- AC3 Status change, reassign, internal note.

**US-405 (M) — As a customer I want to be told my ticket number and updates so that I know it is being handled.**
- AC1 Optional automatic message with the ticket number on creation (template outside 24 h).
- AC2 Customer reply to a resolved ticket reopens it.

**US-406 (M) — As an admin I want ticket categories, priorities and SLA targets so that tickets are organized and measured.**

---

## E5 — Contacts (MOD-05)

**US-501 (M) — As an agent I want to search contacts by name, phone or email so that I find a customer fast.**
**US-502 (M) — As an agent I want a contact profile with the unified timeline so that I see all history in one place.**
**US-503 (M) — As an admin I want custom contact fields so that we store what our business needs.** — types: text, number, date, select.
**US-504 (S) — As an admin I want to import and export contacts as CSV so that I can move existing data in.**
- AC1 Column mapping, phone normalization, preview of duplicates, result report (created, updated, skipped with reason).
**US-505 (S) — As a supervisor I want to block a contact so that abusive customers are handled consistently.**

---

## E6 — Automation (MOD-06, rule-based)

**US-601 (M) — As an admin I want to build an automation flow for a specific case so that routine follow-ups happen automatically.**
- AC1 One trigger, optional conditions, ordered steps; draft / publish; validation like call flows.
- AC2 Triggers (P1): message received, missed call, voicemail, no agent reply in N min, no customer reply in N min, conversation closed, SLA at risk / breached.
- AC3 Steps (P1): wait (business-hours aware), condition, send message, send template, assign/reassign, add tag, create ticket, notify, close.
- AC4 A flow stops when an agent replies (default on).

**US-602 (M) — As an admin I want ready templates so that I start fast.** — After-hours reply; Missed call → WhatsApp template; No reply in 30 min → reassign.

**US-603 (M) — As an admin I want a run log so that I can see what each flow did.**
- AC1 Each run: trigger, conversation link, steps executed, result, error.

---

## E7 — Supervisor and quality (MOD-07)

**US-701 (M) — As a supervisor I want a live wallboard so that I see the operation now.**
- AC1 Per queue: waiting callers, longest wait, available / busy / break agents, service level today.
- AC2 Updates live; shows last update time.

**US-702 (M) — As a supervisor I want to listen, whisper and barge on a live call so that I can coach or take over.**
- AC1 Only calls of own teams; three modes switchable during the session.
- AC2 Every session is logged (who, call, mode, duration).

**US-703 (M) — As a supervisor I want real-time alerts for SLA risk so that I act before breaches.**
- AC1 Alert when a conversation or call queue passes the at-risk threshold; one click to open or reassign.

**US-704 (M) — As a supervisor I want to search transcripts so that I find calls about a topic.**
- AC1 Full-text search in Arabic and English across transcripts in scope; results show call, date, agent, matched line.

---

## E8 — Analytics (MOD-08)

**US-801 (M) — As a supervisor I want standard filters on every report so that numbers are comparable.** — date range, compare to previous period, channel, team, agent, time zone shown, freshness shown.
**US-802 (M) — Overview report** — totals and deltas per 09_metric_definitions.
**US-803 (M) — Calls report** — outcomes, answer rate, ASA, wait, AHT, abandon rate, by queue and number.
**US-804 (M) — Conversations report** — first reply time, backlog, by channel.
**US-805 (M) — Service level report with drill-down** — breach rate, average delay, on-time vs late per day, per agent, list of late items with the rule applied; totals equal the sum of the drill-down.
**US-806 (S) — Team report** — per agent volumes, ASA, AHT, first reply, breaches.
**US-807 (S) — Tickets report** — created (from conversation / standalone), backlog, resolution time.
**US-808 (M) — Export any report table to CSV** — respects scope.

---

## E9 — Organization and access (MOD-09)

**US-901 (M) — As an admin I want to invite users with a role and teams so that people can start working.**
**US-902 (M) — As an admin I want to create teams and group them in departments so that routing and reports follow our structure.**
**US-903 (M) — As an admin I want an audit log so that I can see who changed which setting.** — actor, object, field, old value, new value, time; filter by user, object, date.
**US-904 (M) — As an admin I want to deactivate a user so that leavers lose access and their work is reassigned.** — open conversations and tickets return to team queues.

---

## E10 — Workspace settings (MOD-10)

**US-1001 (M) — SLA rules** per team / channel / priority with targets for first reply and resolution, pause outside hours option, at-risk threshold.
**US-1002 (M) — Transcription settings** — language/dialect, auto summary on/off, who can read transcripts (roles).
**US-1003 (M) — Tags, quick replies, call dispositions, contact fields** — create, edit, archive.
**US-1004 (M) — Data retention** per data type (recordings, transcripts, messages) with warning before deletion.
**US-1005 (S) — Notification preferences** per user (in-app, email).

---

## E11 — Account and platform (MOD-11)

**US-1101 (M) — As an owner I want to see plan, seats and usage so that I control cost.** — seats used, minutes, WhatsApp conversations, transcription minutes this period.
**US-1102 (M) — As an admin I want password policy, sessions and 2FA for admins so that the account is safe.**

---

## E12 — Onboarding and home (MOD-12)

**US-1201 (M) — As a new user I want to accept an invite and set my password so that I can sign in.**
**US-1202 (M) — As an admin I want a setup checklist so that I go live without missing a step.**
- AC1 Steps: organization profile, phone number, call flow published, team created, agent invited, WhatsApp connected; progress %.
- AC2 Each step links to the screen that completes it; checklist hides when done.
**US-1203 (M) — Role homes**
- Admin: setup progress, channel health, operational alerts, quick actions.
- Supervisor: live snapshot (waiting, agents by state, SLA at risk), today's alerts.
- Agent: my open conversations, my tickets, calls to return, my state.
**US-1204 (M) — Global search** across contacts, conversations and tickets (⌘K), scope-aware.
**US-1205 (S) — Help and contact 4DCall support** — help center link, support ticket form (vendor).

---

## Non-functional acceptance (applies to all stories)
- Arabic and English, RTL layout correct in Arabic (D-012).
- Every list has empty, loading, error and no-permission states (12_states_guide).
- Permission checks on the server (08_permissions_matrix).
- Every configuration change is in the audit log.
