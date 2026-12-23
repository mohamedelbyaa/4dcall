# Tickets (MOD-04)

Routes: `/tickets` (6.1), `/tickets/[id]` (6.2). The create dialog (4.2a, 6.3) opens from the list, the
Chat center and the contact profile. Figma Demo, Flow 07: detail 2527:56505, create 2572:184943 (Arabic 2527:56070). Demo has no
design for the list, so it follows the Queues page. The board (6.1b) is 2572:183903.

| Folder | What |
|---|---|
| components/tickets-page.tsx | List or board, search, filters. No view tabs (owner, 22 Dec 2026): the assignee and SLA filters cover them |
| components/ticket-board.tsx, ticket-card.tsx, assignee-filter.tsx | The same tickets as a board (`?layout=board`): drag a card, or use its menu, to change the status |
| components/ticket-detail.tsx, ticket-sidebar.tsx | One ticket: the customer's thread, and SLA clock, fields, customer, notes, activity |
| components/create-ticket-dialog.tsx | The only create form. `requester` = from a conversation, else `requester-field.tsx` picks a contact |
| components/ticket-slots.tsx, customer-tickets.tsx | What this module puts into the Chat center and the contact profile |
| hooks/ | List state in the URL, one ticket and its writes, the SLA time |
| lib/access.ts | Own / Team / All (docs/08_permissions_matrix.md). Used by the UI and the services |
| lib/sla.ts | SLA clock. Mock targets until SLA policies (MOD-13) exist |
| lib/tickets.ts | Filters, board columns, status steps, history |
| services/ | Mock API: `get-tickets.ts` reads (server), `tickets.ts` writes (this browser session only) |

- Imports go one way: tickets → contacts → chat-center. Chat center and Contacts never import this module:
  their routes pass `ticketSlots(await getTickets())` in.
- Mock tickets are built for the time of the request, so every route that calls `getTickets` or `getTicket`
  awaits `connection()` first.
- A customer's tickets are matched by conversation, not by phone.
- To see another role, change `viewer` in `data/mock-data.ts`.

Not built yet: AI suggested title, ticket from selected messages, attachments, ticket settings, actions on several tickets.
