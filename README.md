# 4DCall

B2B customer-communication platform for Saudi Arabia. Product docs live in `docs/`; start with `CLAUDE.md`.

## Stack
Next.js 16.5 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (RTL mode) · next-intl (`ar` default, `en`) · Iconsax icons (iconsax-reactjs) · Recharts · Vitest

| Library | Used for |
|---|---|
| @tanstack/react-query | Server data: conversation, ticket and contact lists |
| zustand | Client state: softphone states, agent state, filters |
| @tanstack/react-table | Tickets, Contacts, Users, Analytics tables |
| @tanstack/react-virtual | Long lists: conversations, threads, transcripts |
| react-hook-form + zod + @hookform/resolvers | Forms and API data validation |
| libphonenumber-js | E.164 phone identity (KSA 05x → +9665x, MOD-02) |
| date-fns + @date-fns/tz | SLA timers, business hours, WhatsApp 24 h window (Asia/Riyadh) |
| wavesurfer.js | Call recording waveform in the call card |
| @dnd-kit/* | Ticket board, automation step ordering |
| @xyflow/react | Call-flow builder |
| cmdk | ⌘K global search |
| sonner | Toasts |
| nuqs | Filters kept in the URL |
| better-auth | Sign in, invites, org (one email = one org), roles, sessions, platform admin |
| msw (dev) | Mock API until the backend is ready |
| @playwright/test (dev) | RTL and role smoke tests (run `npx playwright install` once) |

Not chosen yet: database/ORM and email provider (Eng Lead), telephony SDK and real-time transport (D-006, D-007).

## Run it
Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:3500 → redirects to /ar
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build: Next.js, then the Cloudflare Worker (`.open-next/`) |
| `npm run preview` | Builds for Cloudflare and runs it locally in the Workers runtime |
| `npm run deploy` | Builds and deploys to Cloudflare Workers (needs `npx wrangler login` once) |
| `npm run lint` | ESLint, incl. the RTL rule that bans physical classes (ml-, pr-, left-, text-right …) |
| `npm run typecheck` | Route types + TypeScript |
| `npm test` | Vitest |
| `npm run format` | Prettier |

## Deploy to Cloudflare
Runs on Cloudflare Workers through OpenNext (`wrangler.jsonc`, `open-next.config.ts`). For automatic deploys from GitHub, Cloudflare's default build settings work:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Non-production branch deploy command: `npx wrangler preview` (PR previews)

The Worker's name in Cloudflare must match `name` in `wrangler.jsonc` (`4dcall`). `cacheComponents` and `partialPrefetching` must stay off until OpenNext supports them.

The public link asks for a shared password and is never indexed (`worker.ts`, `src/lib/demo-gate.ts`). The browser asks for a username too: type anything. The password is the Worker secret `DEMO_PASSWORD` (Cloudflare dashboard → Worker `4dcall` → Settings → Variables and Secrets, type Secret). Without it the link answers 503. Previews skip it because Cloudflare Access already protects them. To test locally, put `DEMO_PASSWORD=...` in `.dev.vars` (git-ignored).

## Folders
```
src/
  app/[locale]/        routes; (auth) and (app) groups, one folder per sitemap section
  components/ui/       shadcn/ui primitives (RTL-migrated)
  components/shared/   shared states and layout pieces
  features/<module>/   one folder per module MOD-01 … MOD-13 (see src/features/README.md)
  i18n/                next-intl routing, request config, navigation
  messages/            ar.json, en.json
  lib/                 utils; api/ and permissions/ come next
  proxy.ts             locale routing (Next.js 16 name for middleware)
```

Design tokens are in `src/app/globals.css`, from CLAUDE.md section 6 and the Figma Demo file.
