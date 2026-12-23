# Channels & identity (MOD-02)

Routes: `/channels` (11.1 hub), `/channels/add` (11.4). Figma Demo file, page "MOD-02".

| Folder | What | Figma |
|---|---|---|
| components/channel-hub/ | Headline numbers, connected and available channels | 627:46144 |
| components/add-channel/ | Every channel that isn't connected yet (admins only) | 627:46299 |
| components/connect-dialog/ | 11.5 Connect channel: empty, connecting, connected, failed | 685:87978, 2048:33340, 2048:33402, 2048:33474 |
| components/link-account/ | 4.4 Link a customer's account. Used by the Chat center | 689:95429, 692:3623, 689:96295 |
| services/ | Mock API. The only files that read `data/`; swap them for the real calls | |
| lib/connections-store.ts | Mock only: channels connected in this browser session (lost on refresh) | |

## Mock behaviour
- Connect: a token that starts with `EAA` works, one that starts with `EAA` and ends with `expired` fails as expired, anything else is rejected. Nothing is sent to Meta.
- Link account: `@nourasaad` and `@khalid.yasser` are free, `@n.alqahtani92` belongs to another contact.

## For the backend
- `getChannelHub()` returns `access` (`manage`, `view`, `none`). The screens only follow it: the server must check the permission on every call.
- The access token is never kept in a store. The server encrypts it and never sends it back in full.
- An account belongs to one contact at a time. The server moves the conversations, writes the audit log, and handles Undo.
