# MOD-03 · Voice & Telephony

Version 0.2 · 2 Dec 2026 · Draft · Owner: PM / Eng Lead
Catalog: §1, §2, §3 · Sitemap: section 5 (Softphone) + 11.2, 11.8–11.13 · Decisions: D-002, D-007, D-008, D-009, D-021, D-026
Call Flow Node specs (2 Dec 2026): doc 39 Registry · doc 40 matrix + Phase 2 · doc 41 Routing · doc 42 Call handling. Where this module and those docs differ, the dated decisions in docs 39–42 win.

## 1. Purpose
Everything that makes a phone call work: numbers, the call flow (IVR) that decides where a call goes, real waiting queues, routing to agents, the softphone agents use, recording and transcription. This is where 4DCall beats Hatif: a true queue, agent states, and a call flow you can validate and test before it goes live (C1, C3).

## 2. Users and access
| Role | Access |
|---|---|
| Admin | Numbers, call flows, queues, hours, extensions, audio, blocked numbers, call settings |
| Supervisor | Queue view, change agent queues (if permitted); live calls in MOD-07 |
| Agent | Softphone: answer, call out, transfer, hold, ACW, voicemail, call history |
Permission module: **Voice & Calls** [Fig] (view call records, outbound, call settings, listen to recordings, answer, transfer, hold/resume, voicemail, routing, queues, all call activity, export, access recordings, recording policy, phone numbers, call analytics).

## 3. Scope by phase
| Feature | Phase | Notes |
|---|---|---|
| Unified number(s), multiple numbers per org | P1 | Types depend on provider (D-007) |
| Number detail: flow, default destination, status | P1 | |
| Port / link existing number | P2 | |
| Softphone dock on every screen | P1 | D-026 |
| Inbound, outbound, click-to-call | P1 | |
| Transfer cold/warm, hold/resume | P1 | |
| After-call work (ACW) | P1 | |
| Agent states: Available, Busy, Away, Break, Offline | P1 | D-009 |
| Recording with retention | P1 | Retention in MOD-10; recording is an org/number policy, Flow Node acts within it (DEC-CH-002) |
| Transcription + AI summary per call | P1 | D-026; Arabic dialects (D-012) |
| Voicemail (recorded, transcribed into the thread) | P1 | Card in Chat Center only (DEC-CH-003) |
| Visual call-flow builder, draft/publish | P1 | Designed |
| Flow validation before publish | P1 | Our edge (C3) |
| Test flow / test call | P2 | Our edge; designed as "Test flow" button |
| Version history | P1 | |
| Real queue: hold audio, position + wait announcement, timeout, overflow | P1 | D-021, designed; Flow Node references the Queue object (DEC-RT-001) |
| Ring all, round robin | P1 | Only strategies in routing phase (DEC-RT-003) |
| Skills routing, agent concurrency limits | TBD | D-008; designed in Agent group task |
| Priority / VIP routing, branch/region routing | TBD | Designed in Team routing task |
| Business hours + holidays | P1 | |
| Extensions, internal calls | P1 | |
| Audio library, Arabic TTS | P1 | |
| Blocked numbers | P1 | |
| Abandoned-call callback | P2 | Queue callback not in routing phase (DEC-RT-004) |
| External transfer / forward | P1 | Designed task; allowed countries + plan-gated (DEC-CH-004) |
| AI voice agent task | TBD | MOD-06 |
| Live notes during call | P2 | |
| Number masking | P2 | |
| Conference, pause recording, outbound IVR, dialer, SIP trunk | Idea | |

## 4. Call-flow task library (designed in Figma)
Mapping to Registry Node IDs: doc 39.

| Task | Configuration |
|---|---|
| Start / Incoming call | Number(s) attached |
| Business hours | Schedule, time zone (Asia/Riyadh), when open → next, when closed → next |
| IVR menu | Welcome prompt (required), language AR+EN, input DTMF, timeout, max retries, no-input behavior (repeat), after max retries → route, key mappings, repeat-menu key, add option |
| Queue | Name, members/teams, distribution (round robin / ring all), hold audio, wait announcement (position + estimated wait), announcement interval, timeout, fallback — now held on the Queue object (DEC-RT-001) |
| Connect team / Agent group | Group name, eligibility, availability status, required skills (language, channel), concurrency limits (voice 1, WhatsApp 5), assignment behavior |
| Team routing | Rule name, branch/region, distribution strategy, eligible teams (L1 → L2), priority rules (VIP → priority queue), fallback |
| Transfers / External transfer | Target number or extension |
| Voicemail | Greeting, max length; result = card in chat center |
| Send message template | WhatsApp template after/instead of the call (e.g. missed-call follow-up) |
| AI voice agent | Which AI agent, handoff target |
| Conditions / Branch conditions | Caller known, VIP tag, language, time, custom field |
| Customer information | Look up or collect data (e.g. ask for account number) — collect = `call.collect_input` (DEC-RT-002) |
| Fallback | Play announcement, then next |
| End call | — |

## 5. Key flows
**5.1 Build and publish a call flow (Admin)**: IVR & Call Flow list → New flow → drag tasks from the library → configure each node in the properties panel → Validation panel shows issues ("A destination is required before publishing", "Fallback destination missing") → Save draft → Test flow (P2) → Publish → assign to a number. Only one published flow runs per number.

**5.2 Inbound call**: number → published flow → hours check → IVR → queue (announcements) → agent rings in softphone (thread opens beside it) → talk → end → ACW (disposition, note) → call card in thread (MOD-01). Timeout → overflow (voicemail, callback, other team).

**5.3 Outbound call**: click-to-call from thread/contact/ticket or dialer → choose caller ID number → call logged in the contact's thread with recording and transcript.

## 6. Screens
| ID | Screen | Figma |
|---|---|---|
| 5.1 | Softphone dock (dialer, incoming, active, ACW) | Not designed |
| 5.2 | Voicemail | Task designed; shown as a Chat Center card only, no inbox screen (DEC-CH-003) |
| 5.3 | Callbacks | Not designed |
| 11.2 | Phone numbers | Nav only |
| 11.8 | Call flows list | Designed (56:2498): KPIs Published / Drafts / Numbers assigned / Validation issues, table with version, status, owner |
| 11.8 | Flow editor + node panels | Designed (61:7775…61:10612, 146:5155…146:9289) |
| 11.9 | Queues | Queue node designed; queue list under Organization › Queues (doc 30) |
| 11.10–11.13 | Hours & holidays, Extensions, Audio, Blocked numbers | Not designed |

## 7. Business rules
- A flow cannot be published while any node has a validation error.
- A live path that does not end in a destination (queue, agent, voicemail, transfer, end) auto-hangs-up with end reason "auto"; the builder shows a Warning on that node (DEC-NS-003, DEC-CH-001; replaces "every path must end in a destination").
- Loops are allowed only through IVR "repeat" with a retry limit.
- An unassigned flow shows as "Unassigned" and raises an Admin alert if a number has no flow.
- Queue announcements must not play while the caller is being connected.
- Agent in Busy/Break/Offline/ACW does not receive queue calls; ACW has a max time.
- Recording consent prompt is configurable (legal review, D-011/D-016). A Flow cannot enable recording the org policy forbids (DEC-CH-002).

## 8. Data
Number, CallFlow (version, status, nodes, edges, published_at), Queue, AgentGroup, RoutingRule, Schedule/Holiday, Extension, AudioFile, Call, Recording, Transcript, Voicemail, Callback, AgentStateEvent.

## 9. Edge cases
- Provider outage → fallback number/announcement; Admin alert.
- Caller hangs up in queue → abandoned, optional callback (P2).
- Agent's browser loses microphone permission → softphone shows blocking error before going Available.
- Agent closes the tab during a call → call continues on provider side up to a timeout; warn before closing.
- Publishing a flow while calls are in progress → in-progress calls finish on the old version.

## 10. Metrics produced
Call outcomes (answered inbound, completed outbound, missed, customer didn't answer, left in IVR, abandoned), wait time, speed of answer, handle time, ACW time, abandon rate, service level per queue, IVR option usage, flow drop-off, agent state durations.

## 11. Dependencies
Telephony provider (D-007): queue, recording, listen/whisper/barge, number types. Transcription provider (Arabic). MOD-01, MOD-06, MOD-07, MOD-10.

## 12. Open questions
1. Live transcription during the call?
2. Which routing strategies ship first (D-008)? — Partly resolved: Ring all + Round robin first (DEC-RT-003); skills-based still open.
3. Max ACW time and whether it is per team.
4. Recording consent announcement rules for KSA (D-016).
