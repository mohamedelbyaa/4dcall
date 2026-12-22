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

## Mock first

The telephony provider is not chosen yet (D-007), so calls are simulated:

- `lib/machine.ts` is the state machine (pure reducer, tested in `machine.test.ts`). The provider SDK will send the same actions later (`incoming`, `answered`, `failed` …).
- `lib/store.ts` keeps the state (zustand). Components only read it and dispatch actions.
- `hooks/use-call-simulator.ts` plays the provider with timers (ring timeout, callee answers, ACW runs out, reconnect).
- `components/softphone/demo-menu.tsx` ("Demo" pill next to the call button, development only) starts an incoming call, voicemail, connection loss, etc.
- `data/mock-data.ts` holds contacts, recent calls, transfer targets, caller lines and audio devices.

Timings in `lib/machine.ts`: ring 20 s, outbound ring 30 s, ACW 60 s (open question MOD-03 §12.3), hold warning 2 min.
