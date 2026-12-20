# 4DCall — MASTER (all docs in one file)

Generated 2026-12-19. Source: claude.ai Project "4d call". Each section starts with its file path.


---

<!-- FILE: CLAUDE.md -->

# CLAUDE.md — 4DCall

This file is read by Claude Code at the start of every session in this folder.
Everything about the project lives in `docs/`. Read the files listed under "Read first" before any work.

## 1. What 4DCall is
A B2B customer-communication platform for Saudi Arabia (launch market: KSA).
One unified business number + WhatsApp + any other channel, all landing in one **Chat center**.
Core idea: one contact = one conversation thread across every channel. A voice call shows inside the thread as a card with recording, full transcript and AI summary.
On top: a real contact-center engine (queues, agent states, live supervisor listen / whisper / barge), tickets, AI automation, and deep analytics.
Competitors: Hatif, Maqsam, Bevatel, ZIWO (+ Chatwoot and Genesys as references).

Owner: Mobyaa (product designer, also acting as BA / PM / PO). Team: 5+ engineers. Target: first version live with real customers in ~3 months.

## 2. Read first (in this order)
1. `docs/00_decision_log.md` — every confirmed decision (D-001 … D-031). Do not reopen a Confirmed decision.
2. `docs/DECISIONS_LATEST.md` — decisions made after the log (Nov–Dec 2026).
3. `docs/07_mvp_scope.md` — what is in P1 and the cut order.
4. `docs/modules/README.md` then the module you are working on (`MOD-01` … `MOD-13`).
5. `docs/08_permissions_matrix.md` + `docs/29_roles_permissions_all_pages.md` — roles and scopes.
6. `docs/12_states_guide.md` + `docs/13_ux_writing_rtl_guide.md` — every screen needs all states, Arabic RTL rules.
7. `docs/11_screen_inventory.md` + `docs/28_system_map.md` — every screen, its sitemap ID and Figma node.
8. `docs/21_figma_code_component_mapping.md` + `docs/23_ui_kit_2026.md` + `docs/20_typography_system.md` — design system to code.
9. `docs/09_metric_definitions.md` — every number in analytics uses these definitions.
10. `docs/10_user_stories_p1.md` — user stories and acceptance criteria.

`MASTER_4DCall_all_docs.md` = all docs joined in one file (for search or for pasting elsewhere).

## 3. Working rules (from the owner — always follow)
- **Make no decision alone.** Before any change (code structure, stack, Figma, Notion, ClickUp), say exactly what you will do and wait for approval.
- **Never delete existing pages or files.** When rebuilding, move the old ones to a separate folder/group so the owner decides.
- **Build from components**, never hand-drawn: the project's own components + the 4d shadcn library. In code: shadcn/ui components mapped per `21_figma_code_component_mapping.md`.
- **Keep it minimal.** No over-complicated flows (e.g. connecting a channel = one page, not a multi-step wizard).
- lo-fi → hi-fi means real UI craft, not a coloured wireframe.
- Replies to the owner: Egyptian Arabic, short, ordered steps. English technical terms stay in Latin script, plain (no backticks or bold around them). Start lines with Arabic so RTL reads clean.

## 4. Product rules that shape the code
- ONE web app for all roles (Owner, Admin, Supervisor, Agent). Sidebar and landing page change by role/permissions (D-025).
- One email = one organization. No workspace picker, no org switcher. The word "Workspace" is retired; use Organization / Settings / Account (D-030).
- Permissions are checked on the server. Hiding a button is not enough. Scopes: Own / Team / All.
- Each module owns its own settings and metrics; Settings and Analytics are shared shells (D-032).
- SLA policies live as a tab on the Organization page (D-029, MOD-13).
- No two-step verification in P1; phone-number sign in is P2.
- AI automation flows serve the team (agents, supervisors, admins), not customer-facing bots in P1. Vertical step-list builder, separate from the call-flow builder, own sidebar item. Families: Automations · Macros · Chatbots (P2) · Call flows.
- Tickets: from selected messages / transcript lines (shortcut) + standalone ticket system (D-027).
- Phone number (E.164, KSA 05x → +9665x) is the identity anchor across channels (MOD-02).
- WhatsApp 24-hour window: free text inside it, approved template only outside it.

## 5. Design sources (Figma)
| What | File key | Note |
|---|---|---|
| **Demo** — final design after team review | `lAl0Ah2zrw7DIvrMjVfjmU` | Source of truth for screens. Has project components + Foundations page |
| **4d shadcn** — design-system library | `aDeNQvHYLdAqmW5I8PhqF7` | https://www.figma.com/design/aDeNQvHYLdAqmW5I8PhqF7/4d-shadcn — design system only |
| Older design file (lo-fi + first hi-fi) | `S0LlnIG8piqrSY1bl0bm0j` | Node IDs in `11_screen_inventory.md` point here |
| Older library references in docs | `fkJGd7o0m2XmzD8bAQ2Jjj`, `xv7XBV6PsXqYnoOXqhowhi` (deleted) | Historical — prefer the 4d shadcn link above |
| FigJam (IA, sitemap, mind map, flows) | `jO5zL1ijvhWs4T1dtrRyBG` | |

If the Figma MCP server is connected in Claude Code, read the Demo file's Foundations page and variables before writing any styles.

## 6. Visual language (summary — Figma Demo file wins if different)
- Brand primary: a gradient, saved as paint style **"prim"** in the Demo file. Visual identity direction: iridescent / holographic waves.
- Fonts: Urbanist (headings, metrics) · Poppins (body, labels) · **Cairo for Arabic** (replaced Bahij TheSansArabic, Dec 2026).
- Page background: gradient `#F3F8F2 → #F4F4F4`. Card: white @ 70 %, radius 24, 1 px `#E5E5E5`, shadow `0 1 3 rgba(0,0,0,.04)`, padding 20.
- Floating sidebar rail 64 px (full 256), header 64 px with blur.
- Primary button `#1556FF`, radius 12 · link `#1447E6`.
- Status: positive `#047857` on `#ECFDF5` · warning `#B45309` on `#FFFBEB` · negative `#B91C1C` on `#FEF2F2`.
- Text: `#0F172A` / `#45556C` / `#64748B` / `#90A1B9`.
- Arabic version required: full RTL, logical CSS properties only, numbers and phone numbers isolated with `<bdi>`.

## 7. Proposed stack (NOT approved — confirm with the owner before scaffolding)
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- i18n: next-intl with `ar` (RTL) and `en`; ICU plurals for Arabic
- Icons: lucide-react (replace where the Figma icon set differs)
- Charts: Recharts (follow the rules in `23_ui_kit_2026.md`)
- Mock data layer first (typed fixtures), real APIs later — telephony and WhatsApp providers are still open (D-006, D-007)

## 8. Suggested build order (confirm first)
1. App shell: sidebar per role (Admin / Supervisor / Agent), header (breadcrumb, ⌘K search, notifications, avatar), page background, RTL switch.
2. Design tokens + base components mapped from the 4d shadcn library.
3. Chat center (4.1–4.3): conversation list, thread with call card, contact panel; then 4.2a create ticket from messages, 4.2b transcript drawer, 4.2c 24 h closed.
4. Softphone dock (8 states).
5. Role homes (2.1 Admin, 2.2 Supervisor, 2.3 Agent).
6. Live & Monitor (8.1–8.5), Tickets (6.x), Contacts (7.x), Analytics shell (10.x), Organization (15.x incl. SLA policies), Settings (14.x), AI automation (12.x).
Every screen: loading, empty, error, no-permission states (12_states_guide) + Arabic copy.

## 9. Where the project is managed
- ClickUp: own 4DCall space (docs and lists).
- Notion: page "4dcall" under "user research" — dated plan in weekly sprints.
- claude.ai Project "4d call" — original copy of every doc in this folder.

## 10. Docs index
See `docs/INDEX.md`.

---

<!-- FILE: docs/INDEX.md -->

# 4DCall — Docs index

## In this folder (batch 1 — build core)
| File | What it is |
|---|---|
| 00_decision_log.md | All confirmed decisions D-001 … D-031 |
| DECISIONS_LATEST.md | Decisions after the log (Nov–Dec 2026) |
| 01_competitor_analysis_ksa.md | Hatif, Maqsam, Bevatel, ZIWO profiles |
| 04_product_charter.md | One-line, problem, who, positioning, phases |
| 05_full_feature_catalog.md | Every possible feature, mapped to modules |
| 06_bevatel_omnichannel_note.md | How Bevatel does omnichannel |
| 07_mvp_scope.md | P1 scope, success criteria, cut order, 12-week sequence |
| 08_permissions_matrix.md | Roles × actions × scope |
| 09_metric_definitions.md | Every KPI definition |
| 10_user_stories_p1.md | User stories + acceptance criteria |
| 11_screen_inventory.md | Every screen, sitemap ID, Figma node, tokens |
| 12_states_guide.md | Loading / empty / error / permission states |
| 13_ux_writing_rtl_guide.md | Terminology EN/AR, RTL rules |
| 20_typography_system.md | Type scale and tokens |
| 21_figma_code_component_mapping.md | Figma variants → shadcn code props |
| 23_ui_kit_2026.md | Card, charts, empty state, table rules |
| 28_system_map.md | Sections → screens → KPIs, charts, tables |
| 29_roles_permissions_all_pages.md | Permissions for all 79 pages |
| 36_app_structure_mindmap_v2.md | Latest IA changes |
| modules/README.md + MOD-01 … MOD-13 | One spec per module |

## Still in the claude.ai Project only (batch 2 — to add)
02_feature_inventory · 03_hatif_deep_dive · 14_provider_evaluation · 15_compliance_checklist · 16_pricing_packaging · 17_competitor_trial_plan · 18_pilot_gtm_plan · 19_hifi_analytics_build · 22_library_relink_log · 24_agents_area_restructure · 25_sitemap_ia_update · 26_organization_hifi · 27_analytics_restyle · 30_queues_screens · 31_full_ia_figjam · 32_product_map_figjam · 33_diagram_set_figjam · 34_delivery_plan · 35_chatwoot_genesys · 37_hatif_call_flows_automation · 38_automation_builder_spec_v1 · 39_node_definition_registry · 40–44 call-flow node specs · 45_call_flow_automation_ia · 46_call_flow_automation_mindmap · 47_call_flows_ui_v2 · 48_customer_lifecycle_figjam · 49_product_monitoring_map · 50_admin_sidebar_changes · 51_billing_pricing_concept · 52_platform_admin_spec · 53_platform_admin_features_backlog_stories · 54_platform_admin_features_epics_sidebar · 4DCall_Master_Project_Document (v1.0, Nov 2) · Arabic copies of 00–03

---

<!-- FILE: docs/00_decision_log.md -->

# 4DCall — Decision Log

Single source of truth for product decisions. Every decision gets an ID, date, owner, and status. Do not reopen a Confirmed decision without adding a new entry that supersedes it.

Status: Confirmed | Proposed | Open | Superseded

| ID | Date | Decision | Status | Owner | Rationale / Source |
|---|---|---|---|---|---|
| D-001 | 2026-11-02 | Launch country: Saudi Arabia (KSA) first | Confirmed | Product Owner | Stated by product owner in project conversation |
| D-002 | 2026-11-02 | Core use case: one unified business number for customer service. Customers call the number; the system distributes interactions to agents and other receivers through routing and queues | Confirmed | Product Owner | Stated in project conversation |
| D-003 | 2026-11-02 | Primary segment: contact-center-oriented customers (queue-based customer service). Exact segment letter (B vs C) still to confirm | Proposed | Product Owner / PM | Use case implies queues and routing, closest to Segment C (mid-market contact center); confirm volume and agent count |
| D-004 | 2026-11-02 | MVP scope includes: Omnichannel, WhatsApp, Voice, Phone numbers, Supervisor, Contact Center (queues and routing) | Confirmed | Product Owner | Stated in project conversation |
| D-005 | 2026-11-02 | MVP scope size is large. Scope must be re-validated against team capacity and provider capabilities before PRD sign-off | Open | PM + Eng Lead | Risk grew: MVP now targets BOTH C1 (contact-center core) AND the analytics/AI layer (D-022 resolved to "do both") |
| D-006 | — | WhatsApp connectivity approach (official Business Platform via provider vs integration layer). Note: Hatif uses 360dialog as BSP (case study) | Open | Eng Lead | Needs provider evaluation |
| D-007 | — | Telephony provider and supported feature matrix (IVR, ring groups, queues, recording, 9200/800/011/05 number types, porting) | Open | Eng Lead | Blocks routing spec |
| D-008 | — | Routing strategies in MVP (ring all, round robin, skills, priority, preferred agent) | Open | PM | Depends on D-007. Skills routing advertised by Maqsam, ZIWO. Hatif: ring all + round robin + smart reconnect only (confirmed by live trial, no skills/priority seen) |
| D-009 | — | Agent state model (Available, Busy, Away, Break, Offline, ACW) | Proposed | PM + Supervisor persona | From working draft. ZIWO has custom statuses, Maqsam has ACW, Hatif has presence only (confirmed Observed: only online/offline seen, no busy/break states) |
| D-010 | — | Role catalog for MVP | Open | PM | Starter roles in Master Doc, not approved. Maqsam and Hatif advertise custom roles. Live trial shows Hatif's actual role editor is a granular per-channel permission matrix (channel + conversation + SLA + call + tag permissions), more detailed than the website implied — useful reference for our own permission matrix design. D-025 now assumes three base roles (Admin, Supervisor, Agent) for navigation |
| D-011 | 2026-11-02 | Hatif has no supervisor capability at all: no listen, whisper, barge, or any live-call monitoring tool. Confirmed directly by Mobyaa from hands-on use, not inferred from the website | Confirmed | Product Owner | Observed directly by Mobyaa, stated 2026-11-02. This is now the clearest, most certain gap in Hatif and the strongest pillar of C1 / D-021. Recording policy and KSA legal review for OUR OWN supervisor feature remain open |
| D-012 | — | Arabic / RTL support in MVP (agent UI, admin UI) | Open | PM + Design | Hatif is Arabic-first (Saudi dialect copy), confirmed Observed: entire live dashboard is Arabic. ZIWO Arabic agent UI only "for now". D-026 adds Arabic call transcription, which needs dialect support (Saudi / Gulf) |
| D-013 | — | Metric definitions (missed call, abandoned, AHT, service level) | Open | PM + Analyst | Must be agreed before analytics scope. Hatif call outcomes confirmed Observed with real numbers: answered-inbound, completed-outbound, missed, customer-didn't-answer, left-in-IVR |
| D-014 | — | Pricing and packaging | Open | Product Owner | Hatif SAR 84/112/279 per user/month (annual, min 3); WhatsApp from 112; SLA and transfer from 279; audit log Enterprise. Live trial reveals a SECOND, usage-metered billing layer on top of seat pricing: separate balances for AI WhatsApp conversations, AI voice minutes, message balance, and free Meta messages, with a mandatory top-up when balance goes negative. Not disclosed on the public pricing page. Our own pricing model should consider whether AI/usage costs are seat-included or metered separately. D-026 makes transcription part of every call, so its cost model matters here |
| D-015 | 2026-11-02 | Core competitor set for KSA: Hatif, Maqsam, Bevatel, ZIWO. Quo demoted to secondary reference | Confirmed | Product Owner | See 01, 02, 03 docs |
| D-016 | — | KSA regulatory/licensing path (CST licensing, NCA, data residency, SAMA). Bevatel, ZIWO, Hatif all advertise CST licensing/compliance; Hatif and ZIWO advertise local hosting | Open | Legal / Product Owner | Competitor claims unverified. All four signal licensing as expected. Needs legal review |
| D-017 | 2026-11-02 | Superseded by D-021 | Superseded | PM | Hatif official site shows E1 (missed-work recovery via automations/SLA), E3 (smart reconnect) and E4 (audit log) already exist. See 03_hatif_deep_dive.md |
| D-018 | — | AI features (transcription, summaries, sentiment, voice agent) in or out of MVP | Open | PM | Partly resolved by D-026: call transcription and call summary are now part of the core chat-center concept. Still open: sentiment, topic analytics, AI agent timing. Hatif includes AI summary + sentiment per call in plans; AI agent is add-on. Live trial (Observed) shows Hatif's AI goes well beyond transcription/summary (sentiment-by-topic treemaps, topic clustering, weekly AI reports, coaching leaderboards, sentiment-x-speed scatter), usage-metered separately (D-014). Product Charter section 5 lists AI topics/sentiment under "Later", which conflicts with D-022 — needs a single answer |
| D-019 | — | Mobile scope: responsive web in MVP, native app later | Proposed | PM | All four have mobile apps; Hatif is mobile-first. Risk: mobile expected by SMB buyers |
| D-020 | — | Channels beyond WhatsApp in MVP | Open | PM | D-028 makes the product channel-agnostic, so this is now only about WHICH channels ship first, not whether the design supports them. Only Bevatel advertises IG/Messenger/Telegram/email officially. Hatif, Maqsam: voice + WhatsApp |
| D-021 | 2026-11-02 | Competitive edge, confirmed direction: build BOTH (1) real contact-center core — true voice queue, live supervisor (listen/whisper/barge, wallboard), agent states, skills/priority, overflow, voicemail, callback — AND (2) an analytics/AI layer matching or exceeding what Hatif's live product has. Plus: one unified conversation thread per customer across voice and WhatsApp (confirmed as a hard requirement, matching what Hatif already does) | Confirmed | Product Owner | Resolved 2026-11-02: product owner confirmed Hatif has zero supervisor capability (D-011) and confirmed voice+WhatsApp must be one merged conversation, not two separate threads. Product owner explicitly chose to pursue both the contact-center gap (C1) and the analytics depth (D-022) rather than picking one. See 03_hatif_deep_dive.md sections 7–9 |
| D-022 | 2026-11-02 | 4DCall's MVP will include an analytics/AI layer comparable to Hatif's live product (sentiment-by-topic, SLA breach drill-down to conversation level, per-agent coaching leaderboards, narrative AI weekly reports, marketing-attribution tracking), in addition to — not instead of — the contact-center core (C1) | Confirmed | Product Owner | Resolved 2026-11-02: "نركز في الاتنين" — product owner chose to build both rather than concede analytics depth. Exact phase-1 vs phase-2 split of which analytics ship first is still open and should be driven by D-005 capacity constraints |
| D-023 | 2026-11-02 | Whether 4DCall should scope for a lightweight sales pipeline/funnel on top of the omnichannel inbox (seen in Hatif's live product: new lead → qualified → meeting → quote → activated, tracked per channel), i.e. whether target customers use the tool for sales follow-up as well as support | Open | PM | Hatif's live Home dashboard showed this pipeline widget sitting directly on the inbox. Relevant to D-003 (segment) and D-020 (scope beyond customer service) |
| D-024 | 2026-11-02 | Voice and WhatsApp interactions with the same customer must render as ONE merged conversation thread (shared timeline, shared assignment, shared history) — not as two separate per-channel threads that happen to be linked | Confirmed | Product Owner | Explicitly confirmed by product owner 2026-11-02, matching what Hatif's shared inbox already does (section 2 and 7.5 of 03_hatif_deep_dive.md). This is now a hard product requirement, not just a feature to match — it affects the data model (interaction/conversation entities), the omnichannel spec (Master Doc section 8), and the agent workspace design |
| D-025 | 2026-11-03 | The customer-facing product is ONE web app for all roles (Admin, Supervisor, Agent). Navigation and landing page change by role and permissions; there are no separate apps per role | Confirmed | Product Owner | Confirmed by product owner 2026-11-03. IA and sitemap now live on the FigJam board (sections "Information architecture" and "Sitemap", v0.4): 5 zones, 16 sidebar sections, 84 pages, each tagged by role and phase. Live (real-time) and Analytics (history) are separate sections. Depends on D-010 for the final role list |
| D-026 | 2026-11-03 | The product's core is a CHAT CENTER: one place that holds all contacts and all omnichannel conversations. Voice calls appear in the same conversation as text: each call becomes a card with the recording, a full transcript the agent can read, and an AI summary | Confirmed | Product Owner | Stated by product owner 2026-11-03. Extends D-024 from "voice + WhatsApp in one thread" to "every channel in one thread, calls readable as text". Makes transcription + call summary core, not optional (partly resolves D-018). Needs Arabic dialect transcription (D-012) and has a usage cost (D-014). Softphone becomes a dock on every screen; call history lives inside the chat center |
| D-027 | 2026-11-03 | Tickets come from two places: (1) the agent selects part of a conversation (messages, or part of a call transcript) and converts it into a ticket that stays linked to the source conversation; (2) a regular standalone ticket system where tickets are created directly | Confirmed | Product Owner | Stated by product owner 2026-11-03. Ticket detail shows the source excerpt; New ticket has two entry points (pre-filled from conversation, or blank). Phase of the ticket system still to confirm |
| D-028 | 2026-11-03 | The chat center is channel-agnostic: any channel can be added (voice, WhatsApp, Instagram, Messenger, email, live chat, SMS, …). Admin connects channels from a channel hub | Confirmed | Product Owner | Stated by product owner 2026-11-03 ("ممكن نضيف كل channel"). Which channels ship in MVP stays open under D-020 |
| D-029 | 2026-11-16 | SLA rules live on the Organization page as a tab (18.6 Organization · SLA rules), next to Profile, Users, Teams, Queues, Roles & permissions and Audit log — not in Settings. Benchmark: Chatwoot SLA policies. Spec: modules/MOD-13_sla_manager.md | Confirmed | Product Owner | Requested by product owner 2026-11-16 after the business owners asked for Chatwoot parity. In Figma (page "full designe") the former 14.3 screen was moved into the Organization row, its settings side menu replaced by the Organization tab bar, and the SLA rules item removed from the Settings menu on every settings screen |
| D-030 | 2026-11-16 | One account = one organization. "Workspace" is not a separate level; the word is retired. The account is called Organization everywhere (Organization ID, Delete organization), and the admin area for system behaviour is called Settings (formerly "Workspace settings"). Admin areas: Organization = who (people, teams, queues, roles, audit log, SLA rules) · Settings = how the system behaves (hours, tickets, recording, tags, quick replies, dispositions, fields, notifications, routing) · Account = billing, seats, usage, security | Confirmed | Product Owner | Approved 2026-11-16 ("ظبط كله"). The term had three meanings across MOD-09, MOD-11 and the designs. Applied in Figma: 55 text and frame-name changes on page "full designe". Still to align: the 1.6 Choose workspace screen (rename to Choose organization) and the MOD-10 / MOD-11 docs |
| D-031 | 2026-11-16 | Agent stats (agent profile, My stats, Agent home) lead with channel-split KPIs: calls, chats, all channels, then tickets, CSAT, SLA. Tickets are one KPI among them, not the headline | Confirmed | Product Owner | Requested by product owner 2026-11-16. Applied to 17.3 Overview, 17.3c Performance, 8.5 My stats and 2.3 Agent home |

---

<!-- FILE: docs/DECISIONS_LATEST.md -->

# 4DCall — Decisions after the main log (Nov–Dec 2026)

Collected from project conversations. These sit on top of `00_decision_log.md` (D-001 … D-031). Where they conflict, the later date wins.

| When | Decision |
|---|---|
| Nov 2026 | D-032: each module owns its own settings and metrics; Settings and Analytics are shared shells (see `modules/README.md`) |
| Nov 2026 | One email belongs to one organization only — no workspace picker, no org switcher |
| Nov 2026 | No two-step verification in P1 (maybe a later phase); phone-number sign in is P2 |
| Nov 2026 | Delivery runs as a dated plan in weekly sprints, kept in the Notion page "4dcall" (under "user research") |
| Nov 2026 | Chatwoot and Genesys added as important products to track (`35_chatwoot_genesys.md`) |
| 1 Dec 2026 | AI automation flows are aimed at the product's own users (agents, supervisors, admins), not customer-facing bot flows. Vertical step-list builder, separate from the call-flow builder, own sidebar item. Same families as competitors: Automations, Macros, Chatbots (P2), Call flows |
| 1 Dec 2026 | Supervisors create macros for their own team only; admins for any team |
| 2 Dec 2026 | Call-flow node decisions DEC-RT-*, DEC-CH-*, DEC-NS-* (docs 39–44) win over MOD-03 where they differ |
| Dec 2026 | Work started on the 4DCall company platform — the admin side for managing customer companies (`50`–`54` platform admin docs) |
| Dec 2026 | Visual identity (brand) in the style of iridescent / holographic wave imagery |
| Dec 2026 | Brand primary colour is a gradient, saved as paint style "prim" in the Demo file |
| Dec 2026 | Figma file "Demo" (`lAl0Ah2zrw7DIvrMjVfjmU`) is the final design after team review. Project-specific components and the Foundations doc page live in Demo; the 4d shadcn library stays for the design system only |
| Dec 2026 | An Arabic version of the design is required. Arabic font is Cairo (replaced Bahij TheSansArabic) |
| 15 Dec 2026 | Help & support (3.4) rebuilt in Demo, MOD-12 · Flow 11: help center, article, contact support, my requests, request detail |

---

<!-- FILE: docs/01_competitor_analysis_ksa.md -->

# 4DCall — Competitor Analysis (KSA Core Set)

Version: 0.2 | Date: 2026-11-02 | Status: Draft | Owner: PM / BA
v0.1 contained errors about Hatif and ZIWO. Corrected below. Feature-level detail now lives in 02_feature_inventory.md (authoritative).

## 1. Scope decision (D-015)
Core set for KSA: Hatif, Maqsam, Bevatel, ZIWO. Quo is secondary reference only (shared-inbox UX).

## 2. Evidence standard
A = vendor's own site or vendor-authored store listing. R = third party. "-" = not found, not proof of absence. Nothing is Observed yet (no trials).

## 3. Profiles

### Bevatel
- Saudi company; HQ Riyadh per directories; founded 2006 per one directory (another says 2010; unresolved).
- Suite (A): Cloud Call Center, Business Chat (WhatsApp + Messenger, Instagram, Telegram, live chat, email), Smart Beva AI voice agent, SMS, Unified Communications Workspace, Cloudline (one number across a team), CRM, reports.
- Numbers: 9200 unified and 800 toll-free.
- Claims (A, unverified): CITC/CST licensed, ISO 27001, NCA certified, Meta Business Partner, SAMA-compliant solutions, 15,000+ companies.
- Pricing: "Growth" SAR 169/month on G2 (R); other directories say custom.
- Closest to our MVP scope. Strongest local trust signals.

### Maqsam
- Arabic-first contact center for MENA. Offices listed in KSA, UAE, Jordan. Legal entity Labotic OÜ in footer.
- Official: Voice + WhatsApp natively; WhatsApp chatbot "to be released soon"; Arabic AI (ASR, summary, sentiment, auto-tagging); AI voice agent; BYOC; maps existing 9200/800; custom roles; live and historical dashboards; report generator with scheduled reports; mobile app; 7-day trial; "1,400+ companies" claim.
- Pricing (R): USD 45/user/month telephony; USD 50 with WhatsApp. Sources conflict on low-end seat price. Official pricing page not read.

### ZIWO
- GCC-focused CCaaS, strong enterprise logos on its site.
- Official: Voice + WhatsApp in Conversations; large call-center feature set (IVR, queues, SLA, whisper/listen/coach, predictive dialer, abandoned callback, call masking, agent geolocation); AI Intelligence, AI scorecards; Workflows and chatbot; iOS and Android apps; API, webhooks, websockets; ISO 27001, CST compliance claim, local hosting claim; 99.99% uptime claim.
- Pricing (A): USD 40 per user/month phone system (min 3 users); USD 109 per user/month contact center; WhatsApp processing fees extra; chatbot USD 199/mo; AI from USD 100/mo; AI voice agent USD 0.25/min.
- Arabic interface for agents only "for now" (A).
- Review signals (R): voice quality and CRM integration praised; support and reliability complaints, one review reports a ~2-month outage. Single anecdote, unverified.

### Hatif
- Operator Elsoot Al-Dhaki Co. (store listing). Riyadh per job posting. Hatif's own website not found or read.
- Model (A, store listing): company number in the cloud, team uses it from web and mobile; calls and WhatsApp in one workspace.
- Features (A, store listing): 9200 and 011 numbers in minutes, number transfer, 05 numbers; call routing design per call to an individual or group; phone lists to direct customers to the right person; IVR menus; business hours with automatic responses; shared threads, internal comments, handoffs; built-in CRM notes and contact attributes; AI summaries, transcripts, next-step suggestions, call classification, satisfaction analysis; reporting; API integrations (R, 360dialog case study).
- WhatsApp onboarding via 360dialog (R). 441,000+ conversations in under six months (R, vendor case study).
- Target: startups and SMBs.
- Not found: queues/ACD by name, supervisor live dashboard, public API docs. Not proof of absence.

## 4. Positioning observation (hypothesis)
Hatif is the simplest, ZIWO/Maqsam/Bevatel deeper. Local trust badges favor Bevatel. See 02_feature_inventory.md section 5 for candidate edges (E1 to E4).

## 5. Gaps
- No hands-on trials.
- Hatif's own site not read.
- Maqsam official pricing not read.
- Trust badges and customer counts are vendor claims.

## 6. Next steps
Trials and a scripted scenario per competitor (see 02_feature_inventory.md section 7).

## Sources
See 02_feature_inventory.md.

---

<!-- FILE: docs/04_product_charter.md -->

# 4DCall — Product Charter

Version: 0.1 | Date: 2026-11-02 | Status: Draft | Owner: Product Owner
Inputs: 00_decision_log.md, 02_feature_inventory.md, 03_hatif_deep_dive.md.

Labels: [CONFIRMED] decided. [ASSUMPTION] working bet, must be validated, can change. [OPEN] unknown.

## 1. One-line
4DCall gives Saudi businesses one unified number where calls and WhatsApp reach the right agent, wait in a real queue when everyone is busy, and stay visible to a supervisor until resolved.

## 2. Problem
[ASSUMPTION, from competitor positioning, not from customer interviews]
- Customer-service teams in KSA run calls and WhatsApp on separate tools or personal phones. Customers repeat themselves; owners cannot see who handled what.
- Simple team-inbox tools (e.g. Hatif) fix shared WhatsApp and calls but do not queue callers or let a supervisor intervene live.
- Contact-center tools (Maqsam, Bevatel, ZIWO) queue and supervise calls but, in advertised material, offer a thinner conversation workflow (no cross-channel SLA timers, internal discussion, tasks).
- Call flows are configured blind: none of the four advertise validating a flow or test-calling it before it goes live.

Evidence status: zero customer interviews. Problem must be validated (section 9).

## 3. Who it is for

| Item | Status | Working value |
|---|---|---|
| Country | [CONFIRMED] D-001 | Saudi Arabia |
| Use case | [CONFIRMED] D-002 | Unified number for customer service, routed to agents via queues |
| Team size | [ASSUMPTION] D-003 | 5–50 agents, with at least one supervisor. Below 5, Hatif-type tools fit better. Above 50, enterprise CCaaS. |
| Buyer | [ASSUMPTION] | Customer-service / operations manager, with owner sign-off in smaller firms |
| Daily users | [ASSUMPTION] | Agents (desktop-first), supervisors, admin |
| Industries | [OPEN] | Pick 1–2 after interviews. Candidates from competitor targeting: clinics, real estate, e-commerce, logistics |

Why 5–50: it is where the need for real queues and live supervision appears, and where Hatif's ring-group model starts to break. Unverified.

## 4. Positioning (D-021, proposed)
For KSA customer-service teams of 5–50 agents who need both a real contact center and a modern shared inbox, 4DCall is the unified-number platform that combines live queues and supervision with cross-channel conversation workflow. Unlike Hatif, it queues and supervises calls; unlike Maqsam, Bevatel and ZIWO, it treats WhatsApp and calls as one tracked conversation with SLA, and it lets admins validate and test call flows before going live.

## 5. MVP scope
[CONFIRMED] D-004 modules: Omnichannel, WhatsApp, Voice, Phone numbers, Supervisor, Contact Center.
[OPEN] D-005: depth inside each module. Team size and timeline unknown, so scope is split into phases. Phase boundaries are proposals.

| Area | Phase 1 (MVP core) | Phase 2 | Later |
|---|---|---|---|
| Numbers | 1 unified number (type per provider), multiple numbers per org | Number porting, more number types | International |
| Call flow (C3) | Visual canvas: hours, holidays, IVR, queue, voicemail. Validation. Draft/publish | Test call simulator, flow change history view | Skills routing |
| Queue (C1) | Queue with hold audio, position/wait message, timeout, overflow, round robin + ring all | Priority/VIP, abandoned callback | Skills |
| Agent workspace | Desktop web: softphone, transfer (cold/warm), call tags, notes, agent states incl. ACW | Click-to-call, concurrent chats | Mobile app |
| WhatsApp (C2) | Shared inbox, one thread per customer with calls, assignment (team, round robin), internal notes, quick replies, Meta templates | Message flow/menu builder, tasks | Broadcast, chatbot |
| SLA and automation (C2) | First-response SLA timer across channels, breach alert | No-reply automations, reassignment rules | Full automation builder |
| Supervisor (C1) | Live wallboard (queues, waiting, agents by state), listen/whisper/barge | Change agent queue on the fly | Keyword alerts |
| Analytics | Call outcomes, missed/abandoned, wait and handle time, SLA breaches, per-agent | Scheduled reports, CSAT | AI topics/sentiment |
| Admin | Users, teams, roles (fixed set), audit log of config changes | Custom roles | SSO |
| AI | — | Call transcript + summary (D-018) | AI agent |
| Language | [OPEN] D-012 | | |

Rule: Phase 1 must deliver C1 + C2 + C3 at minimum depth. If capacity forces a cut, cut Phase 1 breadth (e.g. fewer analytics), not one of C1/C2/C3, because together they are the positioning.

## 6. Out of scope (MVP)
Outbound dialer campaigns, broadcast/marketing, chatbots, AI voice agent, channels beyond WhatsApp (D-020), native mobile app (D-019), CRM beyond lightweight contacts, workforce management, QA scorecards.

## 7. Success metrics
Targets [OPEN] until baseline exists. Definitions to agree in D-013.

Product (pilot)
- Time from signup to first answered call through a queue
- Share of call flows published without errors
- Missed + abandoned rate per customer
- First-response time on WhatsApp vs SLA target
- Weekly active agents per account

Business
- Pilot accounts signed
- Pilot to paid conversion
- Churn reasons

## 8. Constraints and dependencies
- Telephony provider and its capabilities (D-007) decide what queue, IVR, recording and listen/whisper/barge are possible.
- WhatsApp BSP choice (D-006).
- KSA licensing and data residency (D-016). All four competitors advertise CST licensing.
- Recording and live monitoring legality (D-011).
- Team capacity and launch date [OPEN].

## 9. Validation plan (before PRD sign-off)
1. 8–12 interviews with customer-service managers at KSA companies with 5–50 agents. Questions: current tools, how calls and WhatsApp are split, what goes wrong when busy, whether they supervise live, what they pay, who decides.
2. Competitor trials (Hatif, Maqsam; demos for Bevatel, ZIWO) using the scenario in 02_feature_inventory.md section 5.
3. Provider check: can the chosen telephony provider support queue + listen/whisper/barge in KSA.
4. Decide D-003 (team size), D-005 (scope), buyer, 1–2 launch industries.

## 10. Open decisions referenced
D-003, D-005, D-006, D-007, D-011, D-012, D-013, D-014, D-016, D-018, D-019, D-020, D-021.

---

<!-- FILE: docs/05_full_feature_catalog.md -->

# 4DCall — Full Feature Catalog (Pre-MVP)

Version: 0.2 | Date: 2026-11-03 | Status: Draft | Owner: Product Owner / PM
Purpose: every feature 4DCall COULD have, across the whole product, before any MVP cut. A menu, not a commitment.

What changed in v0.2
- Added sections that were missing entirely: Supervisor & quality (§3A), Tickets (§6), Channels & customer identity (§7), Organization & access (§11), Workspace settings (§12), Onboarding & home (§14).
- Expanded AI automation (§9) with the full trigger/step model and the AI agent builder.
- Expanded Analytics (§10) from 15 to 60+ items: every report seen in Hatif's live product plus every report already designed in our Figma file.
- Added features already designed in Figma that were not in the catalog (call-flow task library, agent skills and concurrency, branches/departments/portfolios, permission modules, data retention, system status, reports & exports).
- Folded in decisions D-025 to D-028 (one app, chat center as hub, ticket from message, channel-agnostic).

Sources
- Master Doc, 02_feature_inventory.md (competitor matrix), 03_hatif_deep_dive.md (site + live trial), 00_decision_log.md (D-001 to D-028).
- Figma design file "Untitled" (S0LlnIG8piqrSY1bl0bm0j), Page 1, Design System and Support Ticket pages, read 2026-11-03.

Tags
- Confidence: **Core** (required by a Confirmed decision) · **Match** (a competitor has it) · **Idea** (not validated).
- Origin, where it adds information: **[PO]** product owner stated it · **[Fig]** already designed in our Figma file · **[H-O]** observed in Hatif's live product · **[H-A]** on Hatif's website.
- Module: every item maps to one module doc (MOD-01 … MOD-12) — see §15.

No MVP/Later labels here on purpose. Phasing lives in the IA/Sitemap board and the module docs.

---

## 1. Numbers & core telephony → MOD-03

- Unified business number (9200/800/01/mobile) — Core (D-002)
- Multiple numbers per org (per department/branch) — Match
- Number porting / link an existing number — Match
- Number detail: assigned call flow, default destination, status — Match [Fig]
- Browser softphone, docked on every screen — Core (D-026)
- Native mobile app (iOS/Android) — Match (D-019 open)
- High concurrent calls on one number — Core
- Click-to-call from contact, conversation or ticket — Match
- Call forwarding / external transfer to an outside number — Match [Fig]
- Call transfer (cold/warm, attended) — Match
- Hold and resume — Match [Fig]
- Conference calling — Idea
- Voicemail (recorded, transcribed into the thread) — Match [Fig] (D-026)
- Internal extensions / internal calls — Match
- Call recording, configurable retention — Match [Fig]
- Pause/resume recording mid-call — Idea
- Live notes during a call — Match
- Blacklist / block numbers — Match
- Whitelist / VIP caller recognition — Idea
- Number masking (agent's personal number hidden on outbound) — Match [H-A]
- Outbound caller ID selection — Idea
- Outbound dialer campaigns (power/predictive) — Idea
- Outbound IVR (automated call that asks a question) — Idea
- Bring-your-own-carrier / SIP trunk — Idea
- Call settings: recording on/off, missed-call behavior, outbound behavior — Match [Fig]

## 2. Call flow, IVR, routing → MOD-03

- Visual no-code call-flow builder (canvas, task library, node properties panel) — Match [Fig]
- Multiple flows per number; draft / publish; only published flow runs — Match [Fig]
- Flow list with status (Published, Draft, Unassigned), version, owner, last updated — Match [Fig]
- Flow tasks [Fig]: Start/incoming call · Business hours (schedule routing, time zone, when open / when closed) · IVR menu (prompt, language AR+EN, DTMF input, timeout, retries, no-input behavior, after-max-retries route, key mappings, repeat menu) · Queue · Connect team · Agent group · Team routing (branch/region, distribution strategy, eligible teams L1→L2, priority rules, fallback) · Transfers / external transfer · Voicemail · Send message template · AI voice agent · Conditions / branch conditions · Customer information (collect or look up) · Fallback (announcement) · End call
- Arabic text-to-speech greetings; upload or record audio — Match
- Business hours + holidays with out-of-hours path — Core
- Ring-all and round-robin distribution — Core
- Skills-based routing (language, channel) — Match [Fig]
- Priority / VIP routing — Idea [Fig]
- Preferred-agent / sticky routing (smart reconnect) — Match
- Route by caller country / region / branch — Idea [Fig]
- **Flow validation** before publish: missing destination, required config, loops — Core (our edge) [Fig]
- **Test flow / test call** before publish — Core (our edge) [Fig]
- Flow version history / change log — Match
- Urgent announcement override — Idea

## 3. Queue & contact-center core → MOD-03

- **Real waiting queue**: hold audio, position and estimated-wait announcement, announcement interval — Core (D-021) [Fig]
- Max wait / timeout / overflow destination — Core [Fig]
- Abandoned-call tracking — Core
- Abandoned-call callback — Match
- Web callback request — Idea
- Agent states: Available, Busy, Away, Break, Offline — Core (D-009)
- After-call work (ACW) — Match
- Custom agent statuses — Idea
- Agent concurrency limits per channel (e.g. voice 1 call, WhatsApp 5 chats) — Match [Fig]
- Agent eligibility and skills (language, channel) — Match [Fig]
- Call disposition / wrap-up codes — Match
- CSAT after call (keypad) and after chat close (stars) — Match

## 3A. Supervisor & quality → MOD-07 (restored and expanded in v0.2)

Live
- **Live wallboard**: queues, callers waiting, longest wait, agents by state, in real time — Core (D-011, D-021)
- Queue performance live: available agents, waiting, avg wait, SLA % — Core [Fig]
- **Listen** (silent monitoring) — Core (D-011)
- **Whisper** (coach without the customer hearing) — Core (D-011)
- **Barge / join** — Core (D-011)
- Reassign an interaction live from the wallboard — Match
- Change an agent's state as supervisor (force break, log out) — Idea
- Change agent queues on the fly — Match
- Real-time SLA alerts (at risk, breached) — Match
- Operational alerts (number without flow, channel check failed) — Match [Fig]
- "Waiting for reply now" counter for messaging — Match [H-O]
- Agent presence now and presence history; activity heatmap — Match [H-O]
- Keyword alerts on live calls — Idea
- Agent geolocation on login — Idea

Quality
- Recordings and transcripts library with search inside transcripts — Match (D-026)
- Player with synced transcript and AI summary — Match [Fig]
- CSAT responses review (negative feedback first) — Match [H-A]
- QA scorecards (manual) — Idea
- AI QA scoring against a checklist — Idea
- Coaching notes linked to a call or conversation — Idea

## 4. Chat center (unified conversations) → MOD-01

- **One place for all contacts and all conversations** — Core (D-026) [PO]
- **One thread per contact across every channel** — Core (D-024, D-026)
- **Call card inside the thread: recording + full transcript + AI summary** — Core (D-026) [PO] [Fig]
- Voice notes transcribed in the thread — Match [H-A]
- Reply on any connected channel from the same composer — Core (D-028)
- Conversation list views: Mine, Unassigned, My team, All, Resolved — Core [Fig]
- Filters: waiting for reply, unread, channel, tag, assignee, team, custom field, date, sort — Match
- Assignment to a person or a team; auto-assign (round robin, team) — Core
- Transfer / reassign conversation — Core [Fig]
- Internal notes and @mentions, invisible to customer — Core [Fig]
- Saved / quick replies with attachments — Match [Fig]
- Send attachments — Match [Fig]
- Conversation tags and priority — Match [Fig]
- Close, reopen conversation — Core [Fig]
- Merge conversations — Match [Fig]
- **Create ticket from any message (shortcut)**: select one or more messages or part of a transcript → new ticket pre-filled, assigned to an agent or department, linked back — Core (D-027) [PO]
- Contact panel inside the conversation (profile, fields, past conversations, linked tickets, tasks, notes) — Core [Fig]
- Recent activity in the panel (conversation opened, call completed with duration) — Match [Fig]
- Tasks created from any message (assignee, due date, status) — Match
- Conversation summary across the whole history with one contact — Match
- AI call suggestions: extract customer data from a call for review and save — Match [H-A]
- Cross-channel SLA timer on the thread — Core (D-021)
- Smart reconnect (returning customer to last agent) — Match
- Customer lifecycle stage on the thread — Match
- Team chat (internal, agent to agent) — Match [H-A]
- AI agent activity in the thread and human handoff with context — Core (D-022)

## 5. WhatsApp specifics → MOD-02

- Shared WhatsApp inbox on the business number — Core (D-002)
- Meta templates: build with variables, preview, submit for approval in-app — Core
- WhatsApp business profile management (name, photo, about) — Match
- Quality rating and daily message limit visibility — Match
- Free Meta message allowance and usage per number — Match [H-O]
- 24-hour customer-service window: free-form replies inside it, templates outside it — Core (Meta rule)
- WhatsApp catalog — Idea
- WhatsApp calling (Meta Calling API) — Idea

## 6. Tickets → MOD-04

- Regular ticket system, independent of conversations — Core (D-027) [PO]
- Create ticket: standalone form (subject, description, contact, account, channel, priority, status, category, assignee, team/department, attachments) — Core [Fig]
- **Create ticket from conversation**: shortcut that pre-fills contact, channel and the selected messages / transcript excerpt — Core (D-027) [PO]
- Ticket ID with prefix (e.g. INC-89410-SA) — Match [Fig]
- Ticket list (table) and ticket board (Kanban by status) — Match [Fig]
- Views: My tickets, Unassigned, My team, All, Overdue / SLA breached, Escalated, Closed — Match
- Search by ticket ID, subject, customer, company; filter by status, number, creator, company, channel — Match [Fig]
- Ticket detail: description, state, priority, channel, updated, contact detail, notes, recent activity, linked conversation thread, call recording + summary — Match [Fig]
- Reply to the customer from the ticket on the original channel — Match [Fig]
- Internal notes on tickets — Match [Fig]
- Assign / reassign to agent or department — Core [Fig]
- Statuses: New, Assigned/Open, In progress, Waiting on customer, Escalated, Resolved, Closed, Reopened — Match (lifecycle proposal on the Journeys board)
- Priorities: Low, Medium, High (+ Urgent) — Match [Fig]
- Ticket categories — Match [Fig]
- Ticket SLA: estimated first response and resolution targets shown on the ticket — Match [Fig]
- Merge tickets; link related tickets — Match [Fig]
- Reopen resolved tickets — Match [Fig]
- Delete tickets (permissioned) — Match [Fig]
- Export ticket data — Match [Fig]
- Custom ticket fields — Match
- Routing and escalation rules for tickets — Match
- Customer notified on ticket updates on the same channel — Match
- Tickets in analytics (volume, backlog, resolution time, by category, created from conversations) — Match
- Support ticket from the customer org to 4DCall (vendor support, separate from the ticket system) — Match [Fig]

## 7. Channels & customer identity → MOD-02

Channels
- **Channel-agnostic chat center; any channel can be added** — Core (D-028) [PO]
- Channel hub: connected channels, add a channel, channel health, test connection — Match [Fig]
- Voice (phone numbers) — Core
- WhatsApp Business — Core
- Instagram DM — Match (D-020)
- Facebook Messenger — Match (D-020)
- Email — Match (D-020)
- Live chat / web widget — Match (D-020)
- SMS — Idea
- Telegram — Idea
- Channel credentials, routing, availability, templates, webhooks per channel — Match [Fig]
- Per-channel member list (who answers which channel/number) — Match [H-A]
- Disconnect / reconnect a channel; connection failure alert — Match [Fig]

Customer identity (the omnichannel challenge) [PO]
- **One contact holds many identities**: phone (E.164), WhatsApp ID, email, Instagram ID + @username, Messenger ID, live-chat visitor ID, external CRM ID — Core (D-026)
- Phone-based channels (voice, WhatsApp, SMS) auto-match on the normalized phone number (KSA: 05x → +9665x) — Core
- Email auto-matches on exact address — Core
- Social channels (Instagram, Messenger) arrive without a phone: contact is created as "not linked to a phone" — Core
- Link a social identity to a phone contact by: customer types a phone number in chat (detected, one-click link) · flow/AI step asks for the phone number · verification code or "continue on WhatsApp" link · click-to-WhatsApp ads and links · agent manual link — Core
- Merge suggestions (same phone, same email, similar name + company) with agent confirmation — Match [Fig]
- Never auto-merge on name alone; auto-link only on a deterministic identifier — Core (Master Doc 19.3)
- Merge and unmerge are logged and reversible — Core
- Merged threads combine into one timeline in time order — Core
- Customer identifier per contact (e.g. CUS-10284) and "primary channel" — Match [Fig]

Campaigns (outbound)
- WhatsApp broadcasts with audiences and results — Idea
- Outbound dialer — Idea

## 8. Contacts / lightweight CRM → MOD-05

- Contact list with search, filters, tags, owner, segment — Core [Fig]
- Contact record with custom attributes (role, company, address, segment, requirements, budget…) — Core [Fig]
- Companies (accounts) linked to contacts — Match [Fig]
- Contact ownership / creator / access scope — Match [Fig]
- Notes thread on a contact, timestamped per team member — Match [Fig]
- Unified interaction timeline on the contact (same as chat center) — Core
- Interaction count per contact — Match [Fig]
- Block a contact (team-wide) — Match
- Import / export contacts — Match [Fig]
- Consent preferences (marketing, recording) — Match [Fig]
- Duplicate detection and merge — Match [Fig] (see §7)
- Customer lifecycle / stage labels (New, Sales lead, Qualified, Proposal, Activation, Active customer, Returning, Priority) — Match [Fig]
- Sales pipeline / funnel widget — Idea (D-023 open)
- CRM integrations (sync contacts) — Match [Fig]

## 9. AI automation → MOD-06

Automation flows (admin builds a path per case) [PO]
- **Admin creates different automation paths, each for a specific case** — Core (D-022) [PO]
- Visual flow builder: trigger → conditions → steps; multiple flows; draft/publish — Match
- Triggers [H-A]: message received on a channel · call flow of a channel · employee did not reply · customer did not reply · conversation assigned · conversation closed · custom property changed · lifecycle stage changed · task created · task completed · SLA breached · ticket created/updated · manual (run from a conversation)
- Steps [H-A]: notify (push/email) · wait (business-hours aware) · condition branch · assign / reassign · send message · send template · create task · create ticket · add/remove tag · update contact field · ask for information (e.g. phone number) · call AI agent · hand off to human · close
- Flow stops when an employee replies (configurable) — Match [H-A]
- Templates (e.g. "missed call, nobody called back", "no reply in 30 min → reassign") — Match
- Business-hours awareness and out-of-hours replies — Match
- WhatsApp message/menu flows with buttons — Match
- Test run before publish; run history with step trace and errors — Match
- Plan limits on number of automations — Idea (D-014)

AI agent builder
- AI agent for WhatsApp and for voice, configured separately — Match [H-O]
- Identity, company overview, personality / tone — Match [H-O]
- Role preset: sales, customer service, retention — Match [H-O]
- Directives (instructions) and quality checklist — Match
- Knowledge base: products/services, FAQ, policies, restricted info, offers; files, website URLs, Q&A pairs; sync status — Match [H-O]
- Actions & tools: built-in actions (create ticket, assign, tag, send template, look up contact), integrations, custom API / webhook — Match
- Handoff rules: name, owner (team or person), default fallback, example questions — Match [H-O]
- Test playground / test chat before going live; "ask the agent" helper to draft instructions — Match [H-O]
- Publish and versions — Match
- AI voice agent as a call-flow task — Match [Fig]
- AI agent analytics: resolved vs handed off, unanswered questions — Match [H-A]
- Usage metering of AI conversations and minutes — Idea (D-014)

## 10. Analytics & reports → MOD-08

Principles (Master Doc §17): every KPI has a written definition; date range and timezone explicit; zero vs missing data; data freshness visible; drill-down reconciles with totals; exports follow permissions.

Global controls
- Date range, compare to previous period, timezone — Core [Fig]
- Filters: channel, branch, team, agent — Core [Fig]
- Data freshness indicator ("Data: ready", updated X min ago) — Core [Fig]
- KPI cards with definition tooltip and delta vs previous period — Core [Fig]
- Metric definitions register (open questions D-013) — Core [Fig]

Overview
- Totals: interactions, calls, messages, conversations, first response, rating — Core [Fig] [H-O]
- Daily volume by channel — Core [H-O]
- Activity heatmap (day × hour) — Match [Fig] [H-O]

Calls
- Call volume trend — Core [Fig]
- Call outcomes taxonomy: answered inbound, completed outbound, missed, customer didn't answer, left in IVR, abandoned — Core (D-013) [H-O]
- Outcome trends — Core [Fig]
- Answer rate, speed of answer, average wait, average duration, abandoned calls — Core [Fig]
- By number, queue, flow — Core
- Queue performance table: available agents, waiting, avg wait, SLA % — Core [Fig]

Conversations & digital channels
- WhatsApp and digital analytics: message volume over time, incoming vs outgoing, first reply time — Core [Fig] [H-O]
- Open backlog, waiting for reply now — Match [H-O]
- Volume by channel — Core
- Contacts linked across channels vs not linked (identity coverage) — Match [Fig]

Service level
- Avg delay, breach rate, breaches this period — Core [Fig] [H-O]
- On-time vs late replies per day — Core [Fig]
- Breakdown per agent — Match [Fig]
- Late replies drill-down to each conversation with the rule applied — Core (D-021) [Fig]
- Peak hours heatmap for staffing — Match [H-O]

Tickets
- Volume and backlog, resolution time, first response, by category, by priority, created from conversations vs standalone, reopened — Match

Team & agents
- Team performance: active members, calls and conversations per member — Match [Fig] [H-O]
- Agent performance detail: handled, response-time trend, rating — Match [Fig]
- Per-agent activity heatmap and presence vs working hours — Match [H-O]
- Agent self-stats — Idea

Customers
- Customer analytics: total, new, returning, active, inactive; activity trend; primary channel — Match [Fig]
- Customer stage flow (Sankey), win rate, time to close — Idea (D-023) [H-O]

CSAT
- Average rating, satisfied %, submitted ratings, response rate, distribution, trend, feedback list with employee/channel/sentiment — Match [Fig] [H-O]

AI insights
- Topics treemap sized by volume and colored by sentiment — Core (D-022) [H-O]
- Topic clusters; AI-suggested tags with one-click add — Core [H-O]
- Highest-risk topics (volume × negative sentiment) — Match [H-O]
- Sentiment by weekday — Match [H-O]
- Coaching leaderboards (most improved, saves conversations); per-agent sentiment cards — Core [H-O]
- Sentiment × speed scatter with "never replied" flag — Core [H-O]
- Narrative weekly AI report (written insights with mini trends) — Core (D-022) [H-O]
- AI automation analytics: resolved by AI, handoffs, runs per agent/flow — Match
- Marketing attribution per link/campaign — Idea [H-O]

Reports & exports
- Create export (scope, period, format CSV/PDF), export history with status (completed, processing, failed) — Match [Fig]
- Scheduled reports — Match [Fig] (marked as needing engineering approval)
- CDR export — Match
- Dashboard widget management and branch overview (permissioned) — Idea [Fig]

## 11. Organization & access → MOD-09

- Users: invite, list, edit, deactivate, reset sessions, activity log — Core [Fig]
- Agents: create agent (name, alias, email, role, department) — Core [Fig]
- Teams: name, description, type, members, portfolio — Core [Fig]
- Departments — Match [Fig]
- Branches / regions — Match [Fig]
- Portfolios (group teams by business line: Revenue, Service, Customer Experience, Finance) — Idea [Fig]
- Default roles (Admin, Super admin, Supervisor, Agent) — Core (D-010) [Fig]
- **Custom roles with permission modules**: Overview · General settings · Channels · Tickets · Voice & calls · Conversations · Contacts & CRM · Users & teams — Core (D-010) [Fig]
- Scope per permission (own, team, all) — Core [Fig]
- Audit log of configuration changes (old vs new value, filters) — Core (D-021)
- Online presence and presence history — Match

## 12. Workspace settings → MOD-10

- Organization profile: business identity, country, regional defaults, language — Core [Fig]
- Working hours and holiday exceptions — Core [Fig]
- SLA configuration: response and resolution targets, escalation thresholds, pause outside hours, reminder before breach — Core [Fig]
- Transcription & summary: language/dialect, auto summary, who can read transcripts — Core (D-026)
- Customer data fields and reusable conversation/ticket properties — Match [Fig]
- Tags used across customers, conversations, tickets — Match [Fig]
- Quick replies — Match
- Call dispositions — Match
- Ticket settings: categories, priorities, statuses, custom fields, routing & escalation — Match
- Notifications: operational and account notification preferences — Match [Fig]
- Data retention for recordings, transcripts and conversations — Core [Fig]
- CSAT surveys — Match

## 13. Account & platform → MOD-11

- Billing & usage: plan, seats, invoices — Core
- Usage balance for metered items (AI conversations, AI minutes, messages, Meta allowance) — Idea (D-014) [H-O]
- Integrations: CRM/helpdesk, Salla/Zid, Zapier, AI tools — Match [Fig]
- Public API with documented rate limits; API keys — Match
- Webhooks — Match [Fig]
- Security: authentication, password policy, 2FA, sessions, SSO later — Match [Fig]
- System status: service and integration status — Match [Fig]
- Data residency (KSA hosting), encryption in transit and at rest — Core (D-016)
- Licensing claims (CST, ISO 27001, NCA, SAMA readiness) — Core (D-016, gating)

## 14. Onboarding, home & personal → MOD-12

- Sign in, forgot password, accept invite, two-step verification — Core
- Setup wizard / organization setup checklist with progress (profile, number, call flow, team, invite agent, connect WhatsApp) — Core [Fig]
- Role-based home: Admin (setup progress, channel health, operational alerts, quick actions), Supervisor (live snapshot, alerts), Agent (my conversations, my tickets, calls to return) — Core (D-025) [Fig]
- Operational alerts (e.g. number has no call flow, WhatsApp check failed) — Match [Fig]
- Global search / jump to (⌘K) — Match [Fig]
- Notifications center — Core [Fig]
- My profile and availability status — Core
- Help center and support ticket to 4DCall — Match [Fig]
- Arabic / RTL UI — Open (D-012)

## 15. Coverage map: catalog → module docs

| Module doc | Catalog sections |
|---|---|
| MOD-01 Chat center | §4 |
| MOD-02 Channels & customer identity | §5, §7 |
| MOD-03 Voice & telephony | §1, §2, §3 |
| MOD-04 Tickets | §6 |
| MOD-05 Contacts & CRM | §8 |
| MOD-06 AI automation | §9 |
| MOD-07 Supervisor & quality | §3A |
| MOD-08 Analytics & reports | §10 |
| MOD-09 Organization & access | §11 |
| MOD-10 Workspace settings | §12 |
| MOD-11 Account & platform | §13 |
| MOD-12 Onboarding, home & personal | §14 |

## 16. Still open before scoping

- D-005 capacity vs scope · D-006/D-007 providers (queue, listen/whisper/barge, transcription all depend on them) · D-010 roles · D-012 Arabic/RTL and dialect transcription · D-013 metric definitions · D-014 pricing and AI metering · D-018 AI phasing beyond transcription/summary · D-019 mobile · D-020 which channels first · D-023 sales pipeline.

---

<!-- FILE: docs/06_bevatel_omnichannel_note.md -->

# Bevatel — how it handles omnichannel (calls + WhatsApp)

Version 0.1 · 3 Nov 2026 · Source: bevatel.com, blog.bevatel.com, support.bevatel.com, docs.bevatel.com (all Advertised/A). No trial yet.

## Short answer
Bevatel is NOT built around Hatif's idea of one thread per customer that holds calls and WhatsApp together. Bevatel is a telecom provider (9200 numbers, SMS, Cloudline) selling a suite of separate products: Cloud Call Center, Business Chat (WhatsApp + other chat channels), CRM, AI voice agent (Smart Beva), plus a newer "Unified Communications Workspace" that puts calls and conversations on one screen.

## Voice
- Cloud Call Center: IVR, call waiting/queue, automatic call distribution, live panel with waiting lists, supervisor listen / private direction (whisper) / withdraw / end call, agent states (available, busy, meeting, on call, break), recordings kept 1 month in packages, CRM/ERP integration as API add-on. (bevatel.com/cloud-call-center)
- No mention of WhatsApp, transcription or tickets on the call center pages.
- Agents use a Webphone inside the platform; users switch between workspaces and "services" from the sidebar (support KB "How to log in and navigate workspaces"). This suggests calls and chat are separate services in one shell.

## Chat (Business Chat)
- One unified inbox for WhatsApp, Instagram, Messenger, Telegram, live chat, email.
- Features listed in their user guide: contacts, segments, conversation routing, folders, priority, custom attributes, pre-chat form, workflow, campaigns, CSAT, reports, canned responses; integrations Dialogflow, Dyte, Google Translate, OpenAI, webhook.
- Conversation statuses Open / Pending (bot) / Snoozed / Resolved; private notes; transfer with full history.
- Customer identity: live chat identifies contacts by email (SDK setUser, pre-chat form, email prompt); WhatsApp by phone. Blog says staff can "merge conversations from different channels into a single conversation thread" — a manual merge, not automatic.
- Inference (not stated by Bevatel): the docs structure, status model, "self-hosted installation" notes and integration list match the open-source Chatwoot platform. If true, each channel is a separate inbox with its own conversations, the contact profile lists conversations from several inboxes, and cross-channel linking is manual merge.
- HubSpot integration logs WhatsApp contacts (name, phone, source) into HubSpot; no call logging mentioned.

## What this means for 4DCall
1. Bevatel has the contact-center depth Hatif lacks (queue, supervisor, agent states). It is the closer competitor on C1.
2. Its omnichannel is "many channels in one inbox", not "one customer, one thread, calls included". No evidence that a call appears inside the chat thread or that calls are transcribed.
3. Identity across channels relies on email/phone per channel plus manual merge — the same problem described in MOD-02. Our edge: automatic phone-anchored linking, merge suggestions, and call transcript + summary inside the same thread (D-026).
4. The "Unified Communications Workspace" may close part of this gap. Needs a demo to check: does a call show in the chat thread? one contact across call + WhatsApp? transcription?

---

<!-- FILE: docs/07_mvp_scope.md -->

# 4DCall — MVP Scope (P1)

Version 0.1 · 3 Nov 2026 · Draft for decision · Owner: Product Owner / PM / Eng Lead
Closes: D-005 (proposal) · Inputs: PRD, 05_full_feature_catalog v0.2, modules MOD-01–12, decision log D-001–D-028

## 1. Decision this document asks for
P1 = the smallest product that proves the wedge to paying pilot customers in Saudi Arabia:
**a chat center where calls are readable text, on a real contact-center engine, for voice + WhatsApp.**
Everything that does not prove that, or that a pilot customer cannot run without, moves to P2 or later.

## 2. Assumptions
| Assumption | Source | If wrong |
|---|---|---|
| Team of 5+ engineers | Product owner | Fewer engineers → apply the cut order in §6 |
| ~3 months to first version with real customers | Product owner | Shorter → cut order §6 |
| Telephony provider supports queue, recording, listen/whisper/barge | D-007 (open) | If not, pillar 3 needs another provider before build |
| Arabic (Saudi dialect) transcription is good enough for agents to read | Provider test (14_provider_evaluation) | If not, ship recording + summary, transcript as beta |
| Pilot customers: 3–5 teams of 5–30 agents | Proposal | Larger teams need more wallboard/reporting depth |
| Interface language: Arabic + English with RTL | D-012 (open) | English-only P1 is faster but weaker in KSA |

## 3. P1 success criteria (exit criteria for MVP)
1. A new pilot org goes from invite to first answered call through a queue in under one working day.
2. Calls and WhatsApp from the same customer land in one thread, matched by phone number, with no manual work.
3. ≥ 90% of answered calls show transcript + summary in the thread within 2 minutes of hang-up (target to confirm after provider tests).
4. Supervisors see waiting callers live and can listen / whisper / barge.
5. A broken call flow cannot be published.
6. An agent can turn selected messages into a ticket in under 10 seconds.
7. Service-level report with drill-down to the single late conversation works.

## 4. Scope per module

### MOD-01 Chat center — IN (core)
In: conversation list (Mine, Unassigned, My team, All, Resolved) · filters (channel, status, assignee, tag) · one thread per contact · call card with recording, transcript, AI summary, disposition · voicemail card · reply on WhatsApp from the thread · internal notes + @mentions · assign / reassign / transfer · tags, priority · close / reopen · contact panel · SLA timer on thread · ticket from selected messages.
Out (P2+): tasks, smart reconnect, team chat, full-history summary, AI call suggestions, merge conversations UI (merge happens via contacts).

### MOD-02 Channels & identity — IN (voice + WhatsApp)
In: channel hub (voice numbers, WhatsApp) · WhatsApp connect, templates (create, submit, status), 24h window rule in composer, quality rating · identity model (contact with many identities) · auto-link on normalized phone · manual merge / unmerge with audit.
Out: Instagram, Messenger, email, live chat (D-020 → P2 first one or two) · link suggestions for social contacts (comes with first social channel) · broadcasts.

### MOD-03 Voice & telephony — IN (core)
In: numbers list/detail · softphone dock (dial, answer, hold, mute, transfer cold/warm, keypad, ACW) · agent states (Available, Busy, Break, Offline, ACW) · call-flow builder with tasks: start, business hours, IVR menu, queue, connect team, voicemail, transfer/external, end, fallback · validation before publish · versions · queue with hold audio, position + wait announcement, timeout, overflow · ring all, round robin · recording · transcription + summary · business hours & holidays · blocked numbers · audio uploads.
Out: test call simulator (P2), callbacks (P2), skills routing (D-008), priority/VIP routing, team routing by region, AI voice agent task, send-template task (P2), conditions task (P2), customer-information task (P2), number porting, extensions dialing (P2 unless provider gives it free), Arabic TTS (P2 if provider lacks it).

### MOD-04 Tickets — IN (lean) — phase to confirm
In: create standalone · create from selected messages / transcript · list view + board view · views My / Unassigned / Team / All / Overdue · detail with source excerpt and linked thread · reply on original channel · internal notes · assign to agent or team · statuses (New, Open, In progress, Waiting on customer, Resolved, Closed) · priorities · categories (admin list) · ticket SLA (first response, resolution).
Out: merge, link related, custom fields, routing/escalation rules, export, reopen automation rules beyond "customer replies → reopened".

### MOD-05 Contacts — IN (lean)
In: list, search, filters · profile with fields, notes, tags, unified timeline, tickets · custom fields (text, number, date, select) · CSV import / export · block contact.
Out: companies as objects (use a text field in P1), consent preferences, segments, CRM integrations, pipeline (D-023).

### MOD-06 AI automation — PARTIAL (rule-based only)
In: flow builder (trigger → conditions → steps) with draft/publish/validation · triggers: message received, missed call, voicemail, no reply by agent (N min), no reply by customer, conversation closed, SLA about to breach / breached · steps: wait (business-hours aware), condition, send message, send template, assign/reassign, add tag, create ticket, notify, close · 3 templates (after-hours reply, missed call → WhatsApp template, no reply → reassign) · run log.
Out: AI agent (P2), knowledge base, actions & tools, AI voice agent, ask-for-information step (P2, comes with social channels).

### MOD-07 Supervisor & quality — IN (live)
In: wallboard (queues, waiting, longest wait, agents by state) · live calls list with listen / whisper / barge · reassign from wallboard · real-time SLA alerts · recordings & transcripts search.
Out: presence history, heatmaps, CSAT review, QA scorecards, keyword alerts.

### MOD-08 Analytics — PARTIAL (operational)
In: global controls (date range, compare, channel, team, agent, timezone, freshness) · Overview · Calls (outcomes, answer rate, speed of answer, wait, handle time, abandon, by queue/number) · Conversations (first reply, backlog, by channel) · Service level (breach rate, avg delay, per agent, late-replies drill-down) · Team (per agent) · basic Tickets (created, backlog, resolution time) · CSV export of each table.
Out: CSAT, AI insights, weekly AI report, scheduled reports, customer analytics, attribution.

### MOD-09 Organization & access — IN (lean)
In: users (invite, deactivate) · teams · departments (as team grouping, see §7) · fixed roles Owner, Admin, Supervisor, Agent (08_permissions_matrix) · audit log of config changes.
Out: custom roles (P2, D-010), branches, portfolios, presence history.

### MOD-10 Workspace settings — IN
In: org profile, time zone, language · working hours & holidays · SLA rules · transcription settings · contact fields · tags · quick replies · call dispositions · ticket categories/priorities · notifications · retention.
Out: CSAT surveys, advanced ticket routing.

### MOD-11 Account & platform — PARTIAL
In: plan, seats, invoices (manual billing acceptable for pilots) · usage counters (minutes, WhatsApp conversations, transcription minutes) · basic security (password policy, sessions, 2FA for admins) · KSA hosting.
Out: self-serve payments, API keys, webhooks, integrations, SSO, system status page.

### MOD-12 Onboarding & home — IN
In: sign in, forgot password, accept invite · setup checklist (profile, number, call flow, team, invite agent, WhatsApp) · Admin / Supervisor / Agent homes · notifications · profile & status · global search (contacts, conversations, tickets) · help & contact 4DCall support.
Out: self-serve signup (pilots are sales-led), my stats.

## 5. Out of P1 entirely
Native mobile app (D-019, responsive web only) · channels beyond voice + WhatsApp · AI agent and AI insights · campaigns / dialer · custom roles · public API · integrations · QA scorecards · CSAT.

## 6. Cut order if time runs short (cut from the top first)
1. Ticket board view (keep list)
2. Analytics: Team and Tickets reports (keep Overview, Calls, Service level)
3. Automation templates beyond "missed call → WhatsApp template"
4. Audio uploads (use provider default prompts)
5. Holidays (keep weekly hours)
6. CSV import (manual contact creation)
7. Whole Automation module (keep missed-call follow-up as a fixed setting)
Never cut: one thread per contact · call card with transcript + summary · queue with position announcement · agent states · listen/whisper/barge · call-flow validation · ticket from messages · service-level drill-down.

## 7. Decisions this scope assumes (confirm)
| # | Assumption in this scope | Linked |
|---|---|---|
| 1 | Ticket system is in P1, lean | New |
| 2 | Rule-based automation in P1; AI agent in P2 | D-018 |
| 3 | Transcript after the call in P1; live transcript later | New |
| 4 | Fixed roles in P1; custom roles in P2 | D-010 |
| 5 | Department = a grouping of teams, not a separate routing object | MOD-09 Q2 |
| 6 | Arabic + English UI with RTL in P1 | D-012 |
| 7 | Pilots are sales-led; no self-serve signup or payments | MOD-12 |

## 8. Rough build sequence (12 weeks, to validate with Eng Lead)
| Weeks | Focus |
|---|---|
| 1–2 | Provider integration spikes (telephony, WhatsApp BSP, STT); data model; auth; org/users/roles |
| 3–5 | Softphone, call flows + validation, queue, agent states; WhatsApp inbound/outbound; identity by phone |
| 6–7 | Chat center thread, call card, transcription + summary pipeline, notes, assignment, SLA timer |
| 8–9 | Tickets (from messages + standalone), contacts, settings |
| 10 | Wallboard, listen/whisper/barge, alerts; rule-based automation |
| 11 | Analytics (overview, calls, conversations, service level) |
| 12 | Hardening, Arabic/RTL pass, pilot onboarding |

---

<!-- FILE: docs/08_permissions_matrix.md -->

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

---

<!-- FILE: docs/09_metric_definitions.md -->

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

---

<!-- FILE: docs/10_user_stories_p1.md -->

# 4DCall — User Stories and Acceptance Criteria (P1)

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / BA
Scope: P1 as defined in 07_mvp_scope. Roles and scopes: 08_permissions_matrix. Metrics: 09_metric_definitions.
Format: **ID — As a … I want … so that …**, then acceptance criteria (AC). Story IDs map to epics E1–E12 (= modules MOD-01–12). Priority: **M** must / **S** should (inside P1).

---

## E1 — Chat center (MOD-01)

**US-101 (M) — As an agent I want to see my conversations, unassigned ones and my team's in one list so that I know what to work on.**
- AC1 Views: Mine, Unassigned, My team, All (per scope), Resolved.
- AC2 Each row shows contact name, channel icon of the last message, last message preview, time, assignee, SLA state (on time / at risk / breached).
- AC3 Filters by channel, status, assignee, tag; sort by last activity (default) or SLA due.
- AC4 New messages update the list without reload.

**US-102 (M) — As an agent I want all calls and WhatsApp messages of a customer in one thread so that I never ask the customer to repeat.**
- AC1 A WhatsApp message and a call from the same normalized phone number appear in the same thread in time order.
- AC2 Each item shows its channel badge and direction.
- AC3 Older history loads on scroll; "jump to date" available.

**US-103 (M) — As an agent I want each call to appear as a card with recording, transcript and summary so that I can read a call instead of listening to it.**
- AC1 After hang-up, a call card appears showing direction, number, duration, outcome, agent, disposition.
- AC2 Recording plays inside the card with play/pause/seek and speed control.
- AC3 Transcript shows speaker labels (Agent / Customer) and timestamps; clicking a line seeks the audio.
- AC4 AI summary shows at the top of the card (3–5 lines).
- AC5 While processing, the card shows "Transcribing…"; on failure, "Transcript unavailable — Retry" and the recording stays playable.
- AC6 Target: transcript and summary ready within 2 minutes of hang-up for 90% of calls.

**US-104 (M) — As an agent I want to reply on WhatsApp from the thread so that I answer without switching tools.**
- AC1 Composer defaults to the channel of the last customer message.
- AC2 Within 24 h of the customer's last WhatsApp message, free text and attachments are allowed.
- AC3 After 24 h, the composer only allows an approved template and explains why.
- AC4 Message status shows sending, sent, delivered, read, failed (with reason and retry).

**US-105 (M) — As an agent I want to write internal notes and @mention colleagues so that we can discuss a case without the customer seeing it.**
- AC1 Notes have a distinct color and an "Internal" label.
- AC2 Sending a note requires the note mode; the customer composer and note composer are visibly different.
- AC3 @mention notifies the user and grants read access to the thread.

**US-106 (M) — As an agent I want to assign, reassign or transfer a conversation so that the right person handles it.**
- AC1 Assign to a person or a team; assignment events show in the thread.
- AC2 The new assignee gets a notification.
- AC3 A draft in progress is kept if the thread is reassigned; the writer sees a warning.

**US-107 (M) — As an agent I want to create a ticket from selected messages so that follow-up work is tracked without copying text.**
- AC1 Agent can select one or more messages, or a range of transcript lines, and choose "Create ticket".
- AC2 The ticket form opens pre-filled: contact, channel, subject suggestion, description = selected text with timestamps and speakers.
- AC3 Agent sets assignee (person or team), priority, category; saves in one step.
- AC4 The thread shows "Ticket #… created" linking to the ticket; the ticket links back to the thread.
- AC5 The thread stays open.

**US-108 (M) — As an agent I want to close and reopen conversations so that my list shows only active work.**
- AC1 Close stops the conversation SLA timer.
- AC2 A new customer message reopens the thread and starts a new SLA timer.

**US-109 (M) — As an agent I want to see the customer's details beside the thread so that I have context.**
- AC1 Panel shows name, identities (phones, WhatsApp), custom fields, tags, notes, open tickets, last interactions.
- AC2 Fields editable inline (per permission).

**US-110 (S) — As an agent I want to tag and prioritize a conversation so that it can be filtered and reported.**
- AC1 Tags from the workspace list; priority Low/Normal/High/Urgent.

**US-111 (M) — As an agent I want to see the SLA countdown on a thread so that I reply before the target.**
- AC1 Timer shows time left; turns "at risk" at 80% of target and "breached" after.

---

## E2 — Channels and identity (MOD-02)

**US-201 (M) — As an admin I want to connect our WhatsApp Business number so that customers' messages reach the chat center.**
- AC1 Guided connection through the BSP flow; status Connected / Pending / Failed with reason.
- AC2 Test message can be sent after connection.
- AC3 Quality rating and messaging limit are visible.

**US-202 (M) — As an admin I want to create WhatsApp templates and submit them for approval so that agents can message customers after 24 h.**
- AC1 Fields: name, language (AR/EN), category, body with variables, buttons; live preview.
- AC2 Status Draft / Submitted / Approved / Rejected (with Meta's reason).

**US-203 (M) — As the system I want to match every call and WhatsApp message to one contact by phone number so that the thread is unified automatically.**
- AC1 Numbers are normalized to E.164 (05XXXXXXXX → +9665XXXXXXXX; 9665… → +9665…).
- AC2 Same normalized number → same contact, every time.
- AC3 Unknown number → new contact with that phone identity.
- AC4 Withheld caller ID → "Unknown caller" contact per call, linkable later.

**US-204 (M) — As a supervisor I want to merge two contacts that are the same person so that their history becomes one thread.**
- AC1 Merge dialog shows both records side by side; user picks field values on conflict.
- AC2 Identities, notes, tickets and threads move to the surviving contact; timelines combine in time order.
- AC3 Merge is logged with user, time and reason.

**US-205 (M) — As a supervisor I want to undo a wrong merge so that data is not lost.**
- AC1 Unmerge restores both contacts and their own identities and messages.
- AC2 Unmerge is logged.

**US-206 (S) — As an admin I want to see the health of each channel so that I know when something breaks.**
- AC1 Channel hub lists each channel with status and last event time.
- AC2 Failed channel raises an alert on Admin home.

---

## E3 — Voice and telephony (MOD-03)

**US-301 (M) — As an agent I want a softphone docked on every screen so that I can take calls while I work.**
- AC1 Incoming call shows caller name (if known), number, queue; Answer / Decline.
- AC2 On answer, the caller's thread opens beside the softphone.
- AC3 Controls: mute, hold, keypad, transfer (cold and warm), hang up.
- AC4 Microphone permission is checked before the agent can go Available.
- AC5 Closing the tab during a call shows a confirmation.

**US-302 (M) — As an agent I want to set my state so that I only receive calls when I can take them.**
- AC1 States: Available, Busy, Break, Offline; ACW is set automatically after a call.
- AC2 Queue calls are only offered to Available agents.
- AC3 ACW ends automatically after the org's max ACW time.

**US-303 (M) — As an agent I want to make outbound calls from a contact, thread or ticket so that I can call back quickly.**
- AC1 Click-to-call on any phone identity; caller ID number selectable when the org has several.
- AC2 The call appears as a card in the contact's thread.

**US-304 (M) — As an agent I want to add a disposition after a call so that outcomes are reportable.**
- AC1 Disposition list from settings; optional note.

**US-305 (M) — As an admin I want to build a call flow visually so that I control where calls go.**
- AC1 Canvas with tasks: Start, Business hours, IVR menu, Queue, Connect team, Voicemail, Transfer / external, Fallback, End.
- AC2 Each task has a properties panel (as designed).
- AC3 Save as draft at any time.

**US-306 (M) — As an admin I want a call flow to be checked before publishing so that broken flows never go live.**
- AC1 Validation lists every issue with the node: missing destination, missing required field, empty IVR option, unreachable node, loop without a retry limit.
- AC2 Publish is disabled while issues exist.
- AC3 Publishing creates a new version; in-progress calls finish on the old version.
- AC4 A number without a published flow raises an alert.

**US-307 (M) — As a caller I want to wait in a queue and know my position so that I don't hang up.**
- AC1 Hold audio plays; position and estimated wait announced at the configured interval (default 60 s).
- AC2 Distribution: ring all or round robin among Available members.
- AC3 After max wait, the call goes to the overflow destination.

**US-308 (M) — As an admin I want calls recorded and transcribed so that every call is readable.**
- AC1 Recording on by default; configurable per number; consent prompt configurable.
- AC2 Each recorded call is sent for transcription and summary in the language set in settings.

**US-309 (M) — As an admin I want working hours and holidays so that out-of-hours calls follow another path.**
- AC1 Weekly schedule per time zone; holiday list with dates.
- AC2 Business hours task uses the selected schedule.

**US-310 (M) — As an agent I want voicemails to arrive in the thread as a card with transcript so that I can follow up.**
- AC1 Voicemail card: recording, transcript, caller; unassigned or routed per flow.

**US-311 (S) — As an admin I want to block numbers so that spam calls do not reach agents.**

---

## E4 — Tickets (MOD-04)

**US-401 (M) — As an agent I want to create a standalone ticket so that I can track work that did not start in a conversation.**
- AC1 Fields: subject, description, contact (search/create), channel, priority, category, assignee (person or team), attachments.
- AC2 Ticket gets a unique number with the org prefix.

**US-402 (M) — As an agent I want to see tickets in a list with views so that I find my work.**
- AC1 Views: My tickets, Unassigned, My team, All (scope), Overdue.
- AC2 Search by number, subject, contact; filter by status, priority, category, assignee.

**US-403 (S) — As a supervisor I want a board view by status so that I see the flow of work.**
- AC1 Columns = statuses; drag to change status (permission check).

**US-404 (M) — As an agent I want a ticket detail page so that I have everything to resolve it.**
- AC1 Shows description, source excerpt (if from a conversation) with link to the thread, contact panel, notes, activity, SLA due times.
- AC2 Reply to the customer goes out on the source channel (WhatsApp rules apply).
- AC3 Status change, reassign, internal note.

**US-405 (M) — As a customer I want to be told my ticket number and updates so that I know it is being handled.**
- AC1 Optional automatic message with the ticket number on creation (template outside 24 h).
- AC2 Customer reply to a resolved ticket reopens it.

**US-406 (M) — As an admin I want ticket categories, priorities and SLA targets so that tickets are organized and measured.**

---

## E5 — Contacts (MOD-05)

**US-501 (M) — As an agent I want to search contacts by name, phone or email so that I find a customer fast.**
**US-502 (M) — As an agent I want a contact profile with the unified timeline so that I see all history in one place.**
**US-503 (M) — As an admin I want custom contact fields so that we store what our business needs.** — types: text, number, date, select.
**US-504 (S) — As an admin I want to import and export contacts as CSV so that I can move existing data in.**
- AC1 Column mapping, phone normalization, preview of duplicates, result report (created, updated, skipped with reason).
**US-505 (S) — As a supervisor I want to block a contact so that abusive customers are handled consistently.**

---

## E6 — Automation (MOD-06, rule-based)

**US-601 (M) — As an admin I want to build an automation flow for a specific case so that routine follow-ups happen automatically.**
- AC1 One trigger, optional conditions, ordered steps; draft / publish; validation like call flows.
- AC2 Triggers (P1): message received, missed call, voicemail, no agent reply in N min, no customer reply in N min, conversation closed, SLA at risk / breached.
- AC3 Steps (P1): wait (business-hours aware), condition, send message, send template, assign/reassign, add tag, create ticket, notify, close.
- AC4 A flow stops when an agent replies (default on).

**US-602 (M) — As an admin I want ready templates so that I start fast.** — After-hours reply; Missed call → WhatsApp template; No reply in 30 min → reassign.

**US-603 (M) — As an admin I want a run log so that I can see what each flow did.**
- AC1 Each run: trigger, conversation link, steps executed, result, error.

---

## E7 — Supervisor and quality (MOD-07)

**US-701 (M) — As a supervisor I want a live wallboard so that I see the operation now.**
- AC1 Per queue: waiting callers, longest wait, available / busy / break agents, service level today.
- AC2 Updates live; shows last update time.

**US-702 (M) — As a supervisor I want to listen, whisper and barge on a live call so that I can coach or take over.**
- AC1 Only calls of own teams; three modes switchable during the session.
- AC2 Every session is logged (who, call, mode, duration).

**US-703 (M) — As a supervisor I want real-time alerts for SLA risk so that I act before breaches.**
- AC1 Alert when a conversation or call queue passes the at-risk threshold; one click to open or reassign.

**US-704 (M) — As a supervisor I want to search transcripts so that I find calls about a topic.**
- AC1 Full-text search in Arabic and English across transcripts in scope; results show call, date, agent, matched line.

---

## E8 — Analytics (MOD-08)

**US-801 (M) — As a supervisor I want standard filters on every report so that numbers are comparable.** — date range, compare to previous period, channel, team, agent, time zone shown, freshness shown.
**US-802 (M) — Overview report** — totals and deltas per 09_metric_definitions.
**US-803 (M) — Calls report** — outcomes, answer rate, ASA, wait, AHT, abandon rate, by queue and number.
**US-804 (M) — Conversations report** — first reply time, backlog, by channel.
**US-805 (M) — Service level report with drill-down** — breach rate, average delay, on-time vs late per day, per agent, list of late items with the rule applied; totals equal the sum of the drill-down.
**US-806 (S) — Team report** — per agent volumes, ASA, AHT, first reply, breaches.
**US-807 (S) — Tickets report** — created (from conversation / standalone), backlog, resolution time.
**US-808 (M) — Export any report table to CSV** — respects scope.

---

## E9 — Organization and access (MOD-09)

**US-901 (M) — As an admin I want to invite users with a role and teams so that people can start working.**
**US-902 (M) — As an admin I want to create teams and group them in departments so that routing and reports follow our structure.**
**US-903 (M) — As an admin I want an audit log so that I can see who changed which setting.** — actor, object, field, old value, new value, time; filter by user, object, date.
**US-904 (M) — As an admin I want to deactivate a user so that leavers lose access and their work is reassigned.** — open conversations and tickets return to team queues.

---

## E10 — Workspace settings (MOD-10)

**US-1001 (M) — SLA rules** per team / channel / priority with targets for first reply and resolution, pause outside hours option, at-risk threshold.
**US-1002 (M) — Transcription settings** — language/dialect, auto summary on/off, who can read transcripts (roles).
**US-1003 (M) — Tags, quick replies, call dispositions, contact fields** — create, edit, archive.
**US-1004 (M) — Data retention** per data type (recordings, transcripts, messages) with warning before deletion.
**US-1005 (S) — Notification preferences** per user (in-app, email).

---

## E11 — Account and platform (MOD-11)

**US-1101 (M) — As an owner I want to see plan, seats and usage so that I control cost.** — seats used, minutes, WhatsApp conversations, transcription minutes this period.
**US-1102 (M) — As an admin I want password policy, sessions and 2FA for admins so that the account is safe.**

---

## E12 — Onboarding and home (MOD-12)

**US-1201 (M) — As a new user I want to accept an invite and set my password so that I can sign in.**
**US-1202 (M) — As an admin I want a setup checklist so that I go live without missing a step.**
- AC1 Steps: organization profile, phone number, call flow published, team created, agent invited, WhatsApp connected; progress %.
- AC2 Each step links to the screen that completes it; checklist hides when done.
**US-1203 (M) — Role homes**
- Admin: setup progress, channel health, operational alerts, quick actions.
- Supervisor: live snapshot (waiting, agents by state, SLA at risk), today's alerts.
- Agent: my open conversations, my tickets, calls to return, my state.
**US-1204 (M) — Global search** across contacts, conversations and tickets (⌘K), scope-aware.
**US-1205 (S) — Help and contact 4DCall support** — help center link, support ticket form (vendor).

---

## Non-functional acceptance (applies to all stories)
- Arabic and English, RTL layout correct in Arabic (D-012).
- Every list has empty, loading, error and no-permission states (12_states_guide).
- Permission checks on the server (08_permissions_matrix).
- Every configuration change is in the audit log.

---

<!-- FILE: docs/11_screen_inventory.md -->

# 4DCall — Screen Inventory and Design Status

Version 0.8 · 4 Nov 2026 · Owner: Design
Source: Sitemap v0.4 (FigJam) + Figma file `S0LlnIG8piqrSY1bl0bm0j`, pages **01 · Wireframes (lo-fi)** (88 frames), **02 · Analytics (hi-fi)** (13 frames + the restyled Overview), **03 · App (hi-fi)** (20 screens + 3 shared assets), **Page 1**, **Design System**, **Support Ticket — New Design**.

**Two tracks:** lo-fi (a wireframe exists) and hi-fi (a visual design exists, built on the 4dcall shadcn library).

**Lo-fi coverage of every P1 page is complete.** Remaining lo-fi gaps are P2, Idea or TBD.

**New in 0.8 — everything on page 03 is built from components, not hand-drawn frames.** See §7. Thirteen screens added: Admin home, the Chat center and its three states, the softphone state set, the Agents section and all of Live & Monitor.

## 1. Summary
| Section | Sitemap pages | Lo-fi frames | Lo-fi P1 gap | Hi-fi done |
|---|---|---|---|---|
| 1 Auth & onboarding | 5 | 4 | — (1.4 is TBD) | 1 (+2 states) |
| 2 Home | 3 | 3 | — | 3 |
| 3 Personal | 4 | 4 | — | 1 |
| 4 Chat center | 4 | 4 | — (4.4 Tasks is P2) | **4** |
| 5 Softphone | 3 | 2 | — (5.3 Callbacks is P2) | **1** (8 states) |
| 6 Tickets | 3 | 4 | — | 3 |
| 7 Contacts | 4 | 4 | — | 2 |
| 8 Live & Monitor | 5 | 5 | — | **5** |
| 9 Quality | 4 | 3 | — (9.4 is Idea) | 0 |
| 10 Analytics | 13 | 13 | — | 13 |
| 11 Channels | 13 | 9 | — (11.4–11.7 are P2/Idea) | 2 |
| 12 AI automation | 5 | 6 | — | 0 |
| 13 Campaigns | 2 | 3 | — | 0 |
| 14 Workspace settings | 9 | 9 | — | 1 (index) |
| 15 Organization | 5 | 5 | — | 3 |
| 16 Account | 5 | 5 | — | 0 |
| 17 Agents | 6 | 6 | — | **4** |
| **Total** | **93** | **88** | **none** | **43** |

⚠️ below marks a hi-fi screen still in the **old** visual language (see §7).

## 2. Detail by section

### 1 Auth & onboarding
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 1.1 | Sign in | P1 | ✅ `225:406` | ✅ `343:390` | Centred auth card on the gradient, no app shell |
| 1.1b | Sign in · two-step | P1 | (note on 1.1) | ✅ `343:427` | 6-digit code, resend timer. Covers 1.4 |
| 1.1c | Sign in · wrong password | P1 | (note on 1.1) | ✅ `343:462` | Error banner, attempts left, inline field error |
| 1.2 | Forgot password | P1 | ✅ `225:430` | — | |
| 1.3 | Accept invite | P1 | ✅ `225:447` | — | Entered from the invite sent by 17.2 |
| 1.4 | Two-step verification | TBD | — | ✅ as 1.1b | No longer a design gap; still a spec decision |
| 1.5 | Setup wizard | P1 | ✅ `225:471` | Partial — checklist on 2.1 | |

### 2 Home
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 2.1 | Admin home | P1 | ✅ `223:391` | ✅ `353:390` | Setup checklist, plan & usage, channel health, audit activity, team & seats. Live-queue detail deliberately left to 2.2 and 8.x |
| 2.2 | Supervisor home | P1 | ✅ `223:600` | ✅ `346:390` | Live KPIs, queues now, agent list, SLA-risk table, hourly line |
| 2.3 | Agent home | P1 | ✅ `223:859` | ✅ `348:390` | My queue only, plus the docked softphone |

### 3 Personal
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 3.1 | Notifications | P1 | ✅ `225:530` | Partial — bell in header | |
| 3.2 | Profile & status | P1 | ✅ `225:675` | — | |
| 3.3 | My stats | P1 | ✅ `247:587` | ✅ as 8.5 `373:1871` | Agent self-view |
| 3.4 | Help & support | P1 | ✅ `258:390` | ✅ Demo file `lAl0Ah2zrw7DIvrMjVfjmU`, MOD-12 · Flow 11 (`628:68420`): H1 Help center `2150:16907` · H2 Article `2151:17070` · H3 Contact support `2152:17190` · H4 My requests `2153:17331` · H5 Request detail sheet `2154:17567` (15 Dec 2026). Old ⚠️ AR `159:5232`, EN `161:5231` kept | Vendor support, not §6 |

### 4 Chat center
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 4.1 / 4.2 / 4.3 | List + conversation + contact panel | P1 | ✅ `226:390` | ✅ `355:390` | Three-pane shell on Conversation Message components |
| 4.2a | Select messages → create ticket | P1 | ✅ `226:709` | ✅ `356:390` | Selection bar, ringed bubbles, modal with AI-suggested subject |
| 4.2b | Call transcript drawer | P1 | ✅ `226:1083` | ✅ `356:919` | Player, AI summary, searchable transcript |
| 4.2c | 24 h window closed + unlinked identity | P1 | ✅ `226:1463` | ✅ `356:1292` | Identity banner, template-only composer, identity-coverage note |
| 4.4 | Tasks | P2 | — | — | |

### 5 Softphone
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 5.1 | Softphone dock — states | P1 | ✅ `227:390` | ✅ set `358:642` | Component set, 8 variants: Minimized · Incoming · Active · Dialpad · Transfer · After-call work · Missed and voicemail · Error |
| 5.2 | Voicemail | P1 | ✅ `258:660` | Partial — in the dock's voicemail state | Full page still to do |
| 5.3 | Callbacks | P2 | — | — | |

### 6 Tickets
| ID | Page | Phase | Lo-fi | Hi-fi | Notes |
|---|---|---|---|---|---|
| 6.1 | Ticket list | P1 | ✅ `227:608` | ⚠️ `79:5151` | Table shows call-flow columns — wrong content |
| 6.1b | Ticket board | P1 | ✅ `227:1017` | ⚠️ `41:5439`, `79:3945` | Construction/HVAC sample data |
| 6.2 | Ticket detail | P1 | ✅ `227:1309` | ⚠️ `76:3298` | Add source excerpt and SLA due times |
| 6.3 | New ticket | P1 | ✅ `227:1512` | ✅ modal on `356:390` | The "from conversation" variant now exists |

### 7 Contacts
| ID | Page | Phase | Lo-fi | Hi-fi |
|---|---|---|---|---|
| 7.1 | Contact list | P1 | ✅ `229:390` | ⚠️ `43:9607` |
| 7.2 | Contact profile | P1 | ✅ `229:718` | ⚠️ `61:12436` · panel version on `355:390` |
| 7.3 | Import / export | P1 | ✅ `229:949` | Partial |
| 7.4 | Duplicates & merge | P1 | ✅ `229:1118` | — |

### 8 Live & Monitor
| ID | Page | Phase | Lo-fi | Hi-fi | Contents |
|---|---|---|---|---|---|
| 8.1 | Wallboard | P1 | ✅ `229:1352` | ✅ `372:390` | Alert banner, 5 live KPIs, queue table with service level, agent roster |
| 8.2 | Live calls | P1 | ✅ `229:1584` | ✅ `372:1143` | Active-call table with sentiment, selected-call panel with Listen / Whisper / Barge and live transcript |
| 8.3 | Agent presence | P1 | ✅ `229:1787` | ✅ `373:390` | State, time in state, queues, calls, open chats, force-state control. Idle-over-15-min surfaced as a KPI |
| 8.4 | Agent detail | P1 | ✅ `247:390` | ✅ `373:1239` | One agent: KPIs, daily volume, CSAT trend, availability timeline, sentiment, top topics |
| 8.5 | My stats (= 3.3) | P1 | ✅ `247:587` | ✅ `373:1871` | Agent self-view: own KPIs, ranking with Progress bars, recent feedback, availability |

### 9 Quality
| ID | Page | Phase | Lo-fi | Hi-fi |
|---|---|---|---|---|
| 9.1 | Recordings & transcripts | P1 | ✅ `229:2049` | — |
| 9.2 | CSAT responses | P2 | ✅ `229:2359` | Partial — `34:3025` |
| 9.3 | QA scorecards | Later | ✅ `229:2601` | — |
| 9.4 | Keyword alerts | Idea | — | — |

### 10 Analytics
Thirteen tabs at y≈27271: Overview · Calls · Conversations · **Channels** · Tickets · Service level · Team · **Agents** · CSAT · AI insights · Reports · Weekly report · Customer stage.

| ID | Page | Lo-fi | Hi-fi |
|---|---|---|---|
| 10.1 Overview | | ✅ `237:390` | ⚠️ `280:1253` · **restyled `304:9380`** |
| 10.2 Calls | | ✅ `238:390` | ⚠️ `282:1253` |
| 10.3 Conversations | | ✅ `238:615` | ⚠️ `282:1890` |
| 10.3b Channels | | ✅ `311:390` | ⚠️ `315:3976` |
| 10.4 Tickets | | ✅ `239:390` | ⚠️ `282:2482` |
| 10.5 Service level | | ✅ `239:603` | ⚠️ `283:1691` |
| 10.6 Team | | ✅ `240:390` | ⚠️ `283:2336` |
| 10.6b Agents | | ✅ `266:390` | ⚠️ `283:3013` |
| 10.7 CSAT | | ✅ `240:640` | ⚠️ `285:2425` |
| 10.8 AI insights | | ✅ `241:390` | ⚠️ `285:2954` |
| 10.9 Reports | | ✅ `241:760` | ⚠️ `285:3533` |
| 10.10 Weekly report | | ✅ `242:390` | ⚠️ `285:4099` |
| 10.11 Customer stage | | ✅ `242:576` | ⚠️ `285:4560` |

**Five views that look alike but answer different questions:**
- **10.3b Channels** — the channel as the unit. "How is Instagram doing, and can we even tell who those customers are?"
- **10.6 Team** — the team as one unit. "How is Support doing?"
- **10.6b Agents** — agents ranked against each other, for reporting and export.
- **17.4 Agent analytics** — the same comparison, but beside the admin controls so a finding can be acted on.
- **8.4 Agent detail** — one named agent, live. "What is happening with Nora right now?"

**Identity coverage is the metric to defend.** MOD-02 makes the phone number the identity anchor; a social-only contact cannot be matched to a call. 4.2c shows what that costs an agent in the moment.

### 11 Channels
| ID | Page | Phase | Lo-fi | Hi-fi |
|---|---|---|---|---|
| 11.1 | Channel hub | P1 | ✅ `232:390` | Partial — health list on 2.1 |
| 11.2 | Voice & phone numbers | P1 | ✅ `232:545` | Partial |
| 11.3 | WhatsApp | P1 | ✅ `232:741` | — |
| 11.4–11.7 | Instagram & Messenger, Email, Live chat, SMS/Telegram | P2/Idea | — | — |
| 11.8 | Call flows & IVR | P1 | ✅ `232:972` | ⚠️ `56:2498`, `61:7775`–`61:10612`, `146:5155`–`146:9289` |
| 11.9 | Queues | P1 | ✅ `232:1133` | ⚠️ node only |
| 11.10 | Hours & holidays | P1 | ✅ `232:1361` | — |
| 11.11 | Extensions | P1 | ✅ `259:390` | Partial — allocated in 17.2 |
| 11.12 | Audio library | P2 | ✅ `259:715` | — |
| 11.13 | Blocked numbers | P2 | ✅ `232:1551` | — |

### 12 AI automation · 13 Campaigns
All lo-fi only: 12.1 `233:390`, 12.2 `233:579`, 12.2b `233:808`, 12.3 `233:943`, 12.4 `233:1152`, 12.5 `233:1285`; 13.1 `233:1523`, 13.1b `233:1719`, 13.2 `233:1850`.
Section 12 calls AI bots "AI agents"; section 17 means people. Keep the naming distinct in UI copy.

### 14 Workspace settings
Index ⚠️ `155:9197`. Lo-fi only: 14.1 `234:390` · 14.2 `234:612` · 14.3 `234:755` · 14.4 `234:943` · 14.5 `234:1150` · 14.6 `234:1355` · 14.7 `234:1526` · 14.8 `234:1713` · 14.9 `234:1835`.

### 15 Organization
| ID | Page | Lo-fi | Hi-fi |
|---|---|---|---|
| 15.1 Organization profile | ✅ `235:390` | Partial |
| 15.2 Users | ✅ `235:525` | ⚠️ `94:3531`, `108:14986` |
| 15.3 Teams | ✅ `235:781` | ⚠️ `106:11219`, `108:12979` |
| 15.4 Roles & permissions | ✅ `235:951` | ⚠️ `113:5374`, `127:9430`, `139:5107`–`139:6136` |
| 15.5 Audit log | ✅ `235:1104` | Partial — activity card on 2.1 |

### 16 Account
Lo-fi only: 16.1 `235:1348` · 16.2 `235:1558` · 16.3 `235:1670` · 16.4 `235:1848` · 16.5 `235:2019`.

### 17 Agents
| ID | Page | Phase | Lo-fi | Hi-fi | Contents |
|---|---|---|---|---|---|
| 17.1 | Agents — list | P1 | ✅ `262:391` | ✅ `367:827` | Every agent in one table. **Unassigned to a queue** is a KPI — the silent failure that leaves an agent idle. Bulk bar: assign to queue, add skill, change team, change role, suspend |
| 17.2 | Add agent | P1 | ✅ `262:756` | ✅ `369:486` | Four-step wizard shown on **Routing**, the step that must not be skipped. Summary rail, seat warning tied to 16.1, "what this agent will see" |
| 17.3 | Agent settings | P1 | ✅ `262:1049` | ✅ `370:390` | Configuration only. Queues with priority, skills with proficiency, capacity, fallback chain, danger zone |
| 17.4 | Agent analytics | P1 | ✅ `263:390` | ✅ `371:677` | Leaders, comparison table with sparklines, utilisation heatmap |
| 17.5 | Schedules & shifts | P2 | ✅ `263:970` | — | |
| 17.6 | Skills & routing rules | P1 | ✅ `263:1430` | — | Ordered WHEN/THEN rules plus a test-a-route dry run |

## 3. Wireframes page — layout convention
Column pitch **1540 px**, one row per sitemap section, row label 296 px above the first frame, frame width 1440.

| Row | Section | y | Frames |
|---|---|---|---|
| 1 Auth | −7985 | 4 | |
| 2 Home | −3903 | 3 | |
| 3 Personal | 179 | 3 | |
| 4 Chat center | 4261 | 4 | |
| 5 Softphone | 8343 | 2 | |
| 6 Tickets | 12425 | 4 | |
| 7 Contacts | 16507 | 4 | |
| 8 Live & Monitor | 20589 | 5 | |
| 9 Quality | 24671 | 3 | |
| 10 Analytics | 27271 | 13 | |
| 11 Channels | 32129 | 9 | |
| 12 AI automation | 35131 | 6 | |
| 13 Campaigns | 39213 | 3 | |
| 14 Workspace settings | 43295 | 9 | |
| 15 Organization | 47377 | 5 | |
| 16 Account | 51459 | 5 | |
| 17 Agents | 55541 | 6 | |

Naming: `<ID> <Page name> — lo-fi`. The `b` suffix marks a screen inserted between two numbers rather than renumbering.

**Known state:** row 10 holds a second, byte-identical copy of all twelve pre-Channels frames (ids starting `260:`). Verified identical, left in place by decision; not additional screens.

## 4. Open items
| Item | Why it matters | Who decides |
|---|---|---|
| MOD-08 has no channels report | 10.3b exists in Figma but not in the spec | PM |
| Identity coverage definition | What counts as "linked"? A verified phone, or any phone seen once? | PM + Analyst |
| Cross-channel movement | Needs an event model that tracks a conversation changing channel. Nothing in MOD-08 §8 emits that today | Eng |
| 10.6b vs 17.4 | Deliberate duplication — reporting vs action. Collapse if pilot users find it redundant | Product |
| 15.2 Users vs 17.1 Agents | 15.2 owns identity and role for all users; 17.1 owns routing, skills and capacity for agents | Product |
| Softphone control icons | The eight dock states use letter glyphs for Mute / Hold / Transfer etc. — the icon set has no match yet | Design |

## 5. Design debt in the older hi-fi pages (Page 1)
| Issue | Where | Fix |
|---|---|---|
| 87 top-level frames all named "Admin Console Design System" | Page 1 | Rename by sitemap ID + page name |
| Hand-built, not on Design System components | Page 1 | Rebuild on **4dcall shadcn** as each screen is revisited |
| Floating prototype nav | `13:1173` and copies | Delete from screens |
| Sample content from other domains (demolition, HVAC) | Ticket board `41:5439` | Replace with 4DCall support examples |
| Ticket table shows call-flow columns | `79:5151` | Correct the columns |
| Typos | Several | "Suppject" → Subject, "hight" → high, "Watsapp" → WhatsApp, "Instgram" → Instagram, "Ubload" → Upload, "Requirments" → Requirements, "Ai Alaysis" → AI analysis, "Portfoilo" → Portfolio, "Statu" → Status |
| Sidebar mixes navigation with a channel list | All older shells | Channels move to 11.1 |

## 6. What comes next
1. ~~App shell · Sign in · role homes · Admin home · Chat center · Softphone states · Agents · Live & Monitor~~ ✅
2. **Restyle the thirteen analytics tabs** (10.1–10.11) onto the §7 language and components — today they sit in two visual systems
3. **17.6 Skills & routing rules** — the WHEN/THEN editor and the test-a-route dry run; 17.1 already flags "needs routing"
4. **Channels** — hub, WhatsApp, numbers, queues, hours, extensions (11.1–11.3, 11.9–11.11)
5. **Tickets** — rebuild 6.1, 6.1b, 6.2 on the App Shell and fix their content
6. **Settings** — SLA, transcription, tags, quick replies, dispositions, retention
7. **Quality** — recordings and transcripts, CSAT responses, scorecards
8. **AI automation** — flows list, builder, run log
9. **Remainder** — merge/unmerge, audit log page, billing, security, data & privacy

## 7. The visual language and the component rule (page 03)

### The rule
**Every screen on page 03 is assembled from components.** Nothing that a component covers is drawn by hand. This is not a style preference — it is what makes a change to the library reach the screens.

| Element | Component | Source |
|---|---|---|
| Buttons | `Button` — Variant × Size × Roundness × State | 4dcall shadcn |
| Status pills | `Badge` — Status: Success · Warning · Danger · Info · Neutral | project Design System |
| Table headings and cells | `Table Header`, `Table Cell` | 4dcall shadcn |
| Text fields | `Input` — Size × State (prepend text off) | 4dcall shadcn |
| Dropdowns | `Select & Combobox` | 4dcall shadcn |
| Tabs and filter chips | `Tab` — Size × Content × State | 4dcall shadcn |
| Avatars | `Avatar` — Picture=Off, Round, tinted `#DBEAFE` / `#1447E6` | 4dcall shadcn |
| Progress bars | `Progress` — nearest of 0 / 10 / 25 / 33 / 50 / 66 / 75 / 90 / 100 | 4dcall shadcn |
| Metric tiles | `KPI` — icon swapped per metric, delta coloured by tone | project (`336:35730`) |
| Chat bubbles | `Conversation Message` — Sender: Customer / Agent | project (`178:188`) |
| Sidebar | `Sidebar` — Role (Admin · Supervisor · Agent) × Size (Full 256 · Short 64) | project (`332:794`) |
| Header | `App Header` | project (`342:1936`) |
| Softphone | `Softphone dock` — 8 states | project (`358:642`) |
| Icons | `icon/*` (26) | project Design System |
| Teammate rows | `Team Member Row` — Status variants | project (`220:916`) |

Only four things are still drawn by hand, because no component exists: **cards**, **charts** (bars, lines, sparklines, heatmaps, timelines), **hairline dividers**, and **status dots**. Cards are a candidate for a component of their own.

### The tokens
| Token | Value |
|---|---|
| Page background | linear gradient `#F3F8F2 → #F4F4F4`, top to bottom |
| Sidebar | floating 64 px rail, `#FFFFFF` @ 80 %, radius 24, 1 px `#E2E8F0`, inset 16 px |
| Header | 64 px, bottom hairline `#E2E8F0`, 16 px background blur, on an `#F2F7F1` band |
| Card | `#FFFFFF` @ 70 %, radius 24 (32 full-width), 1 px `#E5E5E5`, shadow `0 1 3 rgba(0,0,0,.04)`, padding 20 |
| Content | padding 20 / 24, 28 px below the title block, 16 px between rows |
| Headings & metrics | **Urbanist** — page title 40, metric 34, card title 16 SemiBold |
| Body & labels | **Poppins** — 15 buttons and tabs, 12 body, 11 meta, 9–10 axis labels |
| Primary | `#1556FF` fill, radius 12 · link `#1447E6` |
| Positive | `#00BC7D` / `#047857` on `#ECFDF5` · Warning `#D97706` / `#B45309` on `#FFFBEB` · Negative `#B91C1C` / `#E7000B` on `#FEF2F2` |
| Text | `#0F172A` primary · `#45556C` / `#64748B` secondary · `#90A1B9` tertiary |

### Shared assets on page 03
| Asset | Node | What it is |
|---|---|---|
| `App Shell — template` | `342:1263` | Gradient page + rail + header + empty `Content slot`. Clone it, swap the sidebar variant, fill the slot |
| `App Header` | `342:1936` | Breadcrumb, ⌘K search, help, notifications, avatar |
| `Softphone dock` | `358:642` | 8-state component set, docked bottom-right |

### Screens on page 03
| Frame | Node | x |
|---|---|---|
| 1.1 Sign in | `343:390` | 0 |
| 1.1b Sign in · two-step | `343:427` | 1540 |
| 1.1c Sign in · wrong password | `343:462` | 3080 |
| 2.2 Supervisor home | `346:390` | 4620 |
| 2.3 Agent home | `348:390` | 6160 |
| 2.1 Admin home | `353:390` | 7700 |
| 4.1–4.3 Chat center | `355:390` | 9240 |
| 4.2a Select → create ticket | `356:390` | 10780 |
| 4.2b Call transcript drawer | `356:919` | 12320 |
| 4.2c 24 h closed + unlinked identity | `356:1292` | 13860 |
| 5.1 Softphone dock states | `358:642` | 15400 |
| 17.1 Agents — list | `367:827` | 17000 |
| 17.2 Add agent | `369:486` | 18540 |
| 17.3 Agent settings | `370:390` | 20080 |
| 17.4 Agent analytics | `371:677` | 21620 |
| 8.1 Wallboard | `372:390` | 23160 |
| 8.2 Live calls | `372:1143` | 24700 |
| 8.3 Agent presence | `373:390` | 26240 |
| 8.4 Agent detail | `373:1239` | 27780 |
| 8.5 My stats | `373:1871` | 29320 |

Column pitch 1540, same as the wireframes page. The shell template and header component sit above the row at negative y.

---

<!-- FILE: docs/12_states_guide.md -->

# 4DCall — UI States Guide

Version 0.1 · 3 Nov 2026 · Owner: Design
Every screen is designed in all the states below before it is handed off. Copy follows 13_ux_writing_rtl_guide.

## 1. Standard states (all screens)
| State | When | Pattern | Example copy |
|---|---|---|---|
| Loading | Data is being fetched | Skeleton of the final layout; no spinners on full pages; keep filters usable | — |
| Empty — first use | Nothing exists yet | Short title, one line on what will appear, one primary action | "No call flows yet. Create one to route calls from your number." [Create call flow] |
| Empty — filtered | Filters return nothing | Say which filters, offer to clear | "No conversations match these filters." [Clear filters] |
| Empty — all done | The user's queue is clear | Positive, no action needed | "You're all caught up." |
| Error — load failed | Request failed | What failed + retry; keep last good data if any | "We couldn't load tickets. Check your connection and try again." [Retry] |
| Error — action failed | Save/send failed | Inline at the control; keep the user's input | "Message not sent: WhatsApp's 24-hour window has closed. Send a template instead." |
| No permission | Role lacks access | Say it plainly and who can help; never a blank page | "You don't have access to call flows. Ask an admin." |
| Lost permission mid-session | Role changed | Close the screen, toast | "Your access changed. This page is no longer available." |
| Partial data | Provider delay or partial import | Banner above the data | "Calls after 14:20 may be missing while we catch up." |
| Offline | Browser offline | Global banner; disable send/call | "You're offline. Calls and messages will resume when you reconnect." |
| Stale / live | Live views | "Updated 5 s ago" + live dot; amber after 30 s without update | — |

## 2. Module-specific states

### Chat center
| Element | States |
|---|---|
| Message | Sending · Sent · Delivered · Read · Failed (reason + Retry) |
| Composer | Free text allowed · Template only (24 h closed) · Channel disconnected (pick another channel) · Read-only (no permission) |
| Call card | Ringing · In progress (live timer) · Ended → Transcribing… · Ready · Transcript unavailable (Retry, recording still plays) · No recording (recording off) |
| Thread | Assigned to me · Assigned to someone else (banner, read or reply per scope) · Unassigned (Assign to me) · Being reassigned while drafting (draft kept, warning) |
| Identity | Linked to phone · Not linked to a phone (banner: Ask for phone / Link to contact) · Merge suggested |
| SLA chip | On time · At risk (≥ 80% of target) · Breached · Paused (outside hours) |

### Softphone
| States | Mic permission missing (blocking, how to fix) · Offline · Available · Incoming (ring) · Connecting · Active · On hold · Transferring · ACW (countdown) · Call failed (provider error) |

### Call flows / automation flows
| States | Draft · Draft with issues (count, list by node) · Ready to publish · Published (version, date) · Published with a newer draft · Number has no published flow (alert) |
| Node | Unconfigured · Configured · Error (red outline + message) |

### Tickets
| States | New · Open · In progress · Waiting on customer (SLA paused) · Escalated · Resolved · Closed · Reopened · Overdue (badge) |

### Channels
| States | Not connected · Connecting · Connected · Degraded (token expiring, quality low) · Failed (reason, Reconnect) · Disconnected (history kept) |
| WhatsApp template | Draft · Submitted · Approved · Rejected (Meta's reason) · Paused |

### Live / wallboard
| States | Live · Delayed (amber) · Disconnected (red, last update time) · No agents online · Queue empty |

### Analytics
| States | Ready · Updating · No data for period ("—", not 0) · Partial data banner · Export: Processing · Completed · Failed |

### Imports and merges
| Import | Mapping · Preview (with duplicates and errors) · Importing (progress) · Done (created / updated / skipped report) · Failed |
| Merge | Suggested · Confirming (field conflicts) · Merged (Undo for 10 s, then Unmerge in history) |

## 3. Rules
1. Never show a blank screen: every state has a title and a next step.
2. Errors say what happened and how to fix it; no codes alone, no apologies.
3. Keep the user's input on any failure.
4. Destructive actions (delete, disconnect, unmerge, publish a flow) ask for confirmation inside the page, naming the object.
5. Live data always shows freshness; historical data shows the period and time zone.

---

<!-- FILE: docs/13_ux_writing_rtl_guide.md -->

# 4DCall — UX Writing, Terminology and Arabic / RTL Guide

Version 0.1 · 3 Nov 2026 · Owner: Design · Related: D-012 (Arabic/RTL), 12_states_guide

## 1. Voice
- **Clear, short, from the user's side.** Name things the way an agent or supervisor says them, not the way the system is built ("Assign to me", not "Set owner_id").
- **Professional Saudi business Arabic** in the Arabic UI: Modern Standard Arabic with plain, common words. No Egyptian or other dialect in the product. Marketing may use light Saudi expressions; the product does not.
- **Active voice; a button says what happens**: "Publish flow" → toast "Flow published".
- **Errors**: what happened + how to fix. No blame, no apology, no raw codes alone.
- **Numbers and times**: always with units and time zone where it matters ("Avg. wait 0:42 · Asia/Riyadh").

## 2. Capitalization and punctuation (English)
- Sentence case everywhere: "Create ticket", "Service level", not "Create Ticket".
- No full stop on buttons, labels, titles; full stop on sentences in body and messages.
- Use "and" not "&" in UI labels (except product-defined names).

## 3. Core terminology (one term per concept)
| Concept | English (UI) | Arabic (UI) | Don't use |
|---|---|---|---|
| The hub screen | Chat center | مركز المحادثات | Inbox, Channels page |
| A thread with one customer | Conversation | محادثة | Chat, Ticket (for threads) |
| A message | Message | رسالة | — |
| Internal note | Internal note | ملاحظة داخلية | Private message, comment |
| Customer record | Contact | جهة اتصال / عميل* | Lead (unless pipeline), Customer profile |
| Phone, email, social handle of a contact | Identity / Linked channels | قنوات العميل المرتبطة | — |
| Merge two contacts | Merge contacts | دمج جهات الاتصال | Combine, join |
| A follow-up work item | Ticket | تذكرة | Case, issue, incident |
| Ticket made from messages | Create ticket from messages | إنشاء تذكرة من الرسائل | Convert to ticket |
| Help request to 4DCall | Contact 4DCall support | التواصل مع دعم 4DCall | Ticket (avoid confusion) |
| Waiting line for calls | Queue | قائمة الانتظار | Ring group (different thing) |
| Agent availability | Status: Available, Busy, Break, Offline, After-call work | الحالة: متاح، مشغول، استراحة، غير متصل، ما بعد المكالمة | Online/offline only |
| Call path | Call flow | مسار المكالمة | IVR (only for the menu step) |
| Menu step | IVR menu | قائمة الرد الآلي | — |
| Publish | Publish | نشر | Activate, deploy |
| Validation issues | Issues | مشكلات | Errors (unless blocking failure) |
| Service level agreement | SLA | مستوى الخدمة (SLA) | — |
| Supervisor live actions | Listen · Whisper · Barge | استماع · همس · مداخلة | Spy, monitor |
| Transcript / summary | Transcript · Summary | النص المكتوب للمكالمة · ملخص | Script |
| Automation path | Automation flow | مسار أتمتة | Workflow, bot (unless AI agent) |
| AI assistant that talks to customers | AI agent | الموظف الذكي | Bot, chatbot |
| Team / department | Team · Department | فريق · قسم | Group |
*Pick one Arabic term for Contact and use it everywhere; proposal: **عميل** in agent screens, **جهات الاتصال** for the list page title.

## 4. Message patterns
| Pattern | English | Arabic |
|---|---|---|
| Success toast | "Ticket INC-1042 created" | "تم إنشاء التذكرة INC-1042" |
| Confirm destructive | "Disconnect WhatsApp? New messages will stop. History stays." [Disconnect] [Cancel] | "فصل واتساب؟ ستتوقف الرسائل الجديدة ويبقى السجل." [فصل] [إلغاء] |
| Blocked by rule | "Send a template: the 24-hour window has closed." | "أرسل قالبًا: انتهت مهلة الـ 24 ساعة." |
| Validation | "2 issues to fix before publishing" | "مشكلتان يجب حلهما قبل النشر" |
| No permission | "You don't have access to this. Ask an admin." | "لا تملك صلاحية الوصول. تواصل مع المسؤول." |
| Empty | "No tickets yet. Create one from a conversation or here." | "لا توجد تذاكر بعد. أنشئ تذكرة من محادثة أو من هنا." |

## 5. Arabic grammar rules in the UI
- **Plurals**: Arabic has singular, dual and plural forms. Never "{n} رسائل" for all n. Use ICU plural rules: 1 → "رسالة واحدة", 2 → "رسالتان", 3–10 → "{n} رسائل", 11+ → "{n} رسالة".
- **Gender**: address users in a neutral way; prefer nouns and infinitives over gendered imperatives where possible ("إنشاء تذكرة" not "أنشئ/أنشئي").
- **No concatenated sentences** built from fragments; translate whole strings with placeholders.
- **No letter-spacing / tracking on Arabic text**; it breaks joined letters. No all-caps equivalents.

## 6. RTL layout rules
- Mirror the layout: sidebar on the right, back arrows point right, progress and steps run right to left.
- Use logical CSS properties (margin-inline-start, padding-inline-end) — never left/right.
- **Do not mirror**: phone numbers, times, numbers, media controls (play), logos, charts' time axis (stays left → right is acceptable in Arabic dashboards; decide once and use it everywhere — proposal: keep LTR time axis), code, URLs, email addresses.
- Phone numbers and IDs inside Arabic text: wrap in LTR isolation (`<bdi>` / unicode isolates) so "+966 11 520 1856" never reorders.
- Mixed Arabic + English in a message (customers code-switch): render with `dir="auto"` per message bubble.
- Icons with direction (arrow, send, reply) are mirrored; icons without direction (search, bell) are not.
- Test every screen in Arabic with long strings: Arabic labels are often 20–30% wider than English.

## 7. Numerals, dates, time
- Digits: Western digits (0–9) in both languages (common in Saudi business software) — decide once; do not mix Arabic-Indic and Western on the same screen.
- Dates: Gregorian by default; Hijri optional per org setting. Format "12 Oct 2026" / "12 أكتوبر 2026"; avoid ambiguous 10/12/2026.
- Time: 24-hour or 12-hour per org setting; always show time zone on reports.
- Currency: "SAR 120" / "120 ر.س".

## 8. Checklist before hand-off
- [ ] All strings in both languages, no hard-coded text in designs
- [ ] Plurals use ICU rules
- [ ] RTL mirror checked; numbers and phone numbers isolated
- [ ] Terms match §3
- [ ] Empty, error, no-permission copy written (12_states_guide)

---

<!-- FILE: docs/20_typography_system.md -->

# 4DCall — Typography system (4dcall shadcn)

Version 2.0 · 4 Nov 2026 · Owner: Design
Figma library file `fkJGd7o0m2XmzD8bAQ2Jjj` ("4dcall shadcn") — the live library the design file subscribes to.

> **v1.0 of this doc described file `xv7XBV6PsXqYnoOXqhowhi`, which was deleted** after a font-size regression. That file and the work recorded in v1.0 no longer exist. This version records the current library only. Nothing below is a plan; all of it is the live state, verified by reading the file.

## 1. Why there was work to do here

The semantic `typography` collection in this library did not own its own type scale. Every size, line height, letter spacing and paragraph spacing in it was an **alias to two remote libraries**:

- `Antillia — Typography Primitives` — where `family/primary` is **Poppins**, not Urbanist
- `Antillia — Spacing` — supplying `heading N/spacing` via `spacing/2`, `spacing/4`, `spacing/5`, `spacing/12`

Those are the same Antillia libraries that were removed from the design file, which is what produced the orphaned typography bindings found during the relink (see `22_library_relink_log`). So the library's type scale could be cut from under it by a change in a file nobody on this project controls.

## 2. The three layers, as they now stand

| Layer | Collection | Count | What it is |
|---|---|---|---|
| Primitives | `typography primitives` · `VariableCollectionId:5009:2` · mode `shadcn` | **92** | The raw vocabulary: families, sizes, line heights, letter spacings, weights, paragraph spacing. Local to this library. |
| Semantic | `typography` · `VariableCollectionId:845:1253573` · mode `shadcn` | 70 | The roles: `heading 1–6`, `paragraph/large · regular · small · mini`, `caption`, `monospaced`, `font definitions/*`. Every one is now an alias to a local primitive. |
| Text styles | 20 styles | 20 | What a designer applies. **Left untouched in this pass — see §5.** |

## 3. Primitives (92)

**Families (3)** — `family/primary` Urbanist · `family/secondary` Poppins · `family/mono` Geist Mono

**Weights (9)** — thin, extralight, light, regular, medium, semibold, bold, extrabold, black
Stored with Figma's exact style names, so `semibold` holds `SemiBold`, not `Semibold`. The old literal `"Semibold"` was an invalid style string that Figma was quietly normalising; the primitive removes the ambiguity.

**Sizes (27)** — 8, 9, 10, 11, 12, **13**, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 44, 48, 56, 60, 64, 72, 96, 128

**Line heights (31)** — 10, 12, 14, 16, 18, 20, 21, 22, 24, 26, 27, 28, 30, 32, **33.6**, 34, 36, **39.2**, 40, 44, **44.8**, 48, 52, 56, 60, 64, 68, 72, 80, 104, 136
The three fractional values are Antillia's 1.4× ratios. They are kept deliberately: `heading 3`, `heading 4` and `heading 5` resolved to them, so dropping them would have moved type. They are legacy, not a pattern to extend.

**Letter spacing (12)** — −3, −2, −1.5, −1, −0.5, −0.25, 0, 0.25, 0.5, 1, 1.5, 2 (px)

**Paragraph spacing (10)** — 0, 4, 8, 12, 16, 20, 24, 30, 32, 48

## 4. What was done

**58 semantic tokens re-pointed from remote to local**, each onto a primitive holding the **identical value**, so nothing rendered differently:

- 48 numeric tokens off `Antillia — Typography Primitives` and `Antillia — Spacing` (sizes, line heights, letter spacings, paragraph spacings for `heading 1–6`, `paragraph/large · regular · small · mini`, `caption`, `monospaced`)
- `font definitions/font-family-body` off Antillia's `family/primary` onto local `family/secondary` — both resolve to **Poppins**. This was the heaviest binding in the file: **1,983 text nodes and 13 text styles**.
- 7 literal strings turned into aliases: `font-family-serif`, `monospaced/font-weight`, `caption/font-weight`, `paragraph/paragraph-weight`, `paragraph/paragraph-medium-weight`, `paragraph/paragraph-bold-weight`, `font-family-monospace`

**Verified: zero remote aliases remain in the `typography` collection.** The Antillia dependency is gone.

**One value deliberately changed** — `font definitions/font-family-monospace` was `"poppins"`, a proportional font behind a monospace token. It now points at `family/mono` (Geist Mono). Blast radius: 1 text style, 0 text nodes. The `monospaced` style is now Geist Mono Regular 16/24.

**Renamed** (non-destructive; bindings follow the variable ID) — `heading 3/heading 3 weight` → `heading 3/weight`; `paragraph/small/line height` and `paragraph/mini/line height` → `…/line-height`. Those two were the only tokens using a space instead of a hyphen, which breaks any script globbing the collection.

**Verified after the pass** — 3,024 text nodes and all 20 text styles re-read. Font sizes in use unchanged (8, 11, 12, 14, 16, 18, 32, 36, 40, 48, 96). Weights unchanged. Families unchanged. Only `monospaced` moved, as intended.

## 5. What was deliberately not touched

**The 20 text styles.** Binding text styles to variables — specifically converting `lineHeight` from AUTO to fixed px and switching `h 6`'s family — is exactly what caused the earlier regression and cost a whole file. The primitives now exist; binding the styles to them is a separate, reversible decision to take on purpose.

## 6. Two switches now ready, each one variable

Both are things previously asked for. Neither was applied, because each moves roughly two thousand text nodes at once and that should be a deliberate act, not a side effect of adding variables.

| Want | Change | Blast radius |
|---|---|---|
| Urbanist as the real primary across the library | `font definitions/font-family-body` → `family/primary` | 1,983 text nodes + 13 text styles flip Poppins → Urbanist |
| Paragraph base at 13 | `paragraph/regular/font-size` → `size/13` (currently `size/16`) | 60 text nodes + 4 text styles |

Today the library's headings are Urbanist (203 nodes) and its body is Poppins (2,021 nodes). That split is intentional only if someone decided it; otherwise the first switch is the fix.

## 7. Open points

| Point | Note |
|---|---|
| Publish the library | None of this reaches the design file until the library is published and the update accepted there. |
| `h 3` size mismatch | The `heading 3/font-size` token says 32; the `h 3` text style is 36. Pre-existing — the style is not bound to the token. Pick one. |
| Font loading cost | Nine weights per family is real page weight in the build. Subset to what semantic roles actually bind — currently regular, medium, semibold. |
| Arabic | Urbanist has no Arabic coverage. An Arabic companion face with its own size and line-height ramp is still needed; Arabic generally wants more line height at the same optical size. See `13_ux_writing_rtl_guide`. |
| Secondary family's job | If body moves to Urbanist, Poppins needs a defined job (marketing surfaces, say) or should be dropped, rather than sitting as an undefined second option. |
| Stray Inter and Geist | 798 text nodes render Inter and 2 render Geist, bound to nothing in this collection. Worth a sweep. |

---

<!-- FILE: docs/21_figma_code_component_mapping.md -->

# 4DCall chadcn — Figma ↔ code component mapping

Version 1.0 · 4 Nov 2026 · Owner: Design
Figma library `xv7XBV6PsXqYnoOXqhowhi` ("4DCall chadcn") — 90 component sets.

## 1. Read this first
**This library is not stock shadcn and never was.** It is a richer kit built in shadcn's style: 90 component sets against shadcn's ~50, with properties shadcn has no concept of (`Roundness` on nearly everything, `Position` for grouped controls, `Mini` and `Extra Large` sizes, Toggle Button at 384 variants).

So there is no shadcn "original" to restore it to. There is only a decision about how closely the two vocabularies should track each other. **The decision taken: align the vocabulary where it is free, keep the extras, and write the mapping down.** Forcing an exact match would have deleted working capability — in this file alone `Mini` is used 73 times, `Round` 116 times — and would have made the library *look* code-identical while `Mini`, `Roundness` and `Position` still had no counterpart. False confidence is worse than a visible difference.

## 2. What changed in this pass
| Change | Sets touched | Variants renamed | Why |
|---|---|---|---|
| `Variant: Primary` → `Default` | Button, Icon Button ×2, Badge | 108 | shadcn calls it `default`. This was the one real mismatch. |
| `Size: Regular` → `Default` | Input, Tab, Tabs, Menu Item | 56 | Half the library started its size scale at `Default`, half at `Regular`. Now all at `Default`. |
| `Skin` → `Variant`, `Outlined` → `Outline` | Button Group, Button Group Icon Button, Toggle Button, Toggle Icon Button | 960 | `Skin` was a second name for the same idea. One word now. |
| Alert property `Property 1` → `Variant`, `style` → `Style` | Alert / Status | 15 | The property was literally unnamed. |
| `worning` → `warning`, `outtline` → `outline` | Alert / Status | — | Typos. `outtline` meant `primary` had no working outline variant at all. |

Renaming a variant value is non-destructive — instances follow the component ID, not the string. Nothing was deleted.

## 3. Figma → code mapping
### Button
| Figma | Code (`buttonVariants`) |
|---|---|
| `Variant: Default` | `variant="default"` |
| `Variant: Secondary` | `variant="secondary"` |
| `Variant: Outline` | `variant="outline"` |
| `Variant: Ghost` | `variant="ghost"` |
| `Variant: Destructive` | `variant="destructive"` |
| `Size: Default` | `size="default"` |
| `Size: Small` | `size="sm"` |
| `Size: Large` | `size="lg"` |
| `Size: Mini` | **no counterpart — add a `xs` entry to the CVA or stop using it** |
| `Size: Extra Large` | **no counterpart — add `xl` or stop using it** (2 instances only) |
| `Roundness: Round` | **no counterpart — a `rounded-full` override or a CVA entry** |
| `State: *` | not a prop. Hover / focus / disabled are CSS states |
| — | `variant="link"` exists in code with **no Figma variant**. Use `Link Button` instead, or add it. |

### Badge
`Default | Secondary | Outline | Ghost | Destructive` → shadcn ships `default | secondary | destructive | outline`. **`Ghost` has no counterpart.**

### Others
`Input`, `Tab`, `Tabs`, `Menu Item` now all start at `Size: Default`. `Button Group`, `Toggle Button` and their icon variants now use `Variant: Outline | Ghost`.

`State` is never a code prop anywhere — it exists in Figma so designers can show hover, focus, error and disabled. Developers get those from CSS pseudo-classes and `aria-*`.

## 4. Duplicates — found, labelled, not deleted
Nothing was deleted because every copy but one is still referenced, and usage in consuming files cannot be seen from the library.

| Set | Instances in this file | Action |
|---|---|---|
| `Alert` `58:5416` — Neutral / Error | 33 | **Keep.** This is the shadcn shape. Described as the default choice. |
| `Alert / Status` `3033:1389` — 5 variants × 3 styles | 7 | **Renamed.** Not a duplicate — a different alert system that happened to share the name. Now distinguishable. |
| `Icon Button` `9:775` | 248 | **Keep.** Canonical. |
| `Icon Button (duplicate — consolidate)` `3025:1338` | 48 | **Renamed.** Structurally identical. Reassign the 48 instances, then delete. |
| `Textarea` `16:1745` | 10 | **Moved.** Was filed on the *Tooltip* page. Now on Textarea. |
| `Textarea (duplicate — unused, safe to delete)` `3023:43229` | 0 | **Renamed.** Zero references. Safe to delete once another file is ruled out. |

## 5. Open decisions
| Item | Note |
|---|---|
| Delete the two flagged duplicates | Needs someone to confirm no consuming file references them. Deleting detaches any instance that does. |
| `Mini` / `Extra Large` / `Roundness` | Either add matching CVA entries in code, or retire them from Figma. Right now a designer can specify something a developer cannot build. `Extra Large` has only 2 instances — the cheapest to retire. |
| `link` variant and `icon` size | Both exist in shadcn's Button CVA with no Figma equivalent. `Link Button` and `Icon Button` cover them as separate sets, which is a reasonable choice — but say so, or developers will look for `variant="link"` on Button. |
| Badge `Ghost` | No shadcn counterpart. Add to the CVA or drop. |
| Value ordering | `Badge.Variant` and `Tab.Size` now list `Default` last in the picker, because Figma orders by first occurrence. Cosmetic; fixable by reordering the variant children if it bothers anyone. |
| Publish | None of this reaches consuming files until the library is published and the update accepted there. |

---

<!-- FILE: docs/23_ui_kit_2026.md -->

# 4DCall — UI kit 2026 (the layer between shadcn and a screen)

Version 1.1 · 4 Nov 2026 · Owner: Design
Figma file `S0LlnIG8piqrSY1bl0bm0j`, page **Design System**, section "UI 2026 — card, charts, states" at x = 2600.

## Why this exists

The 4dcall shadcn library gives us the atoms — Button, Badge, Input, Select, Tab, Table Header, Table Cell, Avatar, Progress. It does **not** give us the things a 4DCall screen is actually made of: the card that holds everything, the charts, the empty state. Those were being hand-drawn on every screen, which is why the screens drifted apart: three slightly different card paddings, four different chart styles, bars that stretched to 70 px wide on one screen and 8 px on another.

Ten components close that gap. Everything on page 03 is assembled from the shadcn atoms plus these.

## 1. The components

| Component | Node | What it is | The rule it enforces |
|---|---|---|---|
| **Card** | `375:630` | The standard surface: header (title + optional subtitle + optional action) over a content slot | One padding (20), one radius (24), one shadow. Text props for Title / Subtitle / Action; booleans to hide the subtitle or the action. **See §2 — it is a reference, not a wrapper** |
| **Chart / Bars** | `375:638` | Vertical columns with a baseline and labels | Columns are a **fixed 36 px and centred**, so they never stretch to slabs on a wide card and never collapse on a narrow one. Labels sit on the same grid |
| **Chart / Line v2** | `375:656` | Two series, grid, points, legend | Every child is set to SCALE, so the chart actually resizes with its card. Points are white-filled with a coloured ring so they read on top of the line |
| **Chart / Donut v2** | `375:703` | Real arcs (`arcData`, inner radius 0.64) with a centred total and a value legend | A donut is arcs, not stacked circles. The total lives in the hole, the numbers live in the legend |
| **Chart / Heatmap v2** | `375:729` | Row-labelled density grid with an hour header and a scale key | Opacity is gamma-corrected (`0.06 + v^1.45 × 0.94`) so mid values stay apart. **The scale key ships with it** — a heatmap without one is decoration |
| **Chart / Timeline** | `375:793` | A shift or session as one segmented bar, with legend | Segment widths are `layoutGrow`, so they always sum to the full track whatever the width |
| **Chart / Sparkline** | `375:818` | Eight bars, 72 × 24, for a table cell | No axis, no labels. It shows shape only |
| **Empty state** | `375:827` | Icon chip, title, body | Say what will appear and why it is empty. Never "No data" |
| **Toggle row** | `375:832` | Label + consequence line + switch | A switch always carries a line saying what turning it on does |
| **Chip** | `375:841` | Removable selection with an ✕ | A chip is a *selection* — a queue, a skill, a tag. A **status** is a Badge. Don't mix them |

## 2. The Card is a reference, not a wrapper — and why

**Figma cannot put arbitrary content inside a component instance.** Children of an instance cannot be added or removed; only swapped through an `INSTANCE_SWAP` property, which needs every possible content block to be its own component. So a "card with a content slot" works as a component in theory and fails the moment you try to use it.

What this means in practice:

- **Use `Card` to read the values** — padding 20, radius 24, fill `#FFFFFF` @ 70 %, 1 px `#E5E5E5`, shadow `0 1 3 rgba(0,0,0,.04)`, header gap 16, title Urbanist SemiBold 16, subtitle Poppins Regular 11 `#64748B`, action Poppins Medium 12 `#1447E6`.
- **Build the card itself as a frame with those values.** Every card on page 03 does exactly that, so they are identical even though they are not instances.
- The alternative — instance then `detachInstance()` — also works and keeps the fidelity, but leaves detached "Card" layers that look like instances and are not. Don't.

This limit applies to any container: the app shell, a modal, a drawer, a pane. Everything *inside* them is still a component.

## 3. What is still hand-drawn, and why

Cards and other containers (see §2), hairline dividers (1 px frames) and status dots (8 px ellipses). The last two are one node each; a component would cost more than it saves.

The eight older `Chart / *` components (`270:951` … `270:1870`) are **legacy**: fixed 320 × 148, hard-coded rectangles, no auto-layout, no properties, and the old palette (`#2963E0`, `#6E7A8F`, `#E3E8F0`). They belong to the Page 1 design era. Don't instance them; they should be renamed `(legacy)` or deleted once nothing references them.

## 4. Table craft rules

Tables were the worst offender, so they get explicit rules:

1. **Column widths follow content, not equal shares.** Weight each column by the longest string it holds; a column carrying an avatar gets roughly 14 characters of extra weight, because the avatar eats about 40 px of the cell.
2. **Set `layoutSizingHorizontal = 'FILL'` before `layoutGrow`.** Setting FILL resets grow to 1. Getting this backwards silently produced nine equal columns on every table in the file — which is exactly what it looked like.
3. **One line per cell, ending truncation.** A table where some rows are one line and others three has no rhythm. Long prose columns (a CSAT comment) may take two.
4. **Never truncate a person's name.** Give the name column the width it needs instead.
5. **Numbers right-aligned, text left-aligned.** Status columns hold a Badge, not coloured text.

## 5. Card craft rules

1. **Level card heights only where cards sit side by side**, and let a full-width card hug its content. Levelling a card that later becomes full-width is what makes content overflow its own border.
2. Row rhythm: 16 px between cards, 28 px below the page title block, 20 / 24 page padding.
3. A card's subtitle answers "what question does this card settle?" — not a restatement of the title.

## 6. Checking the result

Every screen on page 03 was rendered and looked at, not just built. The defects this caught, in order of how often they appeared:

| Defect | Cause |
|---|---|
| Nine equal columns on every table | `FILL` after `grow` |
| Bars 70 px wide / charts not resizing | No fixed width on bars; absolute children without SCALE constraints |
| Cards overflowing their own border | Height levelled while side by side, then moved to full width |
| Text collapsed to one character per line | `FILL` applied to a text whose parent still hugged |
| Badges in the wrong colour | Status matched by background tint — the light tints are within 0.05 of each other. Match on meaning instead |
| Avatars invisible | shadcn's default avatar is `#F8FAFC` on a white card. Tint to `#DBEAFE` / `#1447E6` |
| "Prepend" showing inside every search field | The Input component ships with `Show prepend text` on |
| Empty icon chips | An icon imported by key that doesn't resolve fails silently. Check the chip has a child before shipping |

## 7. Open points

| Point | Note |
|---|---|
| Softphone control icons | The eight dock states use letter glyphs for Mute / Hold / Transfer. The icon set has no match — either extend `icon/*` or accept the glyphs |
| Legacy charts | Eight components on a dead palette. Rename or delete |
| Arabic / RTL | None of these components have been checked mirrored. Timeline, sparkline and heatmap all assume left-to-right reading |
| Channel icons | Voice, WhatsApp, Instagram and Messenger come from the library; Email, SMS and Telegram borrow `icon/send`, `icon/phone` and `icon/message`. A proper channel icon set would be better |

---

<!-- FILE: docs/28_system_map.md -->

# 4DCall — System Map (documented)

Version 0.1 · 10 Nov 2026 · Source: 11_screen_inventory.md (v0.8), modules/MOD-08 and the FigJam board (Sitemap v0.5).
Purpose: one page to see the whole system: sections → screens → KPIs, charts, tables, filters.
Legend: **KPI** = metric tile · **Chart** = bars/lines/heatmap/timeline/sparkline · **Table** = list or grid · **Filter** = controls above the content · "TBD" = not yet specified.

## Mind map (top level)

```mermaid
flowchart LR
  ROOT["4DCall System"]
  ROOT --> S1["1 Auth & onboarding"]
  ROOT --> S2["2 Home"]
  ROOT --> S3["3 Personal"]
  ROOT --> S4["4 Chat center"]
  ROOT --> S5["5 Softphone"]
  ROOT --> S6["6 Tickets"]
  ROOT --> S7["7 Contacts"]
  ROOT --> S8["8 Live & Monitor"]
  ROOT --> S9["9 Quality"]
  ROOT --> S10["10 Analytics"]
  ROOT --> S11["11 Channels"]
  ROOT --> S12["12 AI automation"]
  ROOT --> S13["13 Campaigns"]
  ROOT --> S14["14 Workspace settings"]
  ROOT --> S15["15 Organization"]
  ROOT --> S16["16 Account"]
  ROOT --> S17["17 Agents"]
```

## Section detail

### 1 Auth & onboarding
- Screens: Sign in (1.1) · two-step code (1.1b) · wrong password (1.1c) · forgot password (1.2) · accept invite (1.3) · setup wizard (1.5)
- KPI: none
- Charts: none
- Tables: none
- Filters: none
- Other: centred auth card, 6-digit code input, resend timer, error banner, inline field error

### 2 Home
- **2.1 Admin home**: KPI: plan & usage, team & seats · Charts: channel health · Tables: setup checklist, audit activity
- **2.2 Supervisor home**: KPI: live KPIs · Charts: hourly line · Tables: queues now, agent list, SLA-risk table
- **2.3 Agent home**: Tables: my queue · Other: docked softphone
- Filters: none documented

### 3 Personal
- **3.1 Notifications**: list (no KPI/chart)
- **3.2 Profile & status**: form
- **3.3 My stats**: KPI: own KPIs · Chart: progress bars (ranking) · Table: recent feedback · Other: availability
- **3.4 Help & support**: vendor support page (rebuild in App Shell)

### 4 Chat center
- **4.1–4.3 List + conversation + contact panel**: three-pane view · Table: conversation list · Other: conversation message bubbles
- **4.2a Select → create ticket**: selection bar, modal with AI-suggested subject
- **4.2b Call transcript drawer**: audio player, AI summary, searchable transcript
- **4.2c 24 h window closed + unlinked identity**: identity banner, template-only composer, identity-coverage note
- **4.4 Tasks**: P2, not designed
- Filters: TBD

### 5 Softphone
- **5.1 Dock — 8 states**: Minimized · Incoming · Active · Dialpad · Transfer · After-call work · Missed & voicemail · Error
- **5.2 Voicemail**: partial (inside dock)
- **5.3 Callbacks**: P2

### 6 Tickets
- **6.1 Ticket list**: Table (needs fix: currently shows call-flow columns)
- **6.1b Ticket board**: Board view (needs real sample data)
- **6.2 Ticket detail**: Table/detail; to add source excerpt and SLA due times
- **6.3 New ticket**: modal, incl. "from conversation" variant
- Filters: TBD

### 7 Contacts
- **7.1 Contact list**: Table · Filter: TBD
- **7.2 Contact profile**: profile panel with conversations and tickets
- **7.3 Import / export**: file import & export
- **7.4 Duplicates & merge**: Table of duplicate pairs · Action: merge

### 8 Live & Monitor
- **8.1 Wallboard**: KPI: 5 live KPIs · Table: queue table with service level, agent roster · Other: alert banner
- **8.2 Live calls**: Table: active calls with sentiment · Panel: selected call, Listen / Whisper / Barge · Transcript: live
- **8.3 Agent presence**: Table: agents with state, time in state, queues, calls, open chats · KPI: idle over 15 min · Action: force state
- **8.4 Agent detail**: KPI: agent KPIs · Charts: daily volume, CSAT trend, availability timeline, sentiment, top topics
- **8.5 My stats** (= 3.3)

### 9 Quality
- **9.1 Recordings & transcripts**: Table · Player
- **9.2 CSAT responses** (P2): Table · Chart: partial
- **9.3 QA scorecards** (Later): Table
- **9.4 Keyword alerts** (Idea)

### 10 Analytics
Global filters: date range (today, 7d, 30d, custom) · compare to previous period · channel · branch · team · agent · timezone (default Asia/Riyadh) · refresh · export.

| Tab | KPI | Charts | Tables / other |
|---|---|---|---|
| 10.1 Overview | total interactions, calls, messages, conversations, first response, rating (with deltas) | daily volume by channel, activity heatmap (day × hour) | — |
| 10.2 Calls | answer rate, speed of answer, avg wait, avg duration | volume trend, outcome trends | outcome breakdown; by number / queue / flow; queue performance |
| 10.3 Conversations | message volume, first reply time, waiting now | incoming vs outgoing, by channel | open backlog, identity coverage |
| 10.3b Channels | per-channel volume, backlog | WhatsApp & digital | channel comparison |
| 10.4 Tickets | created, backlog, first response, resolution time, reopen rate | by category / priority / team | — |
| 10.5 Service level | avg delay, breach rate, breaches | on-time vs late per day, peak-hours heatmap | per-agent table; late replies drill-down |
| 10.6 Team | active members | per-agent heatmap | team performance, per-member volume |
| 10.6b Agents | handled, rating | response-time trend | ranked agent table (export) |
| 10.7 CSAT (P2) | avg rating, satisfied %, submitted, response rate | distribution, trend | feedback list (employee, channel, sentiment) |
| 10.8 AI insights (TBD) | — | topics treemap (volume × sentiment), sentiment by weekday, sentiment × speed scatter | topic clusters, AI-suggested tags, highest-risk topics, coaching leaderboard |
| 10.9 Reports | — | — | create export (scope, period, CSV/PDF), export history, scheduled reports, CDR export |
| 10.10 Weekly report (TBD) | — | mini trends | written AI insights with links |
| 10.11 Customer stage | — | Sankey (only if D-023) | — |
| Customers (P2) | total, new, returning, active, inactive | activity trend | primary channel |

### 11 Channels
- **11.1 Channel hub**: Table: channel health
- **11.2 Voice & phone numbers**: Table: numbers
- **11.3 WhatsApp**: channel setup
- **11.4–11.7** (P2/Idea): Instagram & Messenger, Email, Live chat, SMS/Telegram
- **11.8 Call flows & IVR**: flow builder (node graph)
- **11.9 Queues**: Table with priority
- **11.10 Hours & holidays**: calendar/schedule
- **11.11 Extensions**: Table
- **11.12 Audio library** (P2), **11.13 Blocked numbers** (P2): Table

### 12 AI automation (lo-fi only)
- 12.1–12.5: flows list, flow builder, run log, and related screens
- Analytics link: 10.9 AI automation (TBD)
- Filters: TBD

### 13 Campaigns (lo-fi only)
- 13.1 list, 13.1b detail, 13.2 builder — no KPI/chart spec yet

### 14 Workspace settings (lo-fi only)
- 9 pages: SLA, transcription, tags, quick replies, dispositions, retention, and others — forms and tables, no KPI/chart

### 15 Organization
- **15.1 Organization profile**: form
- **15.2 Users**: Table · Filter: TBD · owns identity and role for all users
- **15.3 Teams**: Table
- **15.4 Roles & permissions**: permissions matrix
- **15.5 Audit log**: Table (activity log)

### 16 Account (lo-fi only)
- 16.1–16.5: plan, seats, billing, security, data & privacy — no KPI/chart spec yet

### 17 Agents
- **17.1 Agents — list**: Table · KPI: unassigned to queue · Bulk bar: assign queue, add skill, change team, change role, suspend
- **17.2 Add agent**: 4-step wizard (Routing step) · summary rail
- **17.3 Agent settings**: queues with priority, skills with proficiency, capacity, fallback chain
- **17.4 Agent analytics**: Leaders · Table with sparklines · Chart: utilisation heatmap
- **17.5 Schedules & shifts** (P2): calendar
- **17.6 Skills & routing rules**: ordered WHEN/THEN rules · dry-run "test a route"

## Shared components (cross-section)
KPI tile · Chart (not yet a component) · Card (not yet a component) · Table header/cell · Badge (status) · Tab/filter chip · Select & combobox · Input · Avatar · Progress · Sidebar (Admin/Supervisor/Agent) · App header · Softphone dock · Team member row · Conversation message.

## Open items
- Filters for sections 2, 4, 6, 7, 11, 15 not specified yet.
- KPI and chart specs for 12, 13, 14, 16 are not written (lo-fi only).
- 10.8 / 10.9 / 10.10 are TBD; metric definitions still open (D-013).
- Charts and cards are still hand-drawn in Figma (no component yet).

---

<!-- FILE: docs/29_roles_permissions_all_pages.md -->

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

---

<!-- FILE: docs/36_app_structure_mindmap_v2.md -->

# 4DCall — App structure mind map v2 (FigJam)

2 Dec 2026 · Owner: Design · Living document
FigJam `jO5zL1ijvhWs4T1dtrRyBG`, page "IA — 4DCall", section "4DCall — App structure mind map · v2 · 2 Dec 2026" (`209:9306`), at x 5800, to the right of the Product map. v1 IA tree (`166:10013`) left untouched.

## Shape
Two-sided mind map from a central root. Right: Sign in and access, Home, Work, Monitor. Left: Manage · supervisor, Build, Admin, Me, Always on.
224 nodes, 223 connectors (tree: nodes − connectors = 1). Root links straight and blue; all others curved and grey.
Levels: root #0F1729 · sidebar group #1556FF · area #E8EEFF · page white · on the page #F5F6F8 · P2 / Later / TBD greyed out.

## Changes from v1
- Sign in: Choose workspace removed (one email = one org). Two-step verification = Later. Phone number sign in = P2.
- Organization: new SLA policies tab (KPIs, policy list and order, policy editor, 6 timer states). SLA rules removed from Workspace settings.
- AI automation: Automations (category tabs, vertical-step builder, trigger picker 6 groups, channels and time limits, test run, templates by audience), Macros (builder, run from chat center), Chatbots · P2, AI agent and knowledge base · P2, Run log, link to Call flows.
- Manage · supervisor: Team macros added.
- Chat center thread and ticket detail: SLA timer; chat thread: Run a macro.
- Workspace settings: list matches hi-fi set (overview, ticket settings, tags, quick replies, dispositions, contact fields, hours, notifications, recording); Skills and routing rules = P2.
- Billing moved under Account.
- Analytics trimmed to tabs (KPI detail stays in v1 and `28_system_map.md`); Service level gets drill-down with policy.

## Change log
- v2 · 2 Dec 2026 — first build.

---

<!-- FILE: docs/modules/README.md -->

# 4DCall — Module Documentation Index

Version 0.2 · 19 Nov 2026 (0.1 · 3 Nov 2026)
One document per module. Each follows the same template: purpose, users and access, scope by phase, key flows, screens (Sitemap IDs + Figma status), business rules, data, states, edge cases, metrics, dependencies, open questions — **plus an Impacts section (D-032)**.

| Doc | Module | Catalog | Sitemap |
|---|---|---|---|
| MOD-01 | Chat center | §4 | 4 |
| MOD-02 | Channels & customer identity (omnichannel) | §5, §7 | 11 |
| MOD-03 | Voice & telephony | §1–3 | 5, 11.2, 11.8–11.13 |
| MOD-04 | Tickets | §6 | 6 |
| MOD-05 | Contacts & CRM | §8 | 7 |
| MOD-06 | AI automation | §9 | 12 |
| MOD-07 | Supervisor & quality | §3A | 8, 9 |
| MOD-08 | Analytics & reports (shell + metric registry) | §10 | 10 |
| MOD-09 | Organization & access | §11 | 15 |
| MOD-10 | Settings (shell + cross-cutting settings) | §12 | 14 |
| MOD-11 | Account & platform | §13 | 16 |
| MOD-12 | Onboarding, home & personal | §14 | 1, 2, 3 |
| MOD-13 | SLA manager | — | Organization / Settings |

## D-032 — each module owns its settings and metrics (19 Nov 2026)
- Every module spec has an **Impacts** section: Settings (what is configured, who, which Settings tab) · Metrics (events and KPIs, which Analytics tab, registered in 09_metric_definitions) · Permissions (rows in 08) · Audit events · Notifications / alerts / automation triggers.
- **MOD-10** = the Settings shell (navigation, search, layout, one tab per module) + only cross-cutting settings: org-wide hours and holidays, language and time zone, notification preferences, data retention, shared tags.
- **MOD-08** = the Analytics shell (filters, tabs, export, scheduled reports) + metric registry + cross-module reports (Overview, Weekly report).
- A feature is not Ready for dev until Settings, Permissions, Metrics, Audit and Notifications are defined, plus states and Arabic RTL copy. Tracked in Notion: Features database (checkboxes, Impacts formula, "Missing impacts" view).

Related: 05_full_feature_catalog.md (v0.2), 00_decision_log.md, FigJam board (IA, Sitemap, System flow, Journeys), Figma design file.

Phases (P1/P2/Later/TBD/Idea) in these docs are proposals until the MVP cut (D-005) is agreed.

---

<!-- FILE: docs/modules/MOD-01_chat_center.md -->

# MOD-01 · Chat Center

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §4 · Sitemap: section 4 · Decisions: D-024, D-026, D-027, D-028

## 1. Purpose
The chat center is the core of 4DCall. It is one place that holds every contact and every conversation, whatever channel it came from. A voice call is part of the same conversation as a WhatsApp message: the call appears as a card with its recording, a full transcript the agent can read, and an AI summary. Agents work almost all day here.

## 2. Users and access
| Role | Access |
|---|---|
| Agent | Own conversations + unassigned + own team (scope set by role) |
| Supervisor | All conversations of their teams; can reassign, read transcripts |
| Admin | Not a daily user; access by permission (D-010) |
Permission module: **Conversations** (view, reply, assign, close, attachments, saved replies, private notes, reopen, transfer, view all, export, merge, tags, priority, history) [Fig].

## 3. Scope by phase
| Feature | Phase | Notes |
|---|---|---|
| One thread per contact, every channel in one timeline | P1 | D-024, D-026 |
| Call card: recording + transcript + AI summary | P1 | D-026. Live transcript during call: open question |
| Voicemail as a card with transcript | P1 | |
| Reply on any connected channel from one composer | P1 | Channel picker on the composer |
| List views: Mine, Unassigned, My team, All, Resolved | P1 | |
| Filters: channel, tag, status, assignee, team, waiting for reply, unread, date | P1 | |
| Assign / reassign / transfer to person or team | P1 | |
| Auto-assign (round robin, team) | P1 | Config in MOD-03/MOD-06 |
| Internal notes and @mentions | P1 | Visibly different from customer replies |
| Quick replies, attachments | P1 | |
| Tags, priority | P1 | |
| Close and reopen | P1 | |
| **Create ticket from selected messages** | P1* | D-027. *Phase follows the ticket system (MOD-04) |
| Contact panel (profile, fields, past conversations, tickets, notes) | P1 | Shares data with MOD-05 |
| Cross-channel SLA timer on the thread | P1 | Rules in MOD-10 |
| Merge conversations | P1 | Usually a side effect of merging contacts (MOD-02) |
| AI agent activity + handoff with context | TBD | MOD-06 |
| Conversation summary over full history | TBD | D-018 |
| AI call suggestions (extract data from call) | TBD | |
| Tasks from a message | P2 | |
| Smart reconnect to last agent | P2 | |
| Team chat (agent to agent) | Later | |

## 4. Key flows

**4.1 New inbound message from a known contact**
1. Message arrives on a channel (MOD-02).
2. Identity match finds the contact → message is added to the contact's open thread. If the thread is closed, it reopens (or a new thread starts — rule open, §12).
3. SLA timer starts if no timer is running.
4. Routing assigns it (or it stays Unassigned).
5. Assignee gets a notification.

**4.2 Call handled by an agent**
1. Agent answers in the softphone dock (MOD-03). The thread for that caller opens next to the softphone.
2. Agent can read history while talking.
3. Call ends → after-call work (tag, disposition, note).
4. A call card is added to the thread: duration, direction, outcome, recording, transcript, AI summary. Transcript and summary appear when processing finishes; the card shows a "processing" state until then.

**4.3 Reply on another channel**
1. Agent opens a thread with history on WhatsApp and Instagram.
2. Composer defaults to the channel of the last customer message.
3. Agent can switch channel. WhatsApp outside the 24-hour window forces a template (MOD-02).

**4.4 Create ticket from messages (shortcut)** — D-027
1. Agent selects one or more messages, or highlights part of a call transcript.
2. Clicks "Create ticket".
3. Ticket form opens pre-filled: contact, channel, subject (AI suggestion or first line), description = the selected excerpt with timestamps.
4. Agent picks assignee (agent or department/team), priority, category.
5. Ticket is created and linked: the thread shows a "Ticket INC-… created" event; the ticket shows the source excerpt and a link back.

**4.5 Resolve**
1. Agent marks the conversation resolved. SLA timer stops.
2. Optional CSAT survey is sent (P2).

## 5. Screens
| ID | Screen | Figma |
|---|---|---|
| 4.1 | Conversation list | Partly (Channels page, conversation list column) |
| 4.2 | Conversation (thread, composer, call card) | Designed (frame 52:24855): thread, call recording 01:29, "call summary", reply box |
| 4.3 | Contact panel | Designed (61:12436): contact detail, tags, notes, recent activity |
| 4.4 | Tasks | Not designed |
| — | Create-ticket-from-selection interaction | Not designed |

## 6. Business rules
- One contact = one thread. Channels never create separate threads for the same contact (D-024).
- Every message and call keeps its channel badge in the timeline.
- Internal notes are never sent to the customer; they look different (color, label) and need a separate send action.
- Only one agent owns a thread at a time; others can be @mentioned.
- A ticket created from a thread does not close the thread.
- Selected excerpt is copied into the ticket at creation time (snapshot). Later edits in the thread do not change the ticket.
- Transcripts follow MOD-10 visibility rules (who can read transcripts).

## 7. Data
- **Conversation**: id, contact_id, status (open, pending, resolved), assignee_id, team_id, priority, tags, sla_timer_id, opened_at, resolved_at, last_customer_message_at.
- **Message**: id, conversation_id, channel, direction, author (contact / user / AI agent / system), type (text, media, template, note, event), body, attachments, sent/delivered/read/failed status, timestamps.
- **Call** (in thread): id, conversation_id, direction, from, to, number_id, queue_id, agent_id, outcome, duration, recording_url, transcript_id, summary, disposition.
- **Transcript**: id, call_id, language, segments [speaker, start, end, text], status.
- **Ticket link**: ticket_id, conversation_id, message_ids[] or transcript range.

## 8. States
Conversation: Open → Pending (waiting on customer) → Resolved → (customer writes) → Open.
Call card: Ringing → In progress → Ended → Processing → Ready (transcript + summary) / Failed (transcript failed, recording still available).

## 9. Edge cases and errors
- Message from an unknown sender on a social channel → new contact "not linked to a phone" (MOD-02).
- Two agents reply at the same time → show "X is typing / replied" and prevent duplicate sends.
- Thread reassigned while an agent is drafting → keep the draft, show a warning.
- WhatsApp send fails (outside 24h, template rejected, number blocked) → show failed state with reason and retry.
- Transcript fails → card still shows recording; "Transcript unavailable" with retry.
- Very long threads → load older history on scroll; jump to date.
- Contact merge while thread is open → threads combine; open agent sees a banner.

## 10. Metrics produced
First reply time, response time, resolution time, open backlog, waiting for reply now, conversations by channel, reopen rate, tickets created from conversations, SLA on-time vs breached (MOD-08).

## 11. Dependencies
MOD-02 (channels, identity, merge), MOD-03 (softphone, calls, recording), MOD-04 (tickets), MOD-05 (contact panel), MOD-06 (AI agent, automation), MOD-10 (SLA, tags, quick replies, transcription), providers D-006/D-007, transcription provider (Arabic dialects, D-012).

## 12. Open questions
1. Transcript live during the call, or only after it ends?
2. When a closed thread gets a new message: reopen the same thread, or start a new one inside the same contact timeline?
3. Can an agent see the full history of a contact owned by another team (privacy scope, D-010)?
4. Does every call get a summary automatically, or on demand (cost, D-014)?

---

<!-- FILE: docs/modules/MOD-02_channels_identity.md -->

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

---

<!-- FILE: docs/modules/MOD-03_voice_telephony.md -->

# MOD-03 · Voice & Telephony

Version 0.2 · 2 Dec 2026 · Draft · Owner: PM / Eng Lead
Catalog: §1, §2, §3 · Sitemap: section 5 (Softphone) + 11.2, 11.8–11.13 · Decisions: D-002, D-007, D-008, D-009, D-021, D-026
Call Flow Node specs (2 Dec 2026): doc 39 Registry · doc 40 matrix + Phase 2 · doc 41 Routing · doc 42 Call handling. Where this module and those docs differ, the dated decisions in docs 39–42 win.

## 1. Purpose
Everything that makes a phone call work: numbers, the call flow (IVR) that decides where a call goes, real waiting queues, routing to agents, the softphone agents use, recording and transcription. This is where 4DCall beats Hatif: a true queue, agent states, and a call flow you can validate and test before it goes live (C1, C3).

## 2. Users and access
| Role | Access |
|---|---|
| Admin | Numbers, call flows, queues, hours, extensions, audio, blocked numbers, call settings |
| Supervisor | Queue view, change agent queues (if permitted); live calls in MOD-07 |
| Agent | Softphone: answer, call out, transfer, hold, ACW, voicemail, call history |
Permission module: **Voice & Calls** [Fig] (view call records, outbound, call settings, listen to recordings, answer, transfer, hold/resume, voicemail, routing, queues, all call activity, export, access recordings, recording policy, phone numbers, call analytics).

## 3. Scope by phase
| Feature | Phase | Notes |
|---|---|---|
| Unified number(s), multiple numbers per org | P1 | Types depend on provider (D-007) |
| Number detail: flow, default destination, status | P1 | |
| Port / link existing number | P2 | |
| Softphone dock on every screen | P1 | D-026 |
| Inbound, outbound, click-to-call | P1 | |
| Transfer cold/warm, hold/resume | P1 | |
| After-call work (ACW) | P1 | |
| Agent states: Available, Busy, Away, Break, Offline | P1 | D-009 |
| Recording with retention | P1 | Retention in MOD-10; recording is an org/number policy, Flow Node acts within it (DEC-CH-002) |
| Transcription + AI summary per call | P1 | D-026; Arabic dialects (D-012) |
| Voicemail (recorded, transcribed into the thread) | P1 | Card in Chat Center only (DEC-CH-003) |
| Visual call-flow builder, draft/publish | P1 | Designed |
| Flow validation before publish | P1 | Our edge (C3) |
| Test flow / test call | P2 | Our edge; designed as "Test flow" button |
| Version history | P1 | |
| Real queue: hold audio, position + wait announcement, timeout, overflow | P1 | D-021, designed; Flow Node references the Queue object (DEC-RT-001) |
| Ring all, round robin | P1 | Only strategies in routing phase (DEC-RT-003) |
| Skills routing, agent concurrency limits | TBD | D-008; designed in Agent group task |
| Priority / VIP routing, branch/region routing | TBD | Designed in Team routing task |
| Business hours + holidays | P1 | |
| Extensions, internal calls | P1 | |
| Audio library, Arabic TTS | P1 | |
| Blocked numbers | P1 | |
| Abandoned-call callback | P2 | Queue callback not in routing phase (DEC-RT-004) |
| External transfer / forward | P1 | Designed task; allowed countries + plan-gated (DEC-CH-004) |
| AI voice agent task | TBD | MOD-06 |
| Live notes during call | P2 | |
| Number masking | P2 | |
| Conference, pause recording, outbound IVR, dialer, SIP trunk | Idea | |

## 4. Call-flow task library (designed in Figma)
Mapping to Registry Node IDs: doc 39.

| Task | Configuration |
|---|---|
| Start / Incoming call | Number(s) attached |
| Business hours | Schedule, time zone (Asia/Riyadh), when open → next, when closed → next |
| IVR menu | Welcome prompt (required), language AR+EN, input DTMF, timeout, max retries, no-input behavior (repeat), after max retries → route, key mappings, repeat-menu key, add option |
| Queue | Name, members/teams, distribution (round robin / ring all), hold audio, wait announcement (position + estimated wait), announcement interval, timeout, fallback — now held on the Queue object (DEC-RT-001) |
| Connect team / Agent group | Group name, eligibility, availability status, required skills (language, channel), concurrency limits (voice 1, WhatsApp 5), assignment behavior |
| Team routing | Rule name, branch/region, distribution strategy, eligible teams (L1 → L2), priority rules (VIP → priority queue), fallback |
| Transfers / External transfer | Target number or extension |
| Voicemail | Greeting, max length; result = card in chat center |
| Send message template | WhatsApp template after/instead of the call (e.g. missed-call follow-up) |
| AI voice agent | Which AI agent, handoff target |
| Conditions / Branch conditions | Caller known, VIP tag, language, time, custom field |
| Customer information | Look up or collect data (e.g. ask for account number) — collect = `call.collect_input` (DEC-RT-002) |
| Fallback | Play announcement, then next |
| End call | — |

## 5. Key flows
**5.1 Build and publish a call flow (Admin)**: IVR & Call Flow list → New flow → drag tasks from the library → configure each node in the properties panel → Validation panel shows issues ("A destination is required before publishing", "Fallback destination missing") → Save draft → Test flow (P2) → Publish → assign to a number. Only one published flow runs per number.

**5.2 Inbound call**: number → published flow → hours check → IVR → queue (announcements) → agent rings in softphone (thread opens beside it) → talk → end → ACW (disposition, note) → call card in thread (MOD-01). Timeout → overflow (voicemail, callback, other team).

**5.3 Outbound call**: click-to-call from thread/contact/ticket or dialer → choose caller ID number → call logged in the contact's thread with recording and transcript.

## 6. Screens
| ID | Screen | Figma |
|---|---|---|
| 5.1 | Softphone dock (dialer, incoming, active, ACW) | Not designed |
| 5.2 | Voicemail | Task designed; shown as a Chat Center card only, no inbox screen (DEC-CH-003) |
| 5.3 | Callbacks | Not designed |
| 11.2 | Phone numbers | Nav only |
| 11.8 | Call flows list | Designed (56:2498): KPIs Published / Drafts / Numbers assigned / Validation issues, table with version, status, owner |
| 11.8 | Flow editor + node panels | Designed (61:7775…61:10612, 146:5155…146:9289) |
| 11.9 | Queues | Queue node designed; queue list under Organization › Queues (doc 30) |
| 11.10–11.13 | Hours & holidays, Extensions, Audio, Blocked numbers | Not designed |

## 7. Business rules
- A flow cannot be published while any node has a validation error.
- A live path that does not end in a destination (queue, agent, voicemail, transfer, end) auto-hangs-up with end reason "auto"; the builder shows a Warning on that node (DEC-NS-003, DEC-CH-001; replaces "every path must end in a destination").
- Loops are allowed only through IVR "repeat" with a retry limit.
- An unassigned flow shows as "Unassigned" and raises an Admin alert if a number has no flow.
- Queue announcements must not play while the caller is being connected.
- Agent in Busy/Break/Offline/ACW does not receive queue calls; ACW has a max time.
- Recording consent prompt is configurable (legal review, D-011/D-016). A Flow cannot enable recording the org policy forbids (DEC-CH-002).

## 8. Data
Number, CallFlow (version, status, nodes, edges, published_at), Queue, AgentGroup, RoutingRule, Schedule/Holiday, Extension, AudioFile, Call, Recording, Transcript, Voicemail, Callback, AgentStateEvent.

## 9. Edge cases
- Provider outage → fallback number/announcement; Admin alert.
- Caller hangs up in queue → abandoned, optional callback (P2).
- Agent's browser loses microphone permission → softphone shows blocking error before going Available.
- Agent closes the tab during a call → call continues on provider side up to a timeout; warn before closing.
- Publishing a flow while calls are in progress → in-progress calls finish on the old version.

## 10. Metrics produced
Call outcomes (answered inbound, completed outbound, missed, customer didn't answer, left in IVR, abandoned), wait time, speed of answer, handle time, ACW time, abandon rate, service level per queue, IVR option usage, flow drop-off, agent state durations.

## 11. Dependencies
Telephony provider (D-007): queue, recording, listen/whisper/barge, number types. Transcription provider (Arabic). MOD-01, MOD-06, MOD-07, MOD-10.

## 12. Open questions
1. Live transcription during the call?
2. Which routing strategies ship first (D-008)? — Partly resolved: Ring all + Round robin first (DEC-RT-003); skills-based still open.
3. Max ACW time and whether it is per team.
4. Recording consent announcement rules for KSA (D-016).

---

<!-- FILE: docs/modules/MOD-04_tickets.md -->

# MOD-04 · Tickets

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §6 · Sitemap: section 6 · Decisions: D-027

## 1. Purpose
A regular ticket system for work that needs follow-up beyond a single reply: tracked, assigned to an agent or department, measured against an SLA, and closed. What makes it 4DCall-specific is a **shortcut**: any message (or part of a call transcript) in the chat center can become a new ticket in one step, already filled in and linked to the conversation it came from. The shortcut is only a faster way to create a ticket; the ticket itself is a normal ticket.

## 2. Users and access
| Role | Access |
|---|---|
| Agent | Create, view own/team tickets, reply, notes, change status, reassign (if permitted) |
| Supervisor | All team tickets, assign, escalate, merge, export |
| Admin | Ticket settings (categories, priorities, statuses, fields, SLA, routing) |
Permission module: **Tickets** [Fig] (view, create, edit, delete, internal notes, reply to customers, merge, link related, assign, manage status, view all, export, categories, priorities, SLA, reopen).

## 3. Scope by phase
Phase of the ticket system as a whole is **to confirm** (asked 2026-11-03). Proposed:
| Feature | Phase |
|---|---|
| Create standalone ticket | P1 |
| Create ticket from selected messages / transcript (shortcut) | P1 |
| List (table) + board (Kanban) views | P1 |
| Views: Mine, Unassigned, My team, All, Overdue, Escalated, Closed | P1 |
| Search and filters | P1 |
| Ticket detail with linked thread, contact, activity | P1 |
| Reply to customer from ticket on original channel | P1 |
| Internal notes | P1 |
| Assign to agent or department/team | P1 |
| Statuses, priorities, categories | P1 |
| Ticket SLA (first response, resolution) | P1 |
| Reopen | P1 |
| Merge, link related | P2 |
| Custom fields | P2 |
| Routing and escalation rules | P2 |
| Export | P2 |
| Ticket analytics | P1 (basic) |

## 4. Key flows
**4.1 Shortcut from a conversation**
1. In a thread, agent selects one or more messages, or highlights part of a call transcript.
2. "Create ticket" → form pre-filled: contact, account, channel, subject suggestion, description = excerpt with timestamps and speaker.
3. Agent sets assignee (person or department), priority, category; can attach files.
4. Save → ticket ID (e.g. INC-89410-SA) → event in the thread "Ticket created" with link; customer optionally notified with the ticket number.

**4.2 Standalone ticket**
1. Tickets → Create ticket.
2. Fill: subject, description, contact (search or create), account, channel, priority, status, category, assignee, attachments.
3. Save → ticket in list/board.

**4.3 Work a ticket**
1. Assignee opens detail: description, source excerpt, contact detail, notes, recent activity, linked thread with call recording + summary.
2. Reply to customer (goes out on the channel of the source conversation, or a chosen linked channel) or add internal note.
3. Change status: In progress → Waiting on customer (SLA paused, proposal) → In progress → Resolved.
4. Reassign or escalate with a reason.

**4.4 Close**: Resolved → auto-close after N days without customer reply (proposal) → Closed. Customer reply on a resolved ticket → Reopened.

## 5. Screens
| ID | Screen | Figma |
|---|---|---|
| 6.1 | Ticket list / board | Designed (41:5439 board by status; 79:3945 card list; 79:5151 table) |
| 6.2 | Ticket detail | Designed (76:3298): ID, estimated response, first-response countdown, state, priority, channel, contact detail, notes, activity, thread with call recording and summary, reassign, resolve |
| 6.3 | New ticket | Designed as modal (163:5548) and full form (Support Ticket page, AR + EN) |
| — | Create-from-selection in thread | Not designed |

## 6. Business rules
- A ticket always has a contact; it may or may not have a source conversation.
- The source excerpt is a snapshot; it is not edited when the thread changes.
- One conversation can create many tickets; one ticket has at most one source conversation (more can be linked).
- Ticket SLA is separate from conversation SLA.
- Only users with "Delete tickets" can delete; deletion is logged.
- The vendor support form (Help & support, MOD-12) is not part of this ticket system.

## 7. Data
**Ticket**: id, number (prefix + sequence + region), subject, description, contact_id, account_id, channel, source_conversation_id, source_excerpt, status, priority, category, assignee_id, team_id/department_id, sla (first_response_due, resolution_due, paused), tags, custom_fields, attachments, created_by, timestamps, linked_ticket_ids, merged_into.

## 8. States
New → Assigned → In progress → (Waiting on customer ↔ In progress) → (Escalated → In progress) → Resolved → Closed. Resolved → Reopened → In progress. (Board on the Journeys FigJam section.)

## 9. Edge cases
- Ticket created from a thread on a channel that is now disconnected → reply falls back to another linked channel or is blocked with a clear message.
- WhatsApp 24h window closed → reply from ticket requires a template.
- Assignee deactivated → tickets return to the team queue.
- Merging tickets with different SLAs → keep the earliest due time.

## 10. Metrics produced
Created (from conversation vs standalone), backlog, first response time, resolution time, SLA met/breached, by category/priority/team/agent, reopen rate, escalations.

## 11. Dependencies
MOD-01 (selection and link), MOD-02 (reply channel), MOD-06 (automation: create ticket step, ticket triggers), MOD-08, MOD-10 (ticket settings, SLA).

## 12. Open questions
1. Ticket system in P1?
2. Does SLA pause while waiting on the customer?
3. Auto-close after how many days?
4. Is "department" a separate object from "team" (MOD-09)?

---

<!-- FILE: docs/modules/MOD-05_contacts_crm.md -->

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

---

<!-- FILE: docs/modules/MOD-06_ai_automation.md -->

# MOD-06 · AI Automation

Version 0.3 · 1 Dec 2026 · Draft · Owner: PM / Design
Catalog: §9 · Sitemap: section 12 · Decisions: D-018, D-022, D-014

## 1. Purpose
Let the admin build **different paths for different cases** without code: when something happens (a message arrives, nobody replies, an SLA breaches, a ticket is created), do a set of steps (reply, assign, create a ticket, notify). Agents get **macros**: saved steps they run with one click. Later, **chatbots and the AI agent** talk to customers and hand off to a person. In P1 the focus is flows that serve the team (agents, supervisors, admins), on every channel.

## 2. Structure (same families as the market, 1 Dec 2026)
| Family | What it is | Market reference | 4DCall |
|---|---|---|---|
| Automations | Runs by itself when an event happens; acts for the team | Hatif automations, Chatwoot automation rules | MOD-06 · Flows 01–04 · P1 |
| Macros | Saved steps an agent runs with one click | Chatwoot macros, Hatif manual run | MOD-06 · Flow 05 · P1 |
| Chatbots / AI agent | Talks to the customer: menu, questions, handoff, AI answers | ZIWO chatbot, Hatif AI agent, Genesys bot flows, Bevatel chatbot | MOD-06 · Flow 06 · P2 (tab visible, empty) |
| Call flows | Routing and IVR for calls | Genesys Architect call flows, Hatif call flows | MOD-03 (link from the Automations tabs) |

Automations page tabs: Automations · Macros · Chatbots (P2) · Call flows ↗.

**Trigger groups** (trigger picker): Calls (missed call, voicemail, call ended) · Conversations (new message, assigned, no agent reply, no customer reply, closed, reopened) · Contacts (tag added, field changed, contact created) · Tickets & tasks (ticket created, status changed, task created, task due) · SLA (at risk, breached) · Manual (macro).

**Step groups**: Messages (send message, send template, send email) · Routing (assign, reassign, notify) · Organize (add tag, update field, create ticket, create task, close) · Flow (wait, condition).

**Template groups**: For agents · For supervisors · For admins · Housekeeping · With customers.

## 3. Omnichannel rules (apply to automations and macros)
- Every trigger has a channel choice: all channels or selected ones (WhatsApp, Instagram, Messenger, Email, Live chat, Voice).
- Time-based triggers (no agent reply, no customer reply) have a limit per channel, e.g. chat 3–10 min, email 4 h. Voice uses the Missed call trigger.
- One customer, one thread: timers and actions use the conversation, and the channel of the last customer message.
- A reply step sends on the channel the customer used last. The system picks: message (WhatsApp inside 24 h, Instagram, Messenger, Live chat), template (WhatsApp after 24 h, voice-only contacts), email (subject + body).
- Macros declare the channels they work on; the agent only sees macros that work on the current conversation's channel.
- Notifications to the team look the same for every channel and carry the channel icon and a link to the conversation.

## 4. Users and access
| Role | Access |
|---|---|
| Admin | Build, test, publish automations and macros for any team; later chatbots and AI agents |
| Supervisor | Create and edit macros for their own team only; view runs & logs; pause a flow (proposal) |
| Agent | Runs macros allowed for their team; sees results in the thread |
Permission module proposal: View automations, Edit, Publish, View runs, Manage macros (scope: all teams / own team), Run macros, Manage chatbots (P2).

## 5. Scope by phase
| Feature | Phase |
|---|---|
| Automations builder: trigger → conditions → steps, draft/publish, validation, test run | P1 |
| Trigger picker with 6 groups and channel badges | P1 |
| Per-channel channels + time limits on triggers | P1 |
| Macros: define, channels, who can use, run from chat center, result in thread | P1 |
| Templates by audience (agents, supervisors, admins, housekeeping, customers) | P1 |
| Run log and step trace | P1 |
| Chatbots: menu, ask a question, handoff with summary | P2 |
| AI agent with knowledge base and handoff rules | P2 / TBD |
| AI voice agent (call-flow task) | Later / TBD |
| Actions & tools: integrations, custom API | P2 |

## 6. Design decisions
- Builder layout: vertical list of steps (like Zapier). A Condition splits into Yes / No columns. Selected step opens its settings in a right panel.
- Separate from the call flow builder (MOD-03), same visual language and components.
- Navigation: own sidebar item "AI automation" (sparkles icon).
- Order: when two automations match, the higher one in the list runs first; drag to reorder.
- Category structure follows the market families above (1 Dec 2026).
- Supervisors can create macros for their own team only; admins for any team (1 Dec 2026).

## 7. Key flows
**7.1 Build an automation** — Automations → New → template or blank → choose trigger (group) → channels + time → condition + steps → Validate → Test run → Publish.
**7.2 Team nudge** — No agent reply (per channel) → agent online? → notify agent → wait 10 min → reassign to team; offline → reassign + notify supervisor.
**7.3 Run a macro** — Agent in a conversation → Macros → only macros for this channel → preview → Run → steps show as events in the thread + toast.
**7.4 Investigate a failure** — Run log → filter Failed → open run → failed step and reason → open the conversation or the automation.

## 8. Screens (Figma: MOD-06 page)
| ID | Screen | Figma |
|---|---|---|
| 12.2a | Automations list with category tabs | Flow 01, F1 |
| 12.2a | Automations empty state with 3 templates | Flow 01, F2 |
| 12.2b | Builder: steps + branches + step settings | Flow 02, B1 |
| 12.2c | Builder: add step menu (4 step groups) | Flow 02, B2 |
| 12.2d | Builder: validation errors | Flow 02, B3 |
| 12.2e | Builder: test run + publish | Flow 02, B4 |
| 12.2j | Builder: choose trigger (6 groups, channel badges) | Flow 02, B5 |
| 12.2k | Builder: trigger channels + per-channel time | Flow 02, B6 |
| 12.2f | Templates dialog (first 3) | Flow 03, T1 |
| 12.2g | Builder from a template, fields to fill | Flow 03, T2 |
| 12.2l | Template library by audience | Flow 03, T3 |
| 12.5 | Run log | Flow 04, L1 |
| 12.5b | Run detail with step trace | Flow 04, L2 |
| 12.2h | Macros tab | Flow 05, M1 |
| 12.2i | Macro builder with omnichannel reply | Flow 05, M2 |
| 4.1 | Chat center: run a macro (filtered by channel, preview) | Flow 05, M3 |
| 4.1 | Chat center: macro result in thread + toast | Flow 05, M4 |
| 12.1 | Chatbots tab, P2 placeholder | Flow 06, C0 |
| — | AI agents, knowledge base, actions & tools | Not designed (P2) |

## 9. Business rules
- A flow cannot be published with an empty branch or a step missing configuration; Publish is disabled and the steps are marked red.
- A WhatsApp message outside the 24-hour window must use a template; the reply step switches to the template automatically.
- Test run and macro preview send nothing; they show what each step would do.
- Loops are blocked unless they pass through a Wait with a max count.
- A macro runs as the agent who clicked it; every step is logged in the thread and the run log.
- A supervisor's macro can only be offered to their own team.
- AI usage is metered (D-014).

## 10. Data
Flow (type: automation | macro | chatbot, trigger, channels, per-channel limits, nodes, edges, version, status, priority), Macro (steps, channels, allowed teams, owner team), FlowRun (flow_id, conversation/ticket id, channel, actor, steps executed, result: done / failed / stopped / skipped, errors, timestamps), AIAgent, KnowledgeSource, HandoffRule, Action (P2).

## 11. Edge cases
- Two flows match the same trigger → order by priority; option "stop other flows".
- Template not approved by Meta → run fails at that step; run detail explains.
- Agent replies while a flow waits → "Stopped · agent replied".
- Customer switches channel mid-wait → the timer follows the latest customer message's channel.
- Macro not available on the current channel → hidden from the agent's list.

## 12. Metrics produced
Runs per flow and per channel, success/failure, stopped by agent reply, macro runs per agent, time saved (proposal), AI resolved vs handed off (P2).

## 13. Open questions
1. Rule-based in P1, chatbots and AI agent in P2 — assumed yes in the designs.
2. Plan limits on number of flows and macros (D-014)?
3. Resolved 1 Dec 2026: supervisors create macros for their own team only; admins for any team.

---

<!-- FILE: docs/modules/MOD-07_supervisor_quality.md -->

# MOD-07 · Supervisor & Quality

Version 0.2 · 30 Nov 2026 · Draft · Owner: PM / Design
Catalog: §3A · Sitemap: sections 8 (Live), 9 (Quality) · Decisions: D-011, D-021, D-009, D-035

## 1. Purpose
Give supervisors real-time control of the operation and the material to coach their team. Live: what is happening now (queues, waiting callers, agent states) and the ability to step into a call (listen, whisper, barge) or move work (reassign). Quality: recordings and transcripts to review, CSAT feedback, and coaching. This is 4DCall's clearest gap over Hatif, which has no supervisor capability (D-011).

Live = real time only. History and trends live in Analytics (MOD-08).

## 2. Users and access
| Role | Access |
|---|---|
| Supervisor | Full, scoped to their teams |
| Admin | View |
| Agent | None (sees own stats in MOD-08 if enabled) |
Permissions: Overview module has "view live activity", "view agent status", "view queue summaries", "view alerts" [Fig]; Voice & Calls has "listen to call recordings", "access call recordings" [Fig]. Listen/whisper/barge need explicit permissions (to add).

## 3. Scope by phase
| Feature | Phase |
|---|---|
| Wallboard: queues, waiting, longest wait, agents by state | P1 |
| Wallboard queue drill-down, full screen / TV mode | P1 |
| Live calls list with listen / whisper / barge | P1 (provider-dependent, D-007; legal check) |
| Reassign live conversation or call | P1 |
| Real-time SLA alerts | P1 (automatic, D-035) |
| Waiting for reply now (messaging) | P1 |
| Agent presence now | P1 |
| Change agent state (Available / Break / Offline) | P1 (moved from P2 on 30 Nov 2026) |
| Change agent queues on the fly | P2 |
| Presence history, activity heatmap | P2 |
| Recordings & transcripts library with search | P1 |
| Coaching notes on a call, shared with the agent | P1 |
| CSAT responses review | P2 |
| QA scorecards | Later |
| AI QA scoring, keyword alerts, geolocation | Idea |

## 4. Key flows
**4.1 SLA at risk**: automatic alert (toast + bell) → supervisor opens the conversation → assigns to an available agent → if nobody acts, the item shows as breached.
**4.2 Help on a live call**: Live calls → select call → Listen (silent) → Whisper (agent hears, customer does not) → Barge (both hear) → Leave. Each action is logged. If the agent drops during barge, the call stays with the supervisor (transfer, mute, end).
**4.3 Coaching from transcripts**: Quality → search transcripts ("refund", "cancel") → open call → player with synced transcript and summary → add coaching note at a timestamp → share with agent.
**4.4 Change an agent's state**: Agents · Live now → Change state → new state + reason → agent gets a notification with the supervisor's name and reason. If the agent is on a call, the change starts after the call.

## 5. Screens (Figma: MOD-07 page)
| ID | Screen | Figma |
|---|---|---|
| 8.1 | Wallboard | Designed (Flow 01) |
| 8.1b | Wallboard · queue drill-down sheet | Designed (Flow 01) |
| 8.1c | Wallboard · full screen / TV (no customer names) | Designed (Flow 01) |
| 8.1d | Wallboard · connection lost | Designed (Flow 01) |
| 8.2 | Live calls | Designed (Flow 02) |
| 8.2b | Live calls · listening session | Designed (Flow 02) |
| 8.2c | Live calls · barge, agent left | Designed (Flow 02) |
| 4.1 | Chat center · agent sees whisper banner | Designed (Flow 02) |
| 17.1b | Agents · Live now | Designed (Flow 03) |
| 17.1c | Agents · change state dialog | Designed (Flow 03) |
| 4.1 | Chat center · agent told about state change | Designed (Flow 03) |
| 2.2b | Supervisor home · SLA alert toast | Designed (Flow 04), plus copies of S2, T1, S3 from MOD-01 |
| 9.1 | Recordings & transcripts · search | Designed (Flow 05, R1) |
| 9.1b | Call detail · player, transcript, summary, coaching | Designed (Flow 05, R2) |
| 9.1c | States: no results, no permission, transcript processing | Designed (Flow 05, R3) |
| 9.2 | CSAT responses | Partly (CSAT analytics frame 34:3025 with feedback list) |
| 9.3 | QA scorecards | Not designed (Later) |

## 6. Business rules
- Live views refresh in real time and show "updated X s ago"; never mix with historical numbers on the same tile (Master Doc 15.6).
- When the live connection drops, the wallboard says so, shows how old the numbers are, and dims them.
- Listen/whisper/barge only on calls of the supervisor's teams; every use is in the audit log.
- Agents see a banner during whisper and barge. Silent listen shows no banner; the monitoring policy is shown to agents (and customers, per legal review).
- Supervisors cannot read restricted conversations unless permitted.
- TV / full screen mode hides customer names.
- Recordings search covers only calls of the user's teams.

## 7. Data
LiveQueueState, AgentPresence/StateEvent (incl. changed_by, reason), MonitoringSession (supervisor, call, mode, start, end), CoachingNote (call, timestamp, author, shared_with), QAScorecard (later).

## 8. Edge cases
- Provider does not support whisper → hide the action, do not show disabled forever.
- Supervisor barges and the agent drops → call stays with supervisor.
- Agent on a call when the supervisor changes their state → change applies after the call.
- Transcript not ready yet → recording plays, transcript and summary show "processing".

## 9. Metrics produced
Monitoring sessions per supervisor, interventions, reassignments, time to intervene after an alert, coaching notes per agent, forced state changes per agent.

## 10. Dependencies
Telephony provider (D-007), MOD-03 (queues, states), MOD-01 (reassign, SLA screens S2/S3, assign T1), MOD-08 (history), MOD-09 (permissions, audit log), legal (D-011, D-016).

## 11. Open questions
1. Which provider supports listen/whisper/barge (D-007)?
2. Resolved 30 Nov 2026: agents see a banner during whisper and barge, not during silent listen.
3. Resolved 30 Nov 2026: TV / full screen wallboard is in P1.

---

<!-- FILE: docs/modules/MOD-08_analytics_reports.md -->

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

---

<!-- FILE: docs/modules/MOD-09_organization_access.md -->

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

---

<!-- FILE: docs/modules/MOD-10_workspace_settings.md -->

# MOD-10 · Workspace Settings

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Design
Catalog: §12 · Sitemap: section 14 (+ 15.1 Organization profile) · Decisions: D-021, D-026

## 1. Purpose
The shared rules every other module reads: working hours, SLA targets, transcription, tags, fields, quick replies, dispositions, ticket settings, notifications and data retention. Configured once by the admin.

## 2. Users and access
Admin. Supervisors may manage tags and quick replies (proposal). Permission module: **General settings** [Fig] (view org settings, edit org profile, business hours, time zone & locale, audit log settings, data retention, custom fields, tags & labels, notifications, security, authentication, password policies, integrations, API access, webhooks, billing).

## 3. Settings (designed index: Workspace settings 155:9197)
| Setting | What it controls | Phase |
|---|---|---|
| Organization profile | Business identity, country, regional defaults, language, time zone | P1 |
| Working hours | Schedules and holiday exceptions, used by call flows, automations, SLA pause | P1 |
| SLA configuration | First-response and resolution targets per channel/team/priority; escalation thresholds; reminder before breach; pause outside hours | P1 |
| Transcription & summary | Language/dialect, auto summary on/off, who can read transcripts | P1 |
| Customer data fields | Custom contact fields | P1 |
| Data fields | Reusable conversation and ticket properties | P1 |
| Tags | Tags used across customers, conversations, tickets | P1 |
| Quick replies | Saved replies with variables and attachments | P1 |
| Call settings | Recording on/off, missed-call behavior, outbound behavior | P1 |
| Call dispositions | Wrap-up codes after calls | P1 |
| Ticket settings | Categories, priorities, statuses, custom fields, routing & escalation | P1/P2 |
| Notifications | Operational and account notification preferences | P1 |
| Data retention | Retention for recordings, transcripts, conversations | P1 |
| CSAT surveys | When and how surveys are sent | P2 |
| Communication settings | Channels, schedules, routing defaults (links to MOD-02/03) | P1 |
| Security | Authentication, sessions, audit settings (links to MOD-11) | P1 |
| System status | Service and integration status (MOD-11) | P2 |

## 4. Business rules
- Changing working hours affects live call flows and SLA immediately; show a confirmation with what it affects.
- SLA rule matching order: most specific (team + channel + priority) wins.
- Reducing retention deletes data older than the new limit after a grace period and a warning (proposal).
- Deleting a tag removes it everywhere; renaming keeps references.
- All changes go to the audit log.

## 5. Data
OrgProfile, Schedule, Holiday, SLARule (scope, targets, pause rules), TranscriptionConfig, FieldDefinition (object, type, options, required), Tag, QuickReply, Disposition, TicketConfig, NotificationPreference, RetentionPolicy, SurveyConfig.

## 6. Open questions
1. Holidays: preloaded KSA public holidays?
2. Default retention values and legal minimums (D-016).
3. Who can read transcripts by default?

---

<!-- FILE: docs/modules/MOD-11_account_platform.md -->

# MOD-11 · Account & Platform

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Eng Lead
Catalog: §13 · Sitemap: section 16 · Decisions: D-014, D-016

## 1. Purpose
The subscription and the platform around the product: billing and usage, integrations, API and webhooks, security, data and privacy, system status.

## 2. Users and access
Owner/Admin. Permissions in **General settings** [Fig]: integrations, API access, webhooks, billing, security, authentication, password policies.

## 3. Scope by phase
| Feature | Phase |
|---|---|
| Billing: plan, seats, invoices, payment method | P1 |
| Usage: call minutes, messages, Meta free allowance, AI usage balance | P1 (basic) / TBD for AI metering (D-014) |
| Integrations: CRM/helpdesk, Salla/Zid, Zapier | TBD |
| API keys, public API with rate limits | P2 |
| Webhooks | P2 |
| Security: password policy, 2FA, sessions, login history | P1 (basic) |
| SSO | Later |
| Data & privacy: residency info, retention link, export & delete requests | P1 |
| System status | P2 |

## 4. Key flows
- **Upgrade plan / add seats** → billing → confirm → invoice.
- **Usage running low** → warning on Admin home and by email; top-up if usage-based (D-014).
- **Create API key** → name, scopes → shown once → revoke.
- **Data export request** → background job → download link (Admin only).

## 5. Business rules
- API rate limits per workspace, documented (Hatif: 120/min, 429 + Retry-After).
- API keys scoped and revocable; usage logged.
- Data hosted in KSA (D-016, to confirm with provider).

## 6. Open questions
1. Seat-based only, or seat + usage (D-014)?
2. Which integrations first?
3. 2FA mandatory for admins?

---

<!-- FILE: docs/modules/MOD-12_onboarding_home.md -->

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

---

<!-- FILE: docs/modules/MOD-13_sla_manager.md -->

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
