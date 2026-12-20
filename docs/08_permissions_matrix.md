# 4DCall — Permissions Matrix (P1 roles)

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design · Proposes: D-010
Source: permission modules designed in Figma (Overview, General settings, Channels, Tickets, Voice & Calls, Conversations, Contacts & CRM, Users & Teams) + modules MOD-01–12.

## 1. Model
- **Role** = a named set of permissions. P1 ships four fixed roles; custom roles come in P2 using the same permission list.
- **Permission** = module + action.
- **Scope** = which records the permission applies to:
  - **Own** — records assigned to or created by the user
  - **Team** — records of the user's teams (and unassigned records routed to those teams)
  - **All** — every record in the organization
- One user has one role. A user can belong to several teams; scope "Team" covers all of them.
- The sidebar shows a section only if the role holds at least one "view" permission in it (D-025).

Legend: **A** = all · **T** = team · **O** = own · **—** = no access · ✓ = allowed (no scope applies)

## 2. Roles
| Role | Who | Notes |
|---|---|---|
| Owner | The account holder (one or two people) | Everything Admin has + billing, delete org, transfer ownership |
| Admin | Sets up and runs the workspace | No daily conversation work by default |
| Supervisor | Leads one or more teams | Team scope; live monitoring |
| Agent | Handles customers | Own + unassigned in own teams |

## 3. Matrix

### Conversations (MOD-01)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View conversations | A | A | T | O + unassigned (T) |
| Reply to customers | A | A | T | O |
| Add internal notes, @mention | A | A | T | O + T (notes only) |
| Assign / reassign / transfer | A | A | T | O (transfer own) |
| Close / reopen | A | A | T | O |
| Send attachments, use quick replies | ✓ | ✓ | ✓ | ✓ |
| Manage tags and priority on a conversation | A | A | T | O |
| Merge conversations | A | A | T | — |
| Read call transcripts and summaries | A | A | T | O |
| Export conversations | ✓ | ✓ | — | — |

### Voice & calls (MOD-03, MOD-07)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| Answer inbound, make outbound calls | ✓ | ✓ | ✓ | ✓ |
| Hold, transfer, keypad | ✓ | ✓ | ✓ | ✓ |
| View call records | A | A | T | O |
| Listen to recordings | A | A | T | O |
| Listen / whisper / barge live calls | A | A | T | — |
| Change own state | ✓ | ✓ | ✓ | ✓ |
| Change another agent's state | A | A | T | — |
| Manage numbers, call flows, queues, hours, audio, blocked numbers | ✓ | ✓ | — | — |
| Publish a call flow | ✓ | ✓ | — | — |
| Manage recording and retention policy | ✓ | ✓ | — | — |

### Tickets (MOD-04)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View tickets | A | A | T | O + T |
| Create (standalone or from messages) | ✓ | ✓ | ✓ | ✓ |
| Edit, change status | A | A | T | O |
| Reply to customer from ticket | A | A | T | O |
| Add internal notes | A | A | T | O + T |
| Assign / reassign | A | A | T | O (to team) |
| Reopen resolved | A | A | T | O |
| Delete | ✓ | ✓ | — | — |
| Manage categories, priorities, ticket SLA | ✓ | ✓ | — | — |
| Export | ✓ | ✓ | T | — |

### Contacts (MOD-05, MOD-02)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View / search contacts | A | A | A | A |
| Create, edit contacts | ✓ | ✓ | ✓ | ✓ |
| Delete contacts | ✓ | ✓ | — | — |
| Merge / unmerge contacts | ✓ | ✓ | ✓ | — (can suggest) |
| Link an identity (e.g. phone) to a contact | ✓ | ✓ | ✓ | ✓ |
| Import / export | ✓ | ✓ | — | — |
| Block a contact | ✓ | ✓ | ✓ | — |
| Manage contact fields | ✓ | ✓ | — | — |

### Channels (MOD-02)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View channels and health | ✓ | ✓ | ✓ | — |
| Connect, edit, disconnect channels | ✓ | ✓ | — | — |
| Manage WhatsApp templates | ✓ | ✓ | — | — |
| Use templates in replies | ✓ | ✓ | ✓ | ✓ |

### Automation (MOD-06)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View flows and run logs | ✓ | ✓ | ✓ (runs on own teams) | — |
| Create, edit, publish, pause flows | ✓ | ✓ | — | — |

### Live & analytics (MOD-07, MOD-08)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| Wallboard | A | A | T | — |
| Real-time alerts | A | A | T | — |
| Analytics reports | A | A | T | — (own stats: idea) |
| Compare periods, drill down | ✓ | ✓ | ✓ | — |
| Export reports | ✓ | ✓ | T | — |

### Organization & settings (MOD-09, MOD-10, MOD-11)
| Action | Owner | Admin | Supervisor | Agent |
|---|---|---|---|---|
| View users and teams | ✓ | ✓ | T | — |
| Invite, edit, deactivate users | ✓ | ✓ | — | — |
| Manage teams and departments | ✓ | ✓ | — | — |
| Assign roles | ✓ | ✓ (not Owner) | — | — |
| View audit log | ✓ | ✓ | — | — |
| Workspace settings (hours, SLA, fields, tags, dispositions, transcription) | ✓ | ✓ | Tags + quick replies | — |
| Billing, plan, invoices | ✓ | — | — | — |
| Security settings | ✓ | ✓ | — | — |
| Delete organization, transfer ownership | ✓ | — | — | — |

## 4. Rules
1. Scope is checked on the server for every screen, export and (later) API call — hiding a button is not enough.
2. A record visible through any path (assigned, team, mention) counts as visible.
3. Being @mentioned gives read access to that conversation even outside scope (proposal).
4. Listen / whisper / barge events and every permission change go to the audit log.
5. At least one active Owner must exist; the last Owner cannot be demoted or deactivated.
6. Losing a permission mid-session: the next request returns "You no longer have access to this" and the screen closes gracefully.

## 5. Open questions
1. Should agents see conversations of their whole team, or only their own + unassigned? (privacy vs. collaboration)
2. Does Admin take conversations, or is Admin purely configuration?
3. Does a Supervisor need to edit call flows for their team's queue?
4. Is "Owner" a role or a flag on an Admin?
