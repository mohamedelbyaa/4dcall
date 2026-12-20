# MOD-02 · Channels & Customer Identity (Omnichannel)

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Eng Lead / Design
Catalog: §5, §7 · Sitemap: section 11 (Channels) + chat center · Decisions: D-006, D-020, D-024, D-026, D-028

## 1. Purpose
Connect any communication platform to the chat center and make sure every message, from any platform, lands on the right customer. This is the hardest part of omnichannel: calls and WhatsApp identify a customer by **phone number**, while Instagram, Messenger, email and live chat identify them by **username, platform ID or email**. This module defines how 4DCall links those identities to one contact.

## 2. Users and access
| Role | Access |
|---|---|
| Admin | Connect, configure, disconnect channels; manage templates; see channel health |
| Supervisor | See channel health; link/merge contacts (if permitted) |
| Agent | Use channels in the chat center; link identity / confirm merge suggestion (if permitted) |
Permission module: **Channels** [Fig] (view, connect, edit, disconnect, credentials, routing, availability, templates, WhatsApp, social, email, web chat, health, webhooks, test connection, export) and **Contacts & CRM** → merge duplicate contacts.

## 3. Scope by phase
| Feature | Phase | Notes |
|---|---|---|
| Channel hub: connected, add, health, test connection | P1 | |
| Voice (phone numbers) | P1 | Config in MOD-03 |
| WhatsApp Business: connect, profile, templates, quality, limits | P1 | BSP choice D-006 |
| Instagram DM, Messenger | TBD | D-020 |
| Email | TBD | D-020 |
| Live chat widget | TBD | D-020 |
| SMS, Telegram | Idea | |
| Identity model: one contact, many identities | P1 | Needed from day one even with 2 channels |
| Auto-match on phone (voice, WhatsApp, SMS) | P1 | |
| Auto-match on email | With email channel | |
| Link social identity to phone contact | With first social channel | |
| Merge suggestions + manual merge / unmerge | P1 | |
| Per-channel member list | P1 | |
| Broadcasts | Later | |
| Outbound dialer | Idea | |

## 4. Identity model

**4.1 What each channel gives us**
| Channel | Identifier the platform sends | Has phone? |
|---|---|---|
| Voice | Caller number (CLI) | Yes (may be hidden/withheld) |
| WhatsApp | wa_id = phone number | Yes |
| SMS | Phone number | Yes |
| Email | Email address, display name | No |
| Instagram | Instagram-scoped ID + @username | No |
| Messenger | Page-scoped ID + name | No |
| Live chat | Visitor ID; whatever the form collects | Only if asked |

**4.2 Contact and identities**
- A **Contact** is a person. It holds many **Identities**: {type, value, verified, source, first_seen, last_seen}.
- **Phone number is the anchor** (stated by product owner): calls and WhatsApp, the two core channels, both use it. A contact with a phone is "linked". A contact with only social/email identities is "not linked to a phone yet".
- Phone numbers are stored in E.164. KSA normalization: 05XXXXXXXX → +9665XXXXXXXX; 9665… → +9665…; keep the original as received too.

**4.3 Matching rules (in order)**
1. **Exact identity match** (same channel identity already known) → same contact. Automatic.
2. **Phone match** across phone channels (voice ↔ WhatsApp ↔ SMS) on normalized number → same contact. Automatic.
3. **Email match** on exact, lower-cased email → same contact. Automatic.
4. **No match** → create a new contact with this one identity.
5. **Never** auto-merge on name, profile picture or similar text alone (Master Doc 19.3). Those only produce **merge suggestions**.

**4.4 Linking a social / email contact to the phone contact**
Ways to link, from most to least automatic:
1. **Customer types a phone number** in the chat → the system detects it and shows the agent "Link to existing contact Noura (+9665…)?" One click links and merges.
2. **Flow / AI step "Ask for phone number"** (MOD-06; also the "Customer information" task in call flows) collects it, then rule 2 applies.
3. **Verification**: send a code by WhatsApp/SMS to that number, or a "Continue on WhatsApp" link; once the customer confirms, the identity is marked *verified*. Use this before showing sensitive history.
4. **Click-to-WhatsApp** ads and links carry a referral, so a customer who moves from Instagram to WhatsApp can be connected to the earlier social thread.
5. **Agent manual link**: search contact → link. Logged.
6. **Merge suggestions** list (same phone/email in different records, similar name + company) for supervisors to confirm.

**4.5 What a merge does**
- Identities, fields, notes, tags, tickets move to the surviving contact. Field conflicts: the agent picks, default = most recent.
- Threads combine into one timeline in time order (D-024).
- SLA: the earliest open timer stays; duplicates stop.
- Logged in the audit log with who, when, why. **Unmerge** restores both records.

## 5. Key flows
**5.1 Admin connects a channel**: Channels → Add a channel → choose platform → authorize (Meta login / OAuth / API key / IMAP) → choose which numbers/pages/inboxes → assign members/teams → test connection → active. Health shows connected, degraded or failed with reason.

**5.2 First Instagram message from someone who already called**: message arrives → no match → new contact "@noura.sa (not linked)" → banner in thread: "Not linked to a phone number. Ask for phone" → agent (or automation) asks → customer replies with number → system suggests link to existing contact → agent confirms → threads merge.

**5.3 Agent fixes a wrong merge**: contact → Activity → "Merged with …" → Unmerge → choose which identities go back → both contacts restored; audit log entry.

## 6. Screens
| ID | Screen | Figma |
|---|---|---|
| 11.1 | Channel hub | Not designed (sidebar channel list exists) |
| 11.2 | Voice & phone numbers | Partly (Telephony → Phone numbers nav) |
| 11.3 | WhatsApp: connection, profile, templates, quality | Not designed |
| 11.4–11.7 | Instagram & Messenger, Email, Live chat, SMS/Telegram | Not designed |
| — | Link-identity banner + merge suggestion in thread | Not designed |
| — | Merge / unmerge dialog | Not designed |
| — | Channels permission module | Designed (139:5401) |

## 7. Business rules
- WhatsApp 24-hour window: free-form replies only within 24h of the customer's last message; outside it, only approved templates.
- Instagram/Messenger have their own reply windows set by Meta; the composer must show when a channel can no longer be used and offer another linked channel.
- An identity belongs to exactly one contact at a time.
- Unverified links never expose ticket details or past transcripts to the customer.
- Disconnecting a channel keeps history; new messages stop.

## 8. Data
- **Channel**: id, type, display name, credentials ref, status, health, members/teams, created_by.
- **Identity**: id, contact_id, type (phone, whatsapp, email, instagram, messenger, webchat, crm), value, normalized_value, verified, source, timestamps.
- **MergeEvent**: id, surviving_contact_id, merged_contact_id, identities moved, user_id, reason, reversible.
- **Template** (WhatsApp): name, language, category, variables, status (draft, submitted, approved, rejected), rejection reason.

## 9. Edge cases
- Withheld caller ID → contact "Unknown caller"; can be linked later.
- Same phone used by two people (shared family/office number) → allow two contacts on one phone only by manual override; warn on auto-match.
- Customer changes phone number → add new phone identity; keep old as inactive.
- Email from a no-reply address or mailing list → do not create contacts automatically (filter rule).
- Meta token expires → channel goes "degraded", admin alert on Admin home (MOD-12).
- Message arrives for a disconnected page → stored, flagged, not routed.

## 10. Metrics produced
Volume by channel, first reply per channel, % contacts linked to a phone, merges and unmerges per week, template approval rate, WhatsApp quality rating, channel uptime/failures.

## 11. Dependencies
WhatsApp BSP (D-006), telephony provider (D-007), Meta app review for Instagram/Messenger, email provider, MOD-05 (contacts), MOD-06 (ask-for-phone step), MOD-09 (permissions, audit log).

## 12. Open questions
1. Which channels after voice + WhatsApp, and in what order? (D-020)
2. Require verification (code) before linking, or trust the agent's confirmation?
3. Can agents merge, or only supervisors?
4. Do we support one contact with several phone numbers as equal anchors?
