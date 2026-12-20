# MOD-07 · Supervisor & Quality

Version 0.2 · 30 Nov 2026 · Draft · Owner: PM / Design
Catalog: §3A · Sitemap: sections 8 (Live), 9 (Quality) · Decisions: D-011, D-021, D-009, D-035

## 1. Purpose
Give supervisors real-time control of the operation and the material to coach their team. Live: what is happening now (queues, waiting callers, agent states) and the ability to step into a call (listen, whisper, barge) or move work (reassign). Quality: recordings and transcripts to review, CSAT feedback, and coaching. This is 4DCall's clearest gap over Hatif, which has no supervisor capability (D-011).

Live = real time only. History and trends live in Analytics (MOD-08).

## 2. Users and access
| Role | Access |
|---|---|
| Supervisor | Full, scoped to their teams |
| Admin | View |
| Agent | None (sees own stats in MOD-08 if enabled) |
Permissions: Overview module has "view live activity", "view agent status", "view queue summaries", "view alerts" [Fig]; Voice & Calls has "listen to call recordings", "access call recordings" [Fig]. Listen/whisper/barge need explicit permissions (to add).

## 3. Scope by phase
| Feature | Phase |
|---|---|
| Wallboard: queues, waiting, longest wait, agents by state | P1 |
| Wallboard queue drill-down, full screen / TV mode | P1 |
| Live calls list with listen / whisper / barge | P1 (provider-dependent, D-007; legal check) |
| Reassign live conversation or call | P1 |
| Real-time SLA alerts | P1 (automatic, D-035) |
| Waiting for reply now (messaging) | P1 |
| Agent presence now | P1 |
| Change agent state (Available / Break / Offline) | P1 (moved from P2 on 30 Nov 2026) |
| Change agent queues on the fly | P2 |
| Presence history, activity heatmap | P2 |
| Recordings & transcripts library with search | P1 |
| Coaching notes on a call, shared with the agent | P1 |
| CSAT responses review | P2 |
| QA scorecards | Later |
| AI QA scoring, keyword alerts, geolocation | Idea |

## 4. Key flows
**4.1 SLA at risk**: automatic alert (toast + bell) → supervisor opens the conversation → assigns to an available agent → if nobody acts, the item shows as breached.
**4.2 Help on a live call**: Live calls → select call → Listen (silent) → Whisper (agent hears, customer does not) → Barge (both hear) → Leave. Each action is logged. If the agent drops during barge, the call stays with the supervisor (transfer, mute, end).
**4.3 Coaching from transcripts**: Quality → search transcripts ("refund", "cancel") → open call → player with synced transcript and summary → add coaching note at a timestamp → share with agent.
**4.4 Change an agent's state**: Agents · Live now → Change state → new state + reason → agent gets a notification with the supervisor's name and reason. If the agent is on a call, the change starts after the call.

## 5. Screens (Figma: MOD-07 page)
| ID | Screen | Figma |
|---|---|---|
| 8.1 | Wallboard | Designed (Flow 01) |
| 8.1b | Wallboard · queue drill-down sheet | Designed (Flow 01) |
| 8.1c | Wallboard · full screen / TV (no customer names) | Designed (Flow 01) |
| 8.1d | Wallboard · connection lost | Designed (Flow 01) |
| 8.2 | Live calls | Designed (Flow 02) |
| 8.2b | Live calls · listening session | Designed (Flow 02) |
| 8.2c | Live calls · barge, agent left | Designed (Flow 02) |
| 4.1 | Chat center · agent sees whisper banner | Designed (Flow 02) |
| 17.1b | Agents · Live now | Designed (Flow 03) |
| 17.1c | Agents · change state dialog | Designed (Flow 03) |
| 4.1 | Chat center · agent told about state change | Designed (Flow 03) |
| 2.2b | Supervisor home · SLA alert toast | Designed (Flow 04), plus copies of S2, T1, S3 from MOD-01 |
| 9.1 | Recordings & transcripts · search | Designed (Flow 05, R1) |
| 9.1b | Call detail · player, transcript, summary, coaching | Designed (Flow 05, R2) |
| 9.1c | States: no results, no permission, transcript processing | Designed (Flow 05, R3) |
| 9.2 | CSAT responses | Partly (CSAT analytics frame 34:3025 with feedback list) |
| 9.3 | QA scorecards | Not designed (Later) |

## 6. Business rules
- Live views refresh in real time and show "updated X s ago"; never mix with historical numbers on the same tile (Master Doc 15.6).
- When the live connection drops, the wallboard says so, shows how old the numbers are, and dims them.
- Listen/whisper/barge only on calls of the supervisor's teams; every use is in the audit log.
- Agents see a banner during whisper and barge. Silent listen shows no banner; the monitoring policy is shown to agents (and customers, per legal review).
- Supervisors cannot read restricted conversations unless permitted.
- TV / full screen mode hides customer names.
- Recordings search covers only calls of the user's teams.

## 7. Data
LiveQueueState, AgentPresence/StateEvent (incl. changed_by, reason), MonitoringSession (supervisor, call, mode, start, end), CoachingNote (call, timestamp, author, shared_with), QAScorecard (later).

## 8. Edge cases
- Provider does not support whisper → hide the action, do not show disabled forever.
- Supervisor barges and the agent drops → call stays with supervisor.
- Agent on a call when the supervisor changes their state → change applies after the call.
- Transcript not ready yet → recording plays, transcript and summary show "processing".

## 9. Metrics produced
Monitoring sessions per supervisor, interventions, reassignments, time to intervene after an alert, coaching notes per agent, forced state changes per agent.

## 10. Dependencies
Telephony provider (D-007), MOD-03 (queues, states), MOD-01 (reassign, SLA screens S2/S3, assign T1), MOD-08 (history), MOD-09 (permissions, audit log), legal (D-011, D-016).

## 11. Open questions
1. Which provider supports listen/whisper/barge (D-007)?
2. Resolved 30 Nov 2026: agents see a banner during whisper and barge, not during silent listen.
3. Resolved 30 Nov 2026: TV / full screen wallboard is in P1.
