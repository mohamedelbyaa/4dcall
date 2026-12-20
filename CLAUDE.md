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
- Icons: Iconsax (formerly Vuesax), free set, Linear style, via iconsax-reactjs. Import from src/components/icons (never lucide-react). New shadcn components come with lucide imports: swap them to Iconsax.
- Charts: Recharts (follow the rules in `23_ui_kit_2026.md`)
- Mock data layer first (typed fixtures), real APIs later — telephony and WhatsApp providers are still open (D-006, D-007)

## 8. Suggested build order (confirm first)
1. App shell: sidebar per role (Admin / Supervisor / Agent), header (breadcrumb, ⌘K search, notifications, avatar), page background, RTL switch.
2. Design tokens + base components mapped from the 4d shadcn library.
3. Chat center (4.1–4.3): conversation list, thread with call card, customer sidebar; then 4.2a create ticket from messages, 4.2b transcript drawer, 4.2c 24 h closed.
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
