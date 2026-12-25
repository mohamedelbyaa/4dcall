# Organization (MOD-13)

The tabs of `/organization`: Profile, Users, Teams, Roles & permissions and Audit log live here.
Queues comes from `voice-telephony`. SLA rules is not designed yet, so its tab is "soon".

- `lib/access.ts`: who sees what. An Owner or Admin manages; a Supervisor sees their own team; an
  Agent sees nothing. Only the Owner deletes the organization or transfers it.
- `lib/permissions.ts`: the matrix on the Roles page (docs/08), as data. It is not what grants access.
- `services/`: mock reads and writes. Every write also adds an audit entry, as the API will.
- People are the single list of users. Agents (`supervisor-quality`) read them from here.

Left out on purpose: two-step verification (not in P1) and custom roles (P2, shown as "soon").
