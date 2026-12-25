# Onboarding & home (MOD-12)

`/home` is one route with a page per role (D-025): Admin (2.1), Supervisor (2.2) and Agent (2.3).
`services/get-home.ts` picks it on the server, so nobody receives another role's numbers.

- In a development build, `/home?as=supervisor` and `/home?as=agent` show the other two pages.
- The supervisor's page uses the live data and tables of `supervisor-quality`.
- The agent's tickets come from the `tickets` module; the rest is mock data until its API exists.
