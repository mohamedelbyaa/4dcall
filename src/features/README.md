# Feature folders

One folder per module (D-032: each module owns its screens, settings and metrics).
Routes in `src/app/[locale]/(app)/` stay thin and import from the module's `index.ts`.

## Inside a module

```
features/<module>/
  index.ts              public entry: what pages and other modules may import
  components/
    <module>.tsx        the screen, puts the parts together
    <part>/             one folder per big part (each sidebar, the thread, ...)
      <part>.tsx        the part itself
      <piece>.tsx       its smaller pieces (row, bubble, section, ...)
      index.ts
  data/                 mock data (replaced by the API later)
  hooks/                the module's React hooks, when it has any (use-*.ts)
  lib/                  types, filters and other logic + their tests
```

Rules:
1. Each big part (a sidebar, the thread, a panel) gets its own folder under `components/`.
2. Big parts are split into small pieces so they can be reused.
3. A component used by more than one module moves up to `src/components/shared/`.
4. Shared app layout (main nav rail, header) is in `src/components/layout/`; shadcn is in `src/components/ui/`.

| Folder | Module | Route |
|---|---|---|
| chat-center | MOD-01 Chat center | /chat (4.x) |
| channels-identity | MOD-02 Channels & identity | /channels (11.1, 11.4, 11.5), link account dialog in /chat (4.4) |
| voice-telephony | MOD-03 Voice & telephony | softphone dock, /settings voice (5.x, 11.x) |
| tickets | MOD-04 Tickets | /tickets (6.x) |
| contacts | MOD-05 Contacts & CRM | /contacts (7.x) |
| ai-automation | MOD-06 AI automation | /automation (12.x): the tabs. Call flows are in voice-telephony |
| supervisor-quality | MOD-07 Supervisor & quality | /live (8.x, 9.x), /agents (17.x) |
| analytics | MOD-08 Analytics shell | /analytics (10.x) |
| organization | MOD-09 Organization & access | /organization (15.x) |
| settings | MOD-10 Settings shell | /settings (14.x) |
| account | MOD-11 Account & platform | /billing (B1–B4) |
| onboarding-home | MOD-12 Onboarding, home & personal | /home, (auth) (1.x, 2.x, 3.x) |
| sla | MOD-13 SLA manager | /organization SLA tab |

Specs: `docs/modules/`. Screens and sitemap IDs: `docs/11_screen_inventory.md`.
