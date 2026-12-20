# MOD-01 · Chat Center

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §4 · Sitemap: section 4 · Decisions: D-024, D-026, D-027, D-028

## 1. Purpose
The chat center is the core of 4DCall. It is one place that holds every contact and every conversation, whatever channel it came from. A voice call is part of the same conversation as a WhatsApp message: the call appears as a card with its recording, a full transcript the agent can read, and an AI summary. Agents work almost all day here.

## 2. Users and access
| Role | Access |
|---|---|
| Agent | Own conversations + unassigned + own team (scope set by role) |
| Supervisor | All conversations of their teams; can reassign, read transcripts |
| Admin | Not a daily user; access by permission (D-010) |
Permission module: **Conversations** (view, reply, assign, close, attachments, saved replies, private notes, reopen, transfer, view all, export, merge, tags, priority, history) [Fig].

## 3. Scope by phase
| Feature | Phase | Notes |
|---|---|---|
| One thread per contact, every channel in one timeline | P1 | D-024, D-026 |
| Call card: recording + transcript + AI summary | P1 | D-026. Live transcript during call: open question |
| Voicemail as a card with transcript | P1 | |
| Reply on any connected channel from one composer | P1 | Channel picker on the composer |
| List views: Mine, Unassigned, My team, All, Resolved | P1 | |
| Filters: channel, tag, status, assignee, team, waiting for reply, unread, date | P1 | |
| Assign / reassign / transfer to person or team | P1 | |
| Auto-assign (round robin, team) | P1 | Config in MOD-03/MOD-06 |
| Internal notes and @mentions | P1 | Visibly different from customer replies |
| Quick replies, attachments | P1 | |
| Tags, priority | P1 | |
| Close and reopen | P1 | |
| **Create ticket from selected messages** | P1* | D-027. *Phase follows the ticket system (MOD-04) |
| Contact panel (profile, fields, past conversations, tickets, notes) | P1 | Shares data with MOD-05 |
| Cross-channel SLA timer on the thread | P1 | Rules in MOD-10 |
| Merge conversations | P1 | Usually a side effect of merging contacts (MOD-02) |
| AI agent activity + handoff with context | TBD | MOD-06 |
| Conversation summary over full history | TBD | D-018 |
| AI call suggestions (extract data from call) | TBD | |
| Tasks from a message | P2 | |
| Smart reconnect to last agent | P2 | |
| Team chat (agent to agent) | Later | |

## 4. Key flows

**4.1 New inbound message from a known contact**
1. Message arrives on a channel (MOD-02).
2. Identity match finds the contact → message is added to the contact's open thread. If the thread is closed, it reopens (or a new thread starts — rule open, §12).
3. SLA timer starts if no timer is running.
4. Routing assigns it (or it stays Unassigned).
5. Assignee gets a notification.

**4.2 Call handled by an agent**
1. Agent answers in the softphone dock (MOD-03). The thread for that caller opens next to the softphone.
2. Agent can read history while talking.
3. Call ends → after-call work (tag, disposition, note).
4. A call card is added to the thread: duration, direction, outcome, recording, transcript, AI summary. Transcript and summary appear when processing finishes; the card shows a "processing" state until then.

**4.3 Reply on another channel**
1. Agent opens a thread with history on WhatsApp and Instagram.
2. Composer defaults to the channel of the last customer message.
3. Agent can switch channel. WhatsApp outside the 24-hour window forces a template (MOD-02).

**4.4 Create ticket from messages (shortcut)** — D-027
1. Agent selects one or more messages, or highlights part of a call transcript.
2. Clicks "Create ticket".
3. Ticket form opens pre-filled: contact, channel, subject (AI suggestion or first line), description = the selected excerpt with timestamps.
4. Agent picks assignee (agent or department/team), priority, category.
5. Ticket is created and linked: the thread shows a "Ticket INC-… created" event; the ticket shows the source excerpt and a link back.

**4.5 Resolve**
1. Agent marks the conversation resolved. SLA timer stops.
2. Optional CSAT survey is sent (P2).

## 5. Screens
| ID | Screen | Figma |
|---|---|---|
| 4.1 | Conversation list | Partly (Channels page, conversation list column) |
| 4.2 | Conversation (thread, composer, call card) | Designed (frame 52:24855): thread, call recording 01:29, "call summary", reply box |
| 4.3 | Contact panel | Designed (61:12436): contact detail, tags, notes, recent activity |
| 4.4 | Tasks | Not designed |
| — | Create-ticket-from-selection interaction | Not designed |

## 6. Business rules
- One contact = one thread. Channels never create separate threads for the same contact (D-024).
- Every message and call keeps its channel badge in the timeline.
- Internal notes are never sent to the customer; they look different (color, label) and need a separate send action.
- Only one agent owns a thread at a time; others can be @mentioned.
- A ticket created from a thread does not close the thread.
- Selected excerpt is copied into the ticket at creation time (snapshot). Later edits in the thread do not change the ticket.
- Transcripts follow MOD-10 visibility rules (who can read transcripts).

## 7. Data
- **Conversation**: id, contact_id, status (open, pending, resolved), assignee_id, team_id, priority, tags, sla_timer_id, opened_at, resolved_at, last_customer_message_at.
- **Message**: id, conversation_id, channel, direction, author (contact / user / AI agent / system), type (text, media, template, note, event), body, attachments, sent/delivered/read/failed status, timestamps.
- **Call** (in thread): id, conversation_id, direction, from, to, number_id, queue_id, agent_id, outcome, duration, recording_url, transcript_id, summary, disposition.
- **Transcript**: id, call_id, language, segments [speaker, start, end, text], status.
- **Ticket link**: ticket_id, conversation_id, message_ids[] or transcript range.

## 8. States
Conversation: Open → Pending (waiting on customer) → Resolved → (customer writes) → Open.
Call card: Ringing → In progress → Ended → Processing → Ready (transcript + summary) / Failed (transcript failed, recording still available).

## 9. Edge cases and errors
- Message from an unknown sender on a social channel → new contact "not linked to a phone" (MOD-02).
- Two agents reply at the same time → show "X is typing / replied" and prevent duplicate sends.
- Thread reassigned while an agent is drafting → keep the draft, show a warning.
- WhatsApp send fails (outside 24h, template rejected, number blocked) → show failed state with reason and retry.
- Transcript fails → card still shows recording; "Transcript unavailable" with retry.
- Very long threads → load older history on scroll; jump to date.
- Contact merge while thread is open → threads combine; open agent sees a banner.

## 10. Metrics produced
First reply time, response time, resolution time, open backlog, waiting for reply now, conversations by channel, reopen rate, tickets created from conversations, SLA on-time vs breached (MOD-08).

## 11. Dependencies
MOD-02 (channels, identity, merge), MOD-03 (softphone, calls, recording), MOD-04 (tickets), MOD-05 (contact panel), MOD-06 (AI agent, automation), MOD-10 (SLA, tags, quick replies, transcription), providers D-006/D-007, transcription provider (Arabic dialects, D-012).

## 12. Open questions
1. Transcript live during the call, or only after it ends?
2. When a closed thread gets a new message: reopen the same thread, or start a new one inside the same contact timeline?
3. Can an agent see the full history of a contact owned by another team (privacy scope, D-010)?
4. Does every call get a summary automatically, or on demand (cost, D-014)?
