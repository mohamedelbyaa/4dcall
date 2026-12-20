# MOD-05 · Contacts & CRM

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §8 · Sitemap: section 7 · Decisions: D-024, D-026, D-023 (open)

## 1. Purpose
The customer record behind every conversation. The same contact appears in the chat center (as the contact panel) and here (as a full list and profile). It holds identities across channels (MOD-02), custom fields, notes, tags, lifecycle stage, and the unified timeline of calls, messages and tickets. It is a lightweight CRM, not a full sales CRM.

## 2. Users and access
All roles, scoped by permission. Permission module: **Contacts & CRM** [Fig] (view, create, edit, delete, merge duplicates, view interaction timeline, manage companies, import, export, view all, tags, ownership, consent preferences, search, CRM integrations).

## 3. Scope by phase
| Feature | Phase |
|---|---|
| Contact list with search, filters (creator, company, segment, tag, stage), pagination | P1 |
| Contact profile: details, custom fields, tags, notes, unified timeline, tickets | P1 |
| Companies (accounts) | P1 |
| Owner, creator, access scope | P1 |
| Import / export (CSV) | P1 |
| Duplicate detection and merge / unmerge | P1 (shared with MOD-02) |
| Block contact | P1 |
| Lifecycle stage labels | P1 |
| Consent preferences | P2 |
| Segments / saved filters | P2 |
| CRM integrations | TBD |
| Sales pipeline / funnel | TBD (D-023) |

## 4. Key flows
- **Find a customer**: Customers → search by name, phone, email, company → profile.
- **Edit fields**: profile → Contact Detail → edit; custom fields defined in MOD-10.
- **Add note**: notes thread, timestamped with author.
- **Import**: upload CSV → map columns → preview duplicates → import → report (created, updated, skipped).
- **Merge**: see MOD-02 §4.5.

## 5. Screens
| ID | Screen | Figma |
|---|---|---|
| 7.1 | Contact list | Designed (43:9607): name, role at company, stage label, interactions count, export, upload, new contact |
| 7.2 | Contact profile | Designed (61:12436): company, role, phone, email, address, created, creator, access, requirements, segment, created date, budget, tags, notes, recent activity |
| 7.3 | Import / export | Buttons designed; flow not designed |
| 7.4 | Duplicates & merge | Not designed |

## 6. Business rules
- A contact can exist without a phone (social or email only) — marked "not linked to a phone" (MOD-02).
- Deleting a contact requires permission; conversations and tickets remain, shown as "Deleted contact".
- Export respects the user's scope (no exporting contacts you cannot view).
- Blocked contacts: messages are received but not routed; calls rejected or sent to a message (configurable).

## 7. Data
**Contact**: id, customer_id (e.g. CUS-10284), name, identities[], company_id, role, address, segment, stage, tags, owner_id, creator_id, access scope, consent, custom fields, primary_channel, interactions_count, first_seen, last_interaction.
**Company**: id, name, domain, fields.
**Note**: id, contact_id, author, body, created_at.

## 8. Edge cases
- Import file with phone numbers in local format → normalize (MOD-02 rules), show rows that failed.
- Two contacts with the same email after import → merge suggestion, not auto-merge.
- Very large contact base (35k+ seen at Hatif) → server-side search and pagination.

## 9. Metrics produced
Total, new, returning, active, inactive contacts; primary channel; % linked to a phone; stage movement (if D-023).

## 10. Dependencies
MOD-02 (identities, merge), MOD-01 (panel), MOD-04 (tickets on profile), MOD-10 (custom fields, tags), MOD-11 (CRM integrations).

## 11. Open questions
1. Do we need companies/accounts in P1 or only a "company" text field?
2. Sales pipeline (D-023)?
3. Who owns a contact by default — first agent, team, or nobody?
