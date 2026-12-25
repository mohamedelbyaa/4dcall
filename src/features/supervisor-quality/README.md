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
