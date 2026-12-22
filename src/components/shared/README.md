# Shared components

Product-level pieces used by more than one feature. Primitives (button, badge, avatar) live in `../ui`.

| Component | Use it for |
|---|---|
| `search-input.tsx` | Every search field. `variant="filled"` inside floating cards |
| `empty-state.tsx` → `EmptyState` | Empty panel or page: icon, title, help line, action |
| `empty-state.tsx` → `EmptyLine` | Empty list inside a card |
| `page-header.tsx` | Page title, one line under it, and the page's actions |
| `section-card.tsx` | Titled white card of a page (Home, Channels) |
| `stat-card.tsx` | One headline number with an icon chip and a note |
| `load-error.tsx` | A route's `error.tsx`: what failed and a retry button |
| `../ui/dialog.tsx` | Centred dialog. `closeLabel` shows the X button |
| `../ui/button.tsx` → `variant="quiet" size="icon"` | Icon-only buttons of the app header |
| `../ui/count-badge.tsx` | Unread and missed counters |
| `../ui/initials-avatar.tsx` | Initials circle for customers and team members |

Durations always come from `formatDuration` in `@/lib/format` (0:38, 1:02:05).

Rules:

- Look here and in `../ui` before writing a new component.
- A pattern that shows up in a second feature moves here. Used in one feature only: keep it in that feature.
- No feature imports, no store access and no `useTranslations` here. Text comes in as props.
- Data table and filter bar are added with the first screen that needs them (Tickets or Contacts).
