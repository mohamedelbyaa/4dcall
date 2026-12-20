# MOD-04 · Tickets

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §6 · Sitemap: section 6 · Decisions: D-027

## 1. Purpose
A regular ticket system for work that needs follow-up beyond a single reply: tracked, assigned to an agent or department, measured against an SLA, and closed. What makes it 4DCall-specific is a **shortcut**: any message (or part of a call transcript) in the chat center can become a new ticket in one step, already filled in and linked to the conversation it came from. The shortcut is only a faster way to create a ticket; the ticket itself is a normal ticket.

## 2. Users and access
| Role | Access |
|---|---|
| Agent | Create, view own/team tickets, reply, notes, change status, reassign (if permitted) |
| Supervisor | All team tickets, assign, escalate, merge, export |
| Admin | Ticket settings (categories, priorities, statuses, fields, SLA, routing) |
Permission module: **Tickets** [Fig] (view, create, edit, delete, internal notes, reply to customers, merge, link related, assign, manage status, view all, export, categories, priorities, SLA, reopen).

## 3. Scope by phase
Phase of the ticket system as a whole is **to confirm** (asked 2026-11-03). Proposed:
| Feature | Phase |
|---|---|
| Create standalone ticket | P1 |
| Create ticket from selected messages / transcript (shortcut) | P1 |
| List (table) + board (Kanban) views | P1 |
| Views: Mine, Unassigned, My team, All, Overdue, Escalated, Closed | P1 |
| Search and filters | P1 |
| Ticket detail with linked thread, contact, activity | P1 |
| Reply to customer from ticket on original channel | P1 |
| Internal notes | P1 |
| Assign to agent or department/team | P1 |
| Statuses, priorities, categories | P1 |
| Ticket SLA (first response, resolution) | P1 |
| Reopen | P1 |
| Merge, link related | P2 |
| Custom fields | P2 |
| Routing and escalation rules | P2 |
| Export | P2 |
| Ticket analytics | P1 (basic) |

## 4. Key flows
**4.1 Shortcut from a conversation**
1. In a thread, agent selects one or more messages, or highlights part of a call transcript.
2. "Create ticket" → form pre-filled: contact, account, channel, subject suggestion, description = excerpt with timestamps and speaker.
3. Agent sets assignee (person or department), priority, category; can attach files.
4. Save → ticket ID (e.g. INC-89410-SA) → event in the thread "Ticket created" with link; customer optionally notified with the ticket number.

**4.2 Standalone ticket**
1. Tickets → Create ticket.
2. Fill: subject, description, contact (search or create), account, channel, priority, status, category, assignee, attachments.
3. Save → ticket in list/board.

**4.3 Work a ticket**
1. Assignee opens detail: description, source excerpt, contact detail, notes, recent activity, linked thread with call recording + summary.
2. Reply to customer (goes out on the channel of the source conversation, or a chosen linked channel) or add internal note.
3. Change status: In progress → Waiting on customer (SLA paused, proposal) → In progress → Resolved.
4. Reassign or escalate with a reason.

**4.4 Close**: Resolved → auto-close after N days without customer reply (proposal) → Closed. Customer reply on a resolved ticket → Reopened.

## 5. Screens
| ID | Screen | Figma |
|---|---|---|
| 6.1 | Ticket list / board | Designed (41:5439 board by status; 79:3945 card list; 79:5151 table) |
| 6.2 | Ticket detail | Designed (76:3298): ID, estimated response, first-response countdown, state, priority, channel, contact detail, notes, activity, thread with call recording and summary, reassign, resolve |
| 6.3 | New ticket | Designed as modal (163:5548) and full form (Support Ticket page, AR + EN) |
| — | Create-from-selection in thread | Not designed |

## 6. Business rules
- A ticket always has a contact; it may or may not have a source conversation.
- The source excerpt is a snapshot; it is not edited when the thread changes.
- One conversation can create many tickets; one ticket has at most one source conversation (more can be linked).
- Ticket SLA is separate from conversation SLA.
- Only users with "Delete tickets" can delete; deletion is logged.
- The vendor support form (Help & support, MOD-12) is not part of this ticket system.

## 7. Data
**Ticket**: id, number (prefix + sequence + region), subject, description, contact_id, account_id, channel, source_conversation_id, source_excerpt, status, priority, category, assignee_id, team_id/department_id, sla (first_response_due, resolution_due, paused), tags, custom_fields, attachments, created_by, timestamps, linked_ticket_ids, merged_into.

## 8. States
New → Assigned → In progress → (Waiting on customer ↔ In progress) → (Escalated → In progress) → Resolved → Closed. Resolved → Reopened → In progress. (Board on the Journeys FigJam section.)

## 9. Edge cases
- Ticket created from a thread on a channel that is now disconnected → reply falls back to another linked channel or is blocked with a clear message.
- WhatsApp 24h window closed → reply from ticket requires a template.
- Assignee deactivated → tickets return to the team queue.
- Merging tickets with different SLAs → keep the earliest due time.

## 10. Metrics produced
Created (from conversation vs standalone), backlog, first response time, resolution time, SLA met/breached, by category/priority/team/agent, reopen rate, escalations.

## 11. Dependencies
MOD-01 (selection and link), MOD-02 (reply channel), MOD-06 (automation: create ticket step, ticket triggers), MOD-08, MOD-10 (ticket settings, SLA).

## 12. Open questions
1. Ticket system in P1?
2. Does SLA pause while waiting on the customer?
3. Auto-close after how many days?
4. Is "department" a separate object from "team" (MOD-09)?
