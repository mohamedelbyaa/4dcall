# Shared components

Product-level pieces used by more than one feature. Primitives (button, badge, avatar) live in `../ui`.

| Component | Use it for |
|---|---|
| `search-input.tsx` | Every search field. `variant="filled"` inside floating cards |
| `empty-state.tsx` → `EmptyState` | Empty panel or page: icon, title, help line, action |
| `empty-state.tsx` → `EmptyLine` | Empty list inside a card |
| `page-header.tsx` | Page title, one line under it, and the page's actions |
| `page-tabs.tsx` | Tabs of a page that are routes, with the ones that are coming soon. `variant="bar"` puts them in one bar with icons (AI automation) |
| `section-card.tsx` | Titled white card of a page (Home, Channels) |
| `stat-card.tsx` | One headline number with an icon chip and a note |
| `data-table.tsx` → `DataTable`, `TableFooter` | Every table: columns, row selection, "Showing 1–10 of 26" with Previous / Next |
| `filter-bar.tsx` → `FilterBar`, `FilterSelect` | Search field and filter menus above a table |
| `list-card.tsx` → `ListCard`, `bulkButton` | A list page's card: filters, table, pages, actions on ticked rows. `labels` from `useListLabels` in `@/hooks` |
| `sidebar-section.tsx`, `detail-row.tsx` | Titled block, and icon + label + value line, of a detail sidebar |
| `back-button.tsx` → `BackButton` | Round back arrow at the start of a header |
| `form-field.tsx` → `FormField`, `TextareaField` | Label, input, hint and error of a form field |
| `action-toast.tsx` → `ActionToast`, `ToastButton` | Dark toast with a title, a line and buttons. Show it with `toast.custom` |
| `dialog-parts.tsx` → `DialogActions`, `DialogButton`, `DialogError` | Buttons row and error line of a dialog |
| `confirm-dialog.tsx` | "Are you sure?" dialog, with optional fields as children. Stays open when saving fails |
| `radio-field.tsx`, `select-field.tsx` | One-answer question, and label with a menu |
| `soon-button.tsx` | A visible action that is not ready yet |
| `no-access.tsx` | The page when the role can't open it |
| `load-error.tsx` | A route's `error.tsx`: what failed and a retry button |
| `../ui/dialog.tsx` | Centred dialog. `closeLabel` shows the X button |
| `../ui/popover.tsx` | Small panel next to its button (Add a step) |
| `../ui/button.tsx` → `variant="quiet" size="icon"` | Icon-only buttons of the app header |
| `../ui/count-badge.tsx` | Unread and missed counters |
| `../ui/initials-avatar.tsx` | Initials circle for customers and team members |

Lists: `paginate`, `valuesOf` and `withSaved` are in `@/lib/list`, the link back to a filtered list in
`@/lib/list-href`, and `initialsOf` in `@/lib/initials`.

Durations always come from `formatDuration` in `@/lib/format` (0:38, 1:02:05).

Rules:

- Look here and in `../ui` before writing a new component.
- A pattern that shows up in a second feature moves here. Used in one feature only: keep it in that feature.
- No feature imports, no store access and no `useTranslations` here. Text comes in as props.
