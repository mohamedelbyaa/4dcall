# Settings (MOD-10)

The shared rules other modules read, at `/settings` (14.1) and `/settings/<section>` (14.2 – 14.11).

- `lib/types.ts`: one `Settings` type, one key per page. The page names (`settingsSections`) live in
  the organization module, because each one is also an action in the audit log.
- `services/get-settings.ts` runs on the server and returns only the pages this user may open: Owner
  and Admin everything, a Supervisor the quick replies and (when that rule is on) the tags, an Agent
  nothing.
- `hooks/use-section.ts`: every page edits a draft. Dialogs change the draft only; the bar at the
  bottom saves it, and `saveSettings` writes one line to the audit log.
- `components/settings-frame.tsx`: title, list of pages, save bar.

Not connected yet: other modules still read their own mock lists (ticket categories, tags, hours).
They move to these settings with the real API.
