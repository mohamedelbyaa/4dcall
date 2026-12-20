# MOD-12 · Onboarding, Home & Personal

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §14 · Sitemap: sections 1, 2, 3 · Decisions: D-025, D-012

## 1. Purpose
How people get into 4DCall and where they land. Sign in and invites, the setup wizard that takes an admin from zero to go-live, the role-based home page, and the personal area (notifications, profile and status, help).

## 2. Scope by phase
| Feature | Phase | Figma |
|---|---|---|
| Sign in, forgot password, accept invite | P1 | Not designed |
| Two-step verification | TBD | — |
| Setup wizard / setup checklist with progress | P1 | Checklist designed on Overview (6 steps: profile, number, call flow, team, invite agent, connect WhatsApp; "4 of 6, 67%") |
| Admin home: setup progress, channel health, operational alerts, quick actions | P1 | Designed (13:1173: quick actions Add user / Configure number / Connect channel, operational alerts) |
| Supervisor home: live snapshot, today's alerts | P1 | Not designed |
| Agent home: my conversations, my tickets, calls to return | P1 | Not designed |
| Global search / jump to (⌘K) | P1 | Designed in header |
| Notifications center | P1 | Bell designed |
| Profile & availability status | P1 | — |
| Org switcher | P1 | Designed in sidebar |
| Help center, contact 4DCall support (vendor ticket) | P1 | Support Ticket form designed (AR + EN) |
| My stats | Idea | — |
| Arabic / RTL | TBD (D-012) | Support Ticket page has AR version |

## 3. Key flows
**3.1 Admin first setup** (11 steps, Journeys board): accept invite → org profile → add number → first call flow → validate → teams, agents, roles → connect channels → SLA + transcription settings → optional AI agent → test and publish → go live.
**3.2 Agent start of day**: sign in → set Available → Agent home → work.

## 4. Business rules
- The setup checklist stays on Admin home until all required steps are done; optional steps can be dismissed.
- Operational alerts link straight to the fix (e.g. "Number +966 11 520 1856 has no call flow" → call flow screen).
- Home content is filtered by role and permissions (D-025).
- Status "Available" is required to receive queue calls (MOD-03).

## 5. Open questions
1. Self-serve signup or sales-led only?
2. Arabic-first (D-012)?
3. What exactly is on Supervisor home vs the Wallboard?
