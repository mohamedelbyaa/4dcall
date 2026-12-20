# MOD-13 · SLA Manager

Version 0.3 · 16 Nov 2026 · Draft · Owner: PM / Design
Benchmark: Chatwoot SLA policies (Business plan) · Related: MOD-10 (working hours, shared rules), MOD-01 (SLA timer on thread), MOD-04 (ticket SLA), MOD-06 (SLA breach triggers), MOD-07 (real-time SLA alerts), MOD-08 §10.5 (Service level report) · Metrics: 09_metric_definitions §4 · Decisions: D-021

## 1. Purpose
Define how fast each conversation and ticket must get a human reply and a resolution, track the clock on every item, warn before breach, and report what was late and why. One rule set, applied to threads and tickets, so supervisors see the same truth on the wallboard, in the thread, and in the report.

Location: **SLA policies is a tab on the Organization page (sitemap section 15)**, next to Profile, Users, Teams, Queues, Roles & permissions and Audit log. Decided 16 Nov 2026: admin-level configuration lives with the organization, not in a separate settings page. New sitemap IDs: 15.6 SLA policies, 15.6b SLA policy editor.

## 2. Users and access
- Admin: creates and edits SLA policies (the SLA tab on Organization; MOD-10 keeps the shared working hours the pause rule reads).
- Supervisor: sees breaches and at-risk items, reassigns from the list, reads the report.
- Agent: sees the timer on each thread and ticket it owns, read only.
- Permission: SLA policies edit = Admin; view = Admin, Supervisor; timers = all roles.

## 3. Scope by phase

### P1 (in)
- SLA policy list: name, status (on/off), priority order, applies-to filter.
- Applies-to filter: team, channel, priority, label or tag, ticket category. Empty filter = catch-all.
- Targets per policy: first response, next response (after customer message), resolution. Each target in minutes or hours, with an on/off switch.
- Business hours: pause clock outside working hours (MOD-10 Working hours). Per-policy switch.
- Pause while waiting on customer: on for tickets, off for conversations (proposal, see §8).
- At-risk threshold: alert when X% of target is used (default 80%). Breach alert at 100%.
- Live timer on thread header (MOD-01) and ticket detail (MOD-04): time left, colour by state.
- Real-time alerts to supervisors (MOD-07 US-703) with one-click open or reassign.
- Breach record per item: policy, target, due time, actual time, delay, paused time.
- Report: MOD-08 §10.5 Service level, with drill-down to each late item and the rule applied.

### P2 (out)
- Escalation chains (notify manager, reassign to next level) beyond the single reassign in MOD-06.
- Per-customer or contract-level SLA tiers.
- Holiday calendars per policy (uses org holidays only in P1).
- SLA on voice queues as a separate policy (voice service level stays in MOD-03 queue setting).
- SLA forecasting and staffing suggestions.
- Customer-facing SLA messages (auto-message promising a time).

## 4. Key flows

### 4.1 Create a policy
1. Admin opens Organization, then the SLA policies tab, clicks New policy.
2. Names it, sets applies-to filter.
3. Sets targets (first response, next response, resolution), turns on or off business-hours pause and waiting-on-customer pause.
4. Sets at-risk threshold.
5. Previews: sample item with the timer it would get, and which existing policy it overlaps with.
6. Saves as on. Overlapping policies show a warning, the most specific one wins (see §5).

### 4.2 Item gets a clock
1. Item enters scope (new conversation, customer message, new ticket).
2. System finds the matching policy (most specific first).
3. Creates an SLA application with due times for each target.
4. Timer starts. Pause intervals are recorded, not hidden.
5. Reply by a human stops the first-response or next-response clock.
6. Resolution stops the resolution clock. Reopen starts it again (MOD-04 rule).

### 4.3 At risk and breach
1. At the threshold, item turns amber in the list and sends a supervisor alert.
2. At 100%, item turns red, breach is recorded once, and a breach alert is sent.
3. Supervisor opens the item or reassigns it from the alert.

### 4.4 Report
1. Supervisor opens Service level (MOD-08 §10.5).
2. Breach rate, average delay, and on-time vs late per day show with the MOD-08 global controls.
3. Clicking a number opens the late items, each with its policy and delay.

## 5. Business rules
- Matching order: team + channel + priority (most specific) beats team only, which beats channel only, which beats the catch-all policy. Ties resolved by the policy list order.
- Only one policy applies to an item at a time.
- Changing a policy does not move the due time of open items already clocked (proposal). New items get the new rule. The editor header shows the count of open items that keep the old rule.
- Turning off a policy stops new clocks. Open clocks keep running until the item closes, so no silent drop.
- Business-hours pause uses the same working hours as call flows (MOD-10). Changing hours shows what it affects (MOD-10 rule).
- A breach is recorded once per target per item, even if the item is reopened (reopen creates a new application, the old breach stays).
- Targets are in minutes; display rounds to m:ss in the timer and to hours in settings.
- Every SLA change goes to the audit log (MOD-09).

## 6. States
Six timer states, built as the **SLA Timer** component (see §9):
- On track — green, time left.
- At risk — amber, past the threshold.
- Breached — red, with the delay since due time.
- Paused — grey, with the reason (outside hours, waiting on customer) and when it resumes.
- Met — green, replied or resolved before the target.
- No SLA — grey, no policy matched. Counted as "items without SLA" in the report, never as on time.

Other states: policy off (no new clocks; open items keep state until closed); empty list ("No SLA policies yet. Items use no targets until you add one." with a create button).

## 7. Data
- SLAPolicy: id, name, enabled, priority order, filter (team, channel, priority, labels, ticket categories), pause_business_hours, pause_waiting_on_customer, at_risk_percent.
- SLATarget: policy_id, type (first_response, next_response, resolution), minutes, enabled.
- SLAApplication: item_type (conversation, ticket), item_id, policy_id, started_at, due_at per target, paused intervals, status per target (running, met, breached, paused).
- SLABreach: application_id, target type, due_at, actual_at, delay_seconds, recorded_at.

## 8. Open questions
1. Waiting on customer pause: on for tickets, off for conversations (proposal in 09 §8 item 6). Confirm.
2. Do open items move to a new policy when it changes, or keep the old clock? (proposal: keep)
3. Default targets for pilots. Working defaults in the design: first response 15 min, resolution 4 h (enterprise) and 24 h (callbacks). Confirm with pilot teams.
4. Is next response needed in P1, or first response and resolution only? It is drawn in the editor; cut it if P1 is tight.
5. Can one item breach two targets, and does it count twice in breach rate? (proposal: counts per item, not per target)
6. Who receives breach alerts when no supervisor is online?

## 9. Design status — built
Figma file `S0LlnIG8piqrSY1bl0bm0j`, page **03 · App (hi-fi)**.

| ID | Screen | Node | x |
|---|---|---|---|
| 15.6 | Organization · SLA policies | `593:21666` | 33940 |
| 15.6b | Organization · SLA policy editor | `593:22321` | 35480 |

Both are built on the Organization shell (clone of 18.1b), so sidebar, header, breadcrumb and the Organization tab bar are shared. A seventh tab, **SLA policies**, was added to the tab nav and is set Active on both screens; Profile is set Inactive.

**15.6 contents:** four KPI tiles (open items with SLA, at risk now, breached today, items without SLA), and a Policies card with a header line explaining the matching rule, a New policy button, and four sample policies with their targets, pause rules and status.

**15.6b contents:** Cancel and Save policy in the title row; a Policy form (name, applies-to, three targets, two clock-rule toggles, at-risk threshold) and a Timer states panel showing all six states with a one-line explanation each.

**Components used:** project `Badge` (Status: Success / Neutral / Info) for policy status · project `KPI` for the metric tiles, icon hidden and the delta arrow tinted per state instead of always green · project `Toggle row` for the clock rules · 4dcall shadcn `Input` (Size Regular, State Value) for every field · 4dcall shadcn `Button` (Primary / Outline) for the actions · project `Tab` for the nav.

**New component:** `SLA Timer` component set on the Design System page, node `593:22272`. One variant per state (On track, At risk, Breached, Paused, Met, No SLA), with a `Time` text property. Use it on the thread header (MOD-01) and ticket detail (MOD-04).

**Prototype links:** New policy and each policy row open 15.6b; Cancel and Save policy return to 15.6; the SLA tab on 15.6b returns to 15.6; the Profile tab returns to 18.1b.

### Known debt
- The project `Toggle row` component has **no On/Off variant** — it ships one dark switch graphic. The on state is faked in the editor by tinting the switch primary blue and pairing it with a Badge. Add a State variant to the component and replace the override.
- `Card` is still a drawn frame on these screens rather than the project `Card` component.
- The at-risk and breach states do not yet appear in the conversation and ticket list views (MOD-01, MOD-04).
- The Service level report (10.5) still needs the drill-down column showing which policy applied.
