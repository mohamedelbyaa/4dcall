# 4DCall — Product Charter

Version: 0.1 | Date: 2026-11-02 | Status: Draft | Owner: Product Owner
Inputs: 00_decision_log.md, 02_feature_inventory.md, 03_hatif_deep_dive.md.

Labels: [CONFIRMED] decided. [ASSUMPTION] working bet, must be validated, can change. [OPEN] unknown.

## 1. One-line
4DCall gives Saudi businesses one unified number where calls and WhatsApp reach the right agent, wait in a real queue when everyone is busy, and stay visible to a supervisor until resolved.

## 2. Problem
[ASSUMPTION, from competitor positioning, not from customer interviews]
- Customer-service teams in KSA run calls and WhatsApp on separate tools or personal phones. Customers repeat themselves; owners cannot see who handled what.
- Simple team-inbox tools (e.g. Hatif) fix shared WhatsApp and calls but do not queue callers or let a supervisor intervene live.
- Contact-center tools (Maqsam, Bevatel, ZIWO) queue and supervise calls but, in advertised material, offer a thinner conversation workflow (no cross-channel SLA timers, internal discussion, tasks).
- Call flows are configured blind: none of the four advertise validating a flow or test-calling it before it goes live.

Evidence status: zero customer interviews. Problem must be validated (section 9).

## 3. Who it is for

| Item | Status | Working value |
|---|---|---|
| Country | [CONFIRMED] D-001 | Saudi Arabia |
| Use case | [CONFIRMED] D-002 | Unified number for customer service, routed to agents via queues |
| Team size | [ASSUMPTION] D-003 | 5–50 agents, with at least one supervisor. Below 5, Hatif-type tools fit better. Above 50, enterprise CCaaS. |
| Buyer | [ASSUMPTION] | Customer-service / operations manager, with owner sign-off in smaller firms |
| Daily users | [ASSUMPTION] | Agents (desktop-first), supervisors, admin |
| Industries | [OPEN] | Pick 1–2 after interviews. Candidates from competitor targeting: clinics, real estate, e-commerce, logistics |

Why 5–50: it is where the need for real queues and live supervision appears, and where Hatif's ring-group model starts to break. Unverified.

## 4. Positioning (D-021, proposed)
For KSA customer-service teams of 5–50 agents who need both a real contact center and a modern shared inbox, 4DCall is the unified-number platform that combines live queues and supervision with cross-channel conversation workflow. Unlike Hatif, it queues and supervises calls; unlike Maqsam, Bevatel and ZIWO, it treats WhatsApp and calls as one tracked conversation with SLA, and it lets admins validate and test call flows before going live.

## 5. MVP scope
[CONFIRMED] D-004 modules: Omnichannel, WhatsApp, Voice, Phone numbers, Supervisor, Contact Center.
[OPEN] D-005: depth inside each module. Team size and timeline unknown, so scope is split into phases. Phase boundaries are proposals.

| Area | Phase 1 (MVP core) | Phase 2 | Later |
|---|---|---|---|
| Numbers | 1 unified number (type per provider), multiple numbers per org | Number porting, more number types | International |
| Call flow (C3) | Visual canvas: hours, holidays, IVR, queue, voicemail. Validation. Draft/publish | Test call simulator, flow change history view | Skills routing |
| Queue (C1) | Queue with hold audio, position/wait message, timeout, overflow, round robin + ring all | Priority/VIP, abandoned callback | Skills |
| Agent workspace | Desktop web: softphone, transfer (cold/warm), call tags, notes, agent states incl. ACW | Click-to-call, concurrent chats | Mobile app |
| WhatsApp (C2) | Shared inbox, one thread per customer with calls, assignment (team, round robin), internal notes, quick replies, Meta templates | Message flow/menu builder, tasks | Broadcast, chatbot |
| SLA and automation (C2) | First-response SLA timer across channels, breach alert | No-reply automations, reassignment rules | Full automation builder |
| Supervisor (C1) | Live wallboard (queues, waiting, agents by state), listen/whisper/barge | Change agent queue on the fly | Keyword alerts |
| Analytics | Call outcomes, missed/abandoned, wait and handle time, SLA breaches, per-agent | Scheduled reports, CSAT | AI topics/sentiment |
| Admin | Users, teams, roles (fixed set), audit log of config changes | Custom roles | SSO |
| AI | — | Call transcript + summary (D-018) | AI agent |
| Language | [OPEN] D-012 | | |

Rule: Phase 1 must deliver C1 + C2 + C3 at minimum depth. If capacity forces a cut, cut Phase 1 breadth (e.g. fewer analytics), not one of C1/C2/C3, because together they are the positioning.

## 6. Out of scope (MVP)
Outbound dialer campaigns, broadcast/marketing, chatbots, AI voice agent, channels beyond WhatsApp (D-020), native mobile app (D-019), CRM beyond lightweight contacts, workforce management, QA scorecards.

## 7. Success metrics
Targets [OPEN] until baseline exists. Definitions to agree in D-013.

Product (pilot)
- Time from signup to first answered call through a queue
- Share of call flows published without errors
- Missed + abandoned rate per customer
- First-response time on WhatsApp vs SLA target
- Weekly active agents per account

Business
- Pilot accounts signed
- Pilot to paid conversion
- Churn reasons

## 8. Constraints and dependencies
- Telephony provider and its capabilities (D-007) decide what queue, IVR, recording and listen/whisper/barge are possible.
- WhatsApp BSP choice (D-006).
- KSA licensing and data residency (D-016). All four competitors advertise CST licensing.
- Recording and live monitoring legality (D-011).
- Team capacity and launch date [OPEN].

## 9. Validation plan (before PRD sign-off)
1. 8–12 interviews with customer-service managers at KSA companies with 5–50 agents. Questions: current tools, how calls and WhatsApp are split, what goes wrong when busy, whether they supervise live, what they pay, who decides.
2. Competitor trials (Hatif, Maqsam; demos for Bevatel, ZIWO) using the scenario in 02_feature_inventory.md section 5.
3. Provider check: can the chosen telephony provider support queue + listen/whisper/barge in KSA.
4. Decide D-003 (team size), D-005 (scope), buyer, 1–2 launch industries.

## 10. Open decisions referenced
D-003, D-005, D-006, D-007, D-011, D-012, D-013, D-014, D-016, D-018, D-019, D-020, D-021.
