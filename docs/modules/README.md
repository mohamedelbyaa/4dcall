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
