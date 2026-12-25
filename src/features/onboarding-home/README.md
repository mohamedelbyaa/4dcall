# Onboarding & home (MOD-12)

`/home` is one route with a page per role (D-025): Admin (2.1), Supervisor (2.2) and Agent (2.3).
`services/get-home.ts` picks it on the server, so nobody receives another role's numbers.

- In a development build, `/home?as=supervisor` and `/home?as=agent` show the other two pages.
- The supervisor's page uses the live data and tables of `supervisor-quality`.
- The agent's tickets come from the `tickets` module; the rest is mock data until its API exists.

## Before signing in

Pages under `src/app/[locale]/(auth)/`:

| Route | Page |
|---|---|
| /sign-in | 1.1 Sign in, wrong password, account locked |
| /forgot-password | 1.2 Ask for a link, check your email |
| /reset-password/[token] | Set a new password (`expired` shows the dead link page) |
| /invite/[token] | 1.3 Accept invite (`expired` shows the dead link page) |
| /sign-up | Create an account. Not linked from sign-in: self-serve sign-up is not in P1 (docs/07) |

`services/auth.ts` is a stand-in: there are no accounts yet, so any password that meets the rules
signs in, a shorter one is wrong, and every SMS code but 000000 is right. The app's pages are not
closed to visitors until the real sign-in exists. An email never goes in the address bar.

## Tours

`lib/tours.ts` lists the steps. A step points at the element with that `data-tour` on its page.
After signing in, the role's tour opens once by itself; the Help center starts it again. In
development, `/help?as=supervisor` and `/help?as=agent` list the other roles' tours.
A part that is not on the page (hidden on a phone, for example) is explained without pointing.
