# 4DCall — Metric Definitions

Version 0.1 · 3 Nov 2026 · Draft for agreement · Owner: PM / Analyst · Proposes: D-013
Every number in Analytics (MOD-08), the wallboard (MOD-07) and Home screens uses these definitions. A tooltip on each KPI shows the one-line definition; this document holds the full rule.

## 1. General rules
- **Time zone**: the organization's time zone (default Asia/Riyadh); shown on every report.
- **Period**: an event belongs to the period in which it **started** (call start, conversation's first customer message, ticket creation), unless stated otherwise.
- **Business hours**: "business-hours" metrics count only time inside the organization's working hours and outside holidays (MOD-10).
- **Zero vs no data**: 0 = events happened and the value is zero; "—" = no events in the period.
- **Attribution**: a call or conversation is attributed to the agent who handled it last unless stated otherwise; team = the agent's team at the time of the event.
- **Rounding**: durations in m:ss (h:mm above an hour); rates to one decimal.
- **Freshness**: historical reports update at least every 15 minutes; live views update in real time (target ≤ 5 s).

## 2. Calls
| Metric | Definition | Formula / rule | Open point |
|---|---|---|---|
| Inbound calls | Calls received on any of the org's numbers | count | — |
| Answered (inbound) | Inbound calls connected to an agent | count | Calls answered by AI agent counted separately (later) |
| Left in IVR | Caller hung up inside the IVR before reaching a queue or agent | count | — |
| Short abandon | Caller hung up in queue within **5 s** of entering it | count; excluded from abandon rate | Threshold 5 s to confirm |
| Abandoned | Caller hung up while waiting in a queue, after the short-abandon threshold | count | — |
| Missed | Inbound call that reached an agent or ring group (outside a queue) and was not answered, or reached a queue outside hours with no destination | count | Confirm: is "abandoned in queue" also "missed"? Proposal: no, separate |
| Voicemail | Call ended in a voicemail task | count | — |
| Overflowed | Call that left a queue via timeout/overflow to another destination | count | — |
| Outbound calls | Calls placed by agents | count | — |
| Completed outbound | Outbound calls answered by the customer | count | — |
| Customer didn't answer | Outbound calls not answered | count | — |
| Answer rate | Answered ÷ (inbound calls that entered a queue or agent − short abandons) | % | Denominator to confirm |
| Abandon rate | Abandoned ÷ (calls that entered a queue − short abandons) | % | — |
| Speed of answer (ASA) | Time from entering the queue to answer | average of answered calls | — |
| Wait time | Time in queue, answered or not | average | — |
| Longest wait (live) | Longest current wait among callers now in queue | live | — |
| Talk time | Connected time with the customer, excluding hold | average | — |
| Hold time | Time on hold during the call | average | — |
| After-call work (ACW) | Time in ACW state after the call | average | Max ACW per org |
| Handle time (AHT) | Talk + hold + ACW | average of answered calls | Proposal: includes ACW |
| Service level (voice) | Calls answered within **X s** ÷ (calls that entered the queue − short abandons) | % per queue | X = 20 s default, set per queue |
| Transfer rate | Answered calls transferred at least once ÷ answered | % | — |

## 3. Conversations (messaging and threads)
| Metric | Definition | Rule | Open point |
|---|---|---|---|
| New conversations | Threads opened or reopened by a customer message in the period | count | — |
| First reply time | Time from the first customer message (that opens or reopens a thread) to the first **human** reply | average and median; business-hours version | AI replies counted separately |
| Response time | Time from each customer message to the next human reply | average | — |
| Resolution time | Time from open to resolved | average, median | Reopened threads: counted from reopen |
| Open backlog | Threads open (not resolved) at the end of the period | count | — |
| Waiting for reply now | Threads whose last message is from the customer and have no human reply yet | live count | — |
| Reopen rate | Threads reopened within 7 days after resolve ÷ resolved | % | 7 days to confirm |
| By channel | Any metric split by the channel of the customer message | — | — |

## 4. Service level (SLA, conversations and tickets)
| Metric | Definition | Rule |
|---|---|---|
| SLA target | The rule that applies to the thread/ticket (team, channel, priority) | MOD-10 |
| Breach | No qualifying reply (or resolution) before the target time | per rule |
| Breach rate | Breached ÷ items that had an SLA target in the period | % |
| Average delay | Average time past target for breached items | m:ss |
| On-time replies | Items replied within target | count per day |
| SLA pause | Timer pauses outside business hours (if the rule says so) and while "Waiting on customer" (tickets) | proposal |

## 5. Tickets
| Metric | Definition |
|---|---|
| Created | Tickets created in the period, split: from conversation / standalone |
| Backlog | Tickets not Resolved or Closed at period end |
| First response time | Creation → first public reply to the customer |
| Resolution time | Creation → Resolved (excluding time in Waiting on customer if paused) |
| Reopened | Tickets moved from Resolved to Reopened |
| Escalated | Tickets that entered Escalated |

## 6. Agents and teams
| Metric | Definition |
|---|---|
| Active agents | Agents with at least one state change to Available in the period |
| Time per state | Duration in Available, Busy, Break, ACW, Offline |
| Occupancy | (Talk + hold + ACW + chat-handling time) ÷ Available-or-busy time — chat handling time to define |
| Calls per agent / conversations per agent | Count attributed to the agent |

## 7. Identity and AI
| Metric | Definition |
|---|---|
| Contacts linked to a phone | Contacts with at least one phone identity ÷ all contacts |
| Merges / unmerges | Count per week |
| Transcript coverage | Answered calls with a ready transcript ÷ answered calls with a recording |
| Transcript latency | Hang-up → transcript ready, median |
| AI resolved (later) | Conversations closed by the AI agent without handoff |

## 8. Decisions needed
1. Short-abandon threshold (5 s?).
2. Is "missed" separate from "abandoned in queue"? (proposal: yes)
3. Answer-rate denominator.
4. AHT includes ACW? (proposal: yes)
5. Do AI replies count as first reply? (proposal: no, reported separately)
6. SLA pauses while waiting on the customer? (proposal: yes for tickets, no for conversations)
7. Default voice service level: 80% in 20 s?
