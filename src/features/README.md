# Feature folders

One folder per module (D-032: each module owns its screens, settings and metrics).
Screens, hooks and mock data for a module live in its folder. Routes in
`src/app/[locale]/(app)/` stay thin and import from here.

| Folder | Module | Route |
|---|---|---|
| chat-center | MOD-01 Chat center | /chat (4.x) |
| conversations | Shared conversation filters + types (list UI is in components/panels) | used by /chat, later Live / Tickets |
| channels-identity | MOD-02 Channels & identity | /settings channels tab (11.x) |
| voice-telephony | MOD-03 Voice & telephony | softphone dock, /settings voice (5.x, 11.x) |
| tickets | MOD-04 Tickets | /tickets (6.x) |
| contacts | MOD-05 Contacts & CRM | /contacts (7.x) |
| ai-automation | MOD-06 AI automation | /automation (12.x) |
| supervisor-quality | MOD-07 Supervisor & quality | /live (8.x, 9.x) |
| analytics | MOD-08 Analytics shell | /analytics (10.x) |
| organization | MOD-09 Organization & access | /organization (15.x) |
| settings | MOD-10 Settings shell | /settings (14.x) |
| account | MOD-11 Account & platform | (16.x) |
| onboarding-home | MOD-12 Onboarding, home & personal | /home, (auth) (1.x, 2.x, 3.x) |
| sla | MOD-13 SLA manager | /organization SLA tab |

Specs: `docs/modules/`. Screens and sitemap IDs: `docs/11_screen_inventory.md`.
