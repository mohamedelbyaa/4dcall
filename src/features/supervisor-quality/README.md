# Supervisor & quality (MOD-07)

`/agents` (17.x): the list, Add agent, and one agent's profile. Compare is not designed yet, so its
tab is "soon".

- An agent is three things joined in `lib/agents.ts` → `toAgents`: the person (role, team, sign-in)
  from `organization`, queue membership and live state from `voice-telephony`, and what is left
  (extension, channels, skills, limits) from here.
- An Owner or Admin manages; a Supervisor sees their own team; an Agent sees nothing.
- "Suspend" is Organization's "deactivate": it frees the seat, and Users restores it.
- Performance numbers follow docs/09_metric_definitions.md. In the mock, Nora has the design's
  numbers and the others the same shape at their own scale.
- Charts come from `@/components/shared/charts`.

`/live` (8.1 Wallboard), `/live/calls` (8.2) and `/agents/live` (17.1b) show the same live data.

- `services/get-live.ts` reads it once; `hooks/use-live.ts` moves the clocks on every second. There
  is no realtime connection yet, so queues and calls stay as they were loaded.
- Listen, whisper, barge and a changed state are written to Organization's audit log. No sound plays
  until a telephony provider is chosen (D-007).
- A state changed during a call starts after the call.
- The wallboard shows no customer names: it can hang on a wall.
