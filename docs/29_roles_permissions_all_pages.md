# 4DCall — Roles & permissions for every page (hi-fi)

10 Nov 2026 · Owner: Design
Figma `S0LlnIG8piqrSY1bl0bm0j`, new page **04 · Roles & permissions** (`497:16987`). Built on the 18.4 frame from page 03; page 03's 18.4 is untouched.

| Frame | Node | What it shows |
|---|---|---|
| 18.4 All pages (Supervisor) | `497:16988` | 79 pages in 19 areas, grouped like the sidebar (Work, Monitor, Manage, Build, Admin, Me and personal). Per page: See · Create · Change · Delete · Export · Scope. Actions a page does not have show a faint dot |
| 18.4a Roles at a glance | `497:17473` | Same 79 pages × Owner, Admin, Supervisor, Agent. Cell = All / Team / Own / Own + Team / Allowed / — |
| 18.4b New custom role | `497:17958` | Name, Start from, description, default scope. Areas as accordions with a master switch and "n of m pages on". Tickets and Analytics open, checkbox per action, scope chip per page. Summary rail |

## Numbers
Supervisor copy: 48 of 79 pages on. By area: Work 14/16 · Monitor 21/23 · Manage 1/1 · Build 2/12 · Admin 6/20 · Me and personal 4/7. Organization module: 5 of 8 pages on (Queues rows included).

## Queues: one page, under Organization
Queues is three permission rows in the **Organization** module (after Audit log). Supervisor still reaches the same page at Manage › Queues (noted on the view row).
| Row | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| Queues — view | Allowed | Allowed | Team | — |
| Queues — members (add, remove, reorder) | Allowed | Allowed | Team | — |
| Queues — rules and overflow | Allowed | Allowed | Team, read only | — |

Manage module now holds Quick replies only (1 page). Organization has 8 pages: Profile, Users, Teams, Roles and permissions, Audit log, + 3 Queues rows. Routing rules stays in Workspace settings.

## Source and assumptions (confirm)
- Values come from `08_permissions_matrix.md`, extended to every page in the sidebar. Pages the matrix does not name (Campaigns, Billing page, Security, Data and privacy, each Analytics tab, Schedules) are proposals.
- Supervisor on Quick replies and Tags follows the existing 18.4 design, not the matrix text (open question 3 in 08).
- AI insights, Recordings and Call transcripts read conversation content. 18.4b warns when they are on.
- Agent has no Analytics; "My stats" is Agent-only.
- P2 / Later / TBD pages are kept and tagged in the name.
- Default scope (18.4b) is kept; a newly opened page starts at Team.
