# MOD-06 · AI Automation

Version 0.3 · 1 Dec 2026 · Draft · Owner: PM / Design
Catalog: §9 · Sitemap: section 12 · Decisions: D-018, D-022, D-014

## 1. Purpose
Let the admin build **different paths for different cases** without code: when something happens (a message arrives, nobody replies, an SLA breaches, a ticket is created), do a set of steps (reply, assign, create a ticket, notify). Agents get **macros**: saved steps they run with one click. Later, **chatbots and the AI agent** talk to customers and hand off to a person. In P1 the focus is flows that serve the team (agents, supervisors, admins), on every channel.

## 2. Structure (same families as the market, 1 Dec 2026)
| Family | What it is | Market reference | 4DCall |
|---|---|---|---|
| Automations | Runs by itself when an event happens; acts for the team | Hatif automations, Chatwoot automation rules | MOD-06 · Flows 01–04 · P1 |
| Macros | Saved steps an agent runs with one click | Chatwoot macros, Hatif manual run | MOD-06 · Flow 05 · P1 |
| Chatbots / AI agent | Talks to the customer: menu, questions, handoff, AI answers | ZIWO chatbot, Hatif AI agent, Genesys bot flows, Bevatel chatbot | MOD-06 · Flow 06 · P2 (tab visible, empty) |
| Call flows | Routing and IVR for calls | Genesys Architect call flows, Hatif call flows | MOD-03 (link from the Automations tabs) |

Automations page tabs: Automations · Macros · Chatbots (P2) · Call flows ↗.

**Trigger groups** (trigger picker): Calls (missed call, voicemail, call ended) · Conversations (new message, assigned, no agent reply, no customer reply, closed, reopened) · Contacts (tag added, field changed, contact created) · Tickets & tasks (ticket created, status changed, task created, task due) · SLA (at risk, breached) · Manual (macro).

**Step groups**: Messages (send message, send template, send email) · Routing (assign, reassign, notify) · Organize (add tag, update field, create ticket, create task, close) · Flow (wait, condition).

**Template groups**: For agents · For supervisors · For admins · Housekeeping · With customers.

## 3. Omnichannel rules (apply to automations and macros)
- Every trigger has a channel choice: all channels or selected ones (WhatsApp, Instagram, Messenger, Email, Live chat, Voice).
- Time-based triggers (no agent reply, no customer reply) have a limit per channel, e.g. chat 3–10 min, email 4 h. Voice uses the Missed call trigger.
- One customer, one thread: timers and actions use the conversation, and the channel of the last customer message.
- A reply step sends on the channel the customer used last. The system picks: message (WhatsApp inside 24 h, Instagram, Messenger, Live chat), template (WhatsApp after 24 h, voice-only contacts), email (subject + body).
- Macros declare the channels they work on; the agent only sees macros that work on the current conversation's channel.
- Notifications to the team look the same for every channel and carry the channel icon and a link to the conversation.

## 4. Users and access
| Role | Access |
|---|---|
| Admin | Build, test, publish automations and macros for any team; later chatbots and AI agents |
| Supervisor | Create and edit macros for their own team only; view runs & logs; pause a flow (proposal) |
| Agent | Runs macros allowed for their team; sees results in the thread |
Permission module proposal: View automations, Edit, Publish, View runs, Manage macros (scope: all teams / own team), Run macros, Manage chatbots (P2).

## 5. Scope by phase
| Feature | Phase |
|---|---|
| Automations builder: trigger → conditions → steps, draft/publish, validation, test run | P1 |
| Trigger picker with 6 groups and channel badges | P1 |
| Per-channel channels + time limits on triggers | P1 |
| Macros: define, channels, who can use, run from chat center, result in thread | P1 |
| Templates by audience (agents, supervisors, admins, housekeeping, customers) | P1 |
| Run log and step trace | P1 |
| Chatbots: menu, ask a question, handoff with summary | P2 |
| AI agent with knowledge base and handoff rules | P2 / TBD |
| AI voice agent (call-flow task) | Later / TBD |
| Actions & tools: integrations, custom API | P2 |

## 6. Design decisions
- Builder layout: vertical list of steps (like Zapier). A Condition splits into Yes / No columns. Selected step opens its settings in a right panel.
- Separate from the call flow builder (MOD-03), same visual language and components.
- Navigation: own sidebar item "AI automation" (sparkles icon).
- Order: when two automations match, the higher one in the list runs first; drag to reorder.
- Category structure follows the market families above (1 Dec 2026).
- Supervisors can create macros for their own team only; admins for any team (1 Dec 2026).

## 7. Key flows
**7.1 Build an automation** — Automations → New → template or blank → choose trigger (group) → channels + time → condition + steps → Validate → Test run → Publish.
**7.2 Team nudge** — No agent reply (per channel) → agent online? → notify agent → wait 10 min → reassign to team; offline → reassign + notify supervisor.
**7.3 Run a macro** — Agent in a conversation → Macros → only macros for this channel → preview → Run → steps show as events in the thread + toast.
**7.4 Investigate a failure** — Run log → filter Failed → open run → failed step and reason → open the conversation or the automation.

## 8. Screens (Figma: MOD-06 page)
| ID | Screen | Figma |
|---|---|---|
| 12.2a | Automations list with category tabs | Flow 01, F1 |
| 12.2a | Automations empty state with 3 templates | Flow 01, F2 |
| 12.2b | Builder: steps + branches + step settings | Flow 02, B1 |
| 12.2c | Builder: add step menu (4 step groups) | Flow 02, B2 |
| 12.2d | Builder: validation errors | Flow 02, B3 |
| 12.2e | Builder: test run + publish | Flow 02, B4 |
| 12.2j | Builder: choose trigger (6 groups, channel badges) | Flow 02, B5 |
| 12.2k | Builder: trigger channels + per-channel time | Flow 02, B6 |
| 12.2f | Templates dialog (first 3) | Flow 03, T1 |
| 12.2g | Builder from a template, fields to fill | Flow 03, T2 |
| 12.2l | Template library by audience | Flow 03, T3 |
| 12.5 | Run log | Flow 04, L1 |
| 12.5b | Run detail with step trace | Flow 04, L2 |
| 12.2h | Macros tab | Flow 05, M1 |
| 12.2i | Macro builder with omnichannel reply | Flow 05, M2 |
| 4.1 | Chat center: run a macro (filtered by channel, preview) | Flow 05, M3 |
| 4.1 | Chat center: macro result in thread + toast | Flow 05, M4 |
| 12.1 | Chatbots tab, P2 placeholder | Flow 06, C0 |
| — | AI agents, knowledge base, actions & tools | Not designed (P2) |

## 9. Business rules
- A flow cannot be published with an empty branch or a step missing configuration; Publish is disabled and the steps are marked red.
- A WhatsApp message outside the 24-hour window must use a template; the reply step switches to the template automatically.
- Test run and macro preview send nothing; they show what each step would do.
- Loops are blocked unless they pass through a Wait with a max count.
- A macro runs as the agent who clicked it; every step is logged in the thread and the run log.
- A supervisor's macro can only be offered to their own team.
- AI usage is metered (D-014).

## 10. Data
Flow (type: automation | macro | chatbot, trigger, channels, per-channel limits, nodes, edges, version, status, priority), Macro (steps, channels, allowed teams, owner team), FlowRun (flow_id, conversation/ticket id, channel, actor, steps executed, result: done / failed / stopped / skipped, errors, timestamps), AIAgent, KnowledgeSource, HandoffRule, Action (P2).

## 11. Edge cases
- Two flows match the same trigger → order by priority; option "stop other flows".
- Template not approved by Meta → run fails at that step; run detail explains.
- Agent replies while a flow waits → "Stopped · agent replied".
- Customer switches channel mid-wait → the timer follows the latest customer message's channel.
- Macro not available on the current channel → hidden from the agent's list.

## 12. Metrics produced
Runs per flow and per channel, success/failure, stopped by agent reply, macro runs per agent, time saved (proposal), AI resolved vs handed off (P2).

## 13. Open questions
1. Rule-based in P1, chatbots and AI agent in P2 — assumed yes in the designs.
2. Plan limits on number of flows and macros (D-014)?
3. Resolved 1 Dec 2026: supervisors create macros for their own team only; admins for any team.
