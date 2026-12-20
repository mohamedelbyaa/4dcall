# MOD-08 · Analytics & Reports

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Analyst / Design
Catalog: §10 · Sitemap: section 10 · Decisions: D-013, D-021, D-022, D-018

## 1. Purpose
The most important module after the chat center (stated by the product owner). It turns everything that happens in calls, conversations, tickets and AI into numbers a supervisor or admin can act on. Hatif's live product shows six analytics tabs including written weekly AI insights, sentiment by topic, and SLA drill-down to each conversation (03 §7.6); D-022 commits 4DCall to match that depth. Every chart must answer a decision question (where waiting time grows, which queue is overloaded, which channel builds backlog).

## 2. Users and access
| Role | Access |
|---|---|
| Admin | All analytics, all scopes, exports |
| Supervisor | Their teams/branches |
| Agent | Own stats only (Idea) |
Permission module: **Overview** [Fig] includes view dashboard, live activity, personal metrics, export overview data, branch overview, agent status, queue summaries, channel summaries, KPI cards, team summaries, alerts, compare periods, SLA metrics, missed interactions, schedule dashboard reports, manage dashboard widgets. Voice & Calls: view call analytics, export call reports.

## 3. Principles (Master Doc §17)
1. Every KPI has a written definition (tooltip + definitions page).
2. Date range and timezone always visible (default Asia/Riyadh).
3. Zero is different from "no data".
4. Data freshness visible ("Data: ready · updated 2 min ago").
5. Drill-downs add up to the summary number.
6. Exports follow the same permissions as the screen.
7. No vanity numbers.

## 4. Global controls
Date range (today, 7d, 30d, custom) · compare to previous period · filters: channel, branch, team, agent · timezone · refresh · export.

## 5. Reports
| ID | Report | Contents | Phase | Figma |
|---|---|---|---|---|
| 10.1 | Overview | Total interactions, calls, messages, conversations, first response, rating; deltas vs previous period; daily volume by channel; activity heatmap day × hour | P1 | Designed (34:972 KPIs; 31:1157 Analytics & Reports with filters; 34:3028 heatmap) |
| 10.2 | Calls | Volume trend; outcomes (answered inbound, completed outbound, missed, customer didn't answer, left in IVR, abandoned); outcome trends; answer rate; speed of answer; avg wait; avg duration; by number/queue/flow; queue performance | P1 | Designed (34:3021, 34:3022, 41:8066) |
| 10.3 | Conversations | Message volume, incoming vs outgoing, first reply time, open backlog, waiting now, by channel, identity coverage | P1 | Designed (34:3023 WhatsApp & digital) |
| 10.4 | Tickets | Created (from conversation vs standalone), backlog, first response, resolution time, by category/priority/team, reopen rate | P1 | Not designed |
| 10.5 | Service level | Avg delay, breach rate, breaches; on-time vs late per day; per agent; late replies drill-down with rule; peak hours heatmap | P1 | Designed (199:5578, v0) |
| 10.6 | Team | Team performance (active members, per-member volume); agent performance detail (handled, response-time trend, rating); per-agent heatmap | P1 | Designed (34:3026, 34:3027) |
| 10.7 | CSAT | Avg rating, satisfied %, submitted, response rate, distribution, trend, feedback list with employee/channel/sentiment | P2 | Designed (34:3025) |
| 10.8 | AI insights | Topics treemap (volume × sentiment), topic clusters, AI-suggested tags, highest-risk topics, sentiment by weekday, coaching leaderboards, per-agent sentiment, sentiment × speed scatter | TBD | Not designed |
| 10.9 | AI automation | Resolved by AI, handoffs, unanswered questions, runs per flow/agent | TBD | Not designed |
| 10.10 | Weekly report | Written AI insights with mini trends and links | TBD | Not designed |
| 10.11 | Reports & export | Create export (scope, period, format CSV/PDF), history with status, scheduled reports, CDR export | P2 | Designed (34:972 export history) |
| — | Customers | Total, new, returning, active, inactive, activity trend, primary channel | P2 | Designed (34:3024) |
| 10.12 | Marketing attribution | Conversations per link/campaign | Idea | Not designed |
| — | Customer stage (Sankey) | Only if D-023 | Idea | Not designed |

## 6. Metric definitions (must be agreed — D-013)
| Metric | Proposed definition | Open point |
|---|---|---|
| Missed call | Inbound call that reached a queue or agent and was not answered | Does it include calls that hang up in IVR? |
| Abandoned call | Caller hung up while waiting in queue | Before or after a short-abandon threshold (e.g. 5 s)? |
| Left in IVR | Caller ended the call inside the IVR without choosing | — |
| Answer rate | Answered ÷ inbound calls that reached a queue | Denominator |
| Speed of answer | Time from entering the queue to answer | — |
| Handle time (AHT) | Talk + hold + ACW | Include ACW? |
| First reply time | Customer message received → first human (or AI?) reply | Count AI replies? Business hours only? |
| SLA breach | Reply not sent within the rule's target | Paused outside hours? |
| Resolution time | Opened → resolved | Reopened tickets |

## 7. Business rules
- Real-time numbers (MOD-07) and historical numbers never share a tile.
- When a contact merge happens, historical numbers are not rewritten for closed periods (proposal).
- Transferred calls are attributed to the agent who ended them; handle time is split (proposal).
- Exports over a size limit run in the background and show Processing → Completed/Failed.

## 8. Data
Event store of calls, messages, conversations, tickets, SLA timers, agent states, CSAT, AI runs; daily aggregates per org/branch/team/agent/channel; topic and sentiment results per conversation.

## 9. Edge cases
- Period with no data → empty state, not zeros.
- Partial data from a provider delay → banner "Data for X may be incomplete".
- Agent moved between teams mid-period → attribute by team at time of event.

## 10. Dependencies
All modules emit events. D-013 definitions block final numbers. AI insights depend on transcription + topic/sentiment models (D-018).

## 11. Open questions
1. Which reports are P1 vs later? Proposal above.
2. Close D-013 definitions.
3. Agent self-stats: yes/no?
4. Scheduled reports in P1? (designed as "requires approval")
