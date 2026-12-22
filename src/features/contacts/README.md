# Contacts & CRM (MOD-05)

Routes: `/contacts` (7.1 list, and blocked contacts at `?tab=blocked`, 7.3 import and export), `/contacts/[id]` (7.2 profile). Figma Demo file, page "MOD-05".

| Folder | What |
|---|---|
| components/contacts-page.tsx | The page: title, actions, the list or the blocked contacts, and which dialog is open |
| components/contact-list.tsx, blocked-list.tsx | The two tables. Built on `DataTable` and `FilterBar` from `components/shared` |
| components/contact-dialogs.tsx | Add, edit, block, unblock and delete, with their toasts. Shared by the list and the profile |
| components/import-dialog.tsx, import-review.tsx | One dialog: pick a CSV, match columns, see errors, import, result |
| components/more-filters.tsx, list-menu.tsx | End of the filter bar: extra filters, and "…" with a way to the blocked contacts |
| components/export-dialog.tsx | Export all, filtered or selected contacts |
| components/contact-profile.tsx | The Chat center's thread and customer sidebar (`StandaloneConversation`), plus block and edit |
| components/contact-page-header.tsx | App header of the profile. Its breadcrumb goes back to the list with its search, filters and page |
| hooks/ | `use-contact-list` (filters and page live in the URL), `use-list-href` (the link back to that view), `use-import` (steps of the import) |
| lib/ | Filters, CSV, import rules, form rules, and their tests |
| lib/contacts-store.ts | Mock only: this session's changes, lost on refresh |
| services/ | Mock API. The only files that read `data/`; swap them for the real calls |

## Rules
- A phone belongs to one contact (MOD-02). Import matches on the phone, so a row without a valid phone is not imported.
- An empty cell in an imported file never empties a field of an existing contact.
- Exported cells that Excel would run as a formula get an apostrophe; import takes it off again.
- The number stays blocked after its contact is deleted.
- Merge (7.4) is not built: its menu item is disabled and says "Soon".

## For the backend
- `access` only decides what the screens show. The server must check every call: delete, import and export are Owner / Admin; block and unblock are Owner / Admin / Supervisor. It also applies the organization and the Own / Team / All scope.
- Validate again on the server: phone format, phone already taken, field lengths, and every imported row.
- Filters and pages run in the browser on mock data. With the API they go to the server; only `use-contact-list` changes.
- Import and export become server jobs for large files. A temporary block ends on the server at `expiresAt`.
