# Voice & telephony (MOD-03)

Spec: `docs/modules/MOD-03_voice_telephony.md`. Figma Demo file, page "MOD-03 · Voice & telephony".

## Softphone (5.1)

Floating call button bottom-end on every app screen (mounted in `app/[locale]/(app)/layout.tsx`),
with a card above it for the current state. Figma: component set **Softphone v2** (`665:3294`).

| Figma state | Code |
|---|---|
| Call button / · missed | `components/softphone/call-button.tsx` |
| New call · Recent / Contacts / Keypad | `states/new-call.tsx` (+ `keypad-grid.tsx`) |
| Incoming | `states/incoming.tsx` |
| Calling | `states/calling.tsx` |
| Active, On hold, Dialpad (in call) | `states/active.tsx` |
| Transfer | `states/transfer-panel.tsx` |
| Consulting | `states/consulting.tsx` |
| Transfer failed | `states/transfer-failed.tsx` |
| No answer | `states/no-answer.tsx` |
| Call failed | `states/call-failed.tsx` |
| After-call work | `states/after-call-work.tsx` |
| Missed and voicemail | `states/voicemail.tsx` |
| Missed toast | `states/missed-toast.tsx` |
| Reconnecting | `states/reconnecting.tsx` |
| Audio settings | `states/audio-settings.tsx` |
| Leave during call | `states/leave-warning.tsx` |

## Phone numbers (11.2) and queues (11.9)

| Route | Code | Figma |
|---|---|---|
| `/channels/numbers` | `components/numbers/numbers-page.tsx`, `add-number-dialog.tsx` | MOD-03 page |
| `/organization/queues` | `components/queues/queues-page.tsx`, `add-queue-dialog.tsx` (no design yet) | `627:52463` |
| `/organization/queues/[id]` | `components/queues/queue-detail.tsx` | `627:52675` |

- Both lists are `ListCard` in `@/components/shared`; filters and page live in the URL (`hooks/use-number-list.ts`, `hooks/use-queue-list.ts`).
- Rules (status, filters, counts) are in `lib/numbers.ts` and `lib/queues.ts`, tested next to them. Strategies are only ring all and round robin (DEC-RT-003).
- Pages read through `services/get-*.ts` and write through `services/numbers.ts` and `services/queues.ts`. Until there is an API, writes go to `lib/voice-store.ts` and last until the page is reloaded.
- Access comes with the data: numbers `manage` / `view` / `none`, queues `manage` / `members` (a Supervisor's own team, rules read-only) / `none`. The real API must check it again on every write.
- Coming soon: porting a number, routing rules, hours, test a route.

## Call flows (12.x, US-301 to US-305)

| Route | Code | Figma |
|---|---|---|
| `/automation` | `components/flows/flows-page.tsx`, `add-flow-dialog.tsx` (no design yet), under the tabs of `@/features/ai-automation` | |
| `/automation/call-flows/[id]` | `components/flows/flow-editor.tsx` | EN light `2579:225698` |

- `lib/flow-nodes.ts` is the catalogue: the settings, exits and place in the call of every step. A new step type starts there and in the `Flows` messages.
- `lib/flows.ts` holds the edits and the checks (`validateFlow`), and `lib/flow-layout.ts` places the cards. Positions are never saved.
- The editor is one canvas (owner, 23 Dec 2026): one panel is open at a time. The list of steps floats over the start, and opens first from 1024px up; the settings of a step or the checks float over the end. A click on a step opens its settings; "Add a step", the checks chip, a + or Find take their place; a click on the empty canvas or Escape closes them. The colour of a tile says what the step does (`node-icon.tsx`).
- A setting marked `advanced` in the catalogue sits under "Advanced settings" and must have an initial value.
- `hooks/use-flow-edit.ts` holds the unsaved edits with undo and redo. The way back is lost when the page is left.
- Errors stop publishing, warnings don't. `publishFlow` checks again; the real API must too.
- A step several paths lead to is drawn once. The other paths show "Jumps to".
- Callers get the published version. The draft is separate, and unsaved edits stay in `lib/voice-store.ts` until the page is reloaded.
- Numbers are given a flow on the Phone numbers page. No call runs a flow yet: that needs the provider (D-007).
- Coming soon: AI agent, Classify and Satisfaction survey steps, Test flow.

## Mock first

The telephony provider is not chosen yet (D-007), so calls are simulated:

- `lib/machine.ts` is the state machine (pure reducer, tested in `machine.test.ts`). The provider SDK will send the same actions later (`incoming`, `answered`, `failed` …).
- `lib/store.ts` keeps the state (zustand). Components only read it and dispatch actions.
- `hooks/use-call-simulator.ts` plays the provider with timers (ring timeout, callee answers, ACW runs out, reconnect).
- `components/softphone/demo-menu.tsx` ("Demo" pill next to the call button, development only) starts an incoming call, voicemail, connection loss, etc.
- `data/mock-data.ts` holds contacts, recent calls, transfer targets, caller lines and audio devices.

Timings in `lib/machine.ts`: ring 20 s, outbound ring 30 s, ACW 60 s (open question MOD-03 §12.3), hold warning 2 min.
