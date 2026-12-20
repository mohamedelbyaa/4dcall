# MOD-09 · Organization & Access

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §11 · Sitemap: section 15 · Decisions: D-010, D-025

## 1. Purpose
Who is in the organization, how they are grouped, and what each person may see and do. One app for every role (D-025); the sidebar and every action are filtered by permissions.

## 2. Users and access
Admin (and Super admin). Supervisors may view teams. Permission module: **Users & Teams** [Fig] (view users, invite, edit profiles, deactivate, manage teams, departments, branches, assign users to teams, manage roles, manage permissions, view all users, export user list, manage supervisors, manage agent availability, reset sessions, view user activity log).

## 3. Scope by phase
| Feature | Phase | Figma |
|---|---|---|
| Users: invite, list, edit, deactivate, reset sessions | P1 | Designed (94:3531 agents table: agent, email, role, department, activate) |
| Add agent (name, alias name, email, role, department) | P1 | Designed (108:14986) |
| Teams (name, description, type, members, portfolio) | P1 | Designed (106:11219, 108:12979) |
| Departments | P1 | Designed (in Add team) |
| Branches / regions | P2 | Permission exists; screen not designed |
| Portfolios (group teams by business line) | TBD | Designed (124:5877, 125:8668) |
| Default roles | P1 | Designed (113:5374: Admin, Sup Admin) |
| Custom roles with permission modules | P1 or P2 (D-010) | Designed (127:9430, 139:*) |
| Permission scope: own / team / all | P1 | "within the assigned scope" text in designs |
| Audit log | P1 | Not designed |
| Presence history | P2 | — |

## 4. Structure
Organization → Branches (optional) → Departments → Teams → Users. Portfolios group teams across departments (e.g. Revenue: Sales, WhatsApp Sales). Open question whether Department and Team are both needed.

## 5. Roles and permission modules
Default roles (proposal): Owner, Admin, Supervisor, Agent (designs show "Admin" and "Sup Admin").
Permission modules designed [Fig]: Overview · General settings · Channels · Tickets · Voice & Calls · Conversations · Contacts & CRM · Users & Teams.
Missing modules to add: Analytics & reports (partly in Overview), AI automation, Supervisor live actions (listen/whisper/barge), Billing.
Each permission has a scope: own, team, branch, all.

## 6. Key flows
- **Invite user**: Users → New → email, role, team(s), department → invite email → user accepts (MOD-12) → active.
- **Create custom role**: Roles → Add custom role → name → go module by module, toggle permissions, set scope → save → assign to users.
- **Deactivate user**: their open conversations/tickets return to team queues; history stays.

## 7. Business rules
- At least one Owner/Admin must remain active.
- A user can be in several teams; one primary team for reporting.
- Permission changes apply on next request; active sessions refresh.
- Every change here goes to the audit log (old value → new value).

## 8. Data
User, Team, Department, Branch, Portfolio, Role, Permission (module, action, scope), RoleAssignment, AuditLogEntry (actor, object, field, old, new, time).

## 9. Edge cases
- Removing a permission from a role while a user is inside that screen → show "You no longer have access".
- Inviting an email already used in another 4DCall org → allowed; org switcher (MOD-12).

## 10. Open questions
1. Final role list and whether custom roles are P1 (D-010).
2. Department vs Team: keep both?
3. Portfolios: needed?
