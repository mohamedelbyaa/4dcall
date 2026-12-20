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
