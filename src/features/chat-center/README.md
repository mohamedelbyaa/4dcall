# Chat center (MOD-01)

Route: `/chat` (screens 4.1–4.3). Figma: "4.1–4.3 Chat center 1 — hi-fi" (2399:55584).

| Folder | What | Figma |
|---|---|---|
| components/chat-center.tsx | The screen: list + the open customer | 2399:55584 |
| components/customer-conversation.tsx | Thread + customer sidebar + internal panels of one customer. Also the contact profile (features/contacts) | 2399:55584 |
| components/linked-conversation.tsx | The thread inside another module's page, with that page's header and sidebar (ticket detail) | 2527:56505 |
| components/conversation-list/ | Left sidebar: views, search, status, rows | Sidebar 2408:78236 |
| components/conversation-thread/ | Middle: header, messages, call card, composer | 2399:55584 |
| components/contact-sidebar/ | Right sidebar: customer, channels, tickets, details, notes… | Sidebar 2406:65508 |
| components/link-channel.tsx | "Add Connection": link account dialog (from channels-identity) + toast with Undo | 689:95429, toast 693:5026 |
| components/message-field.tsx | Text field with @mention and send, shared by the composer and the internal chat panel | 2492:222970 |
| components/internal-notes/ | Flow 05: internal note card + replies, pinned note, @mention picker | IN3 672:21492, picker 672:21465 |
| components/internal-chat/ | Flow 05: chat card in thread, chat panel + chats list over the customer sidebar, reply toast | IC1–IC5 674:20288… |
| services/ | Mock API: getConversation, getTeammates | |
| data/mock-data.ts | Mock conversations, customer data, teammates, internal chats | |
| hooks/ | use-mention-input: text box with the @mention picker | |
| lib/ | Types, list and channel filters, mentions, internal store (zustand), tests | |

Tickets are not in this module: the route passes them in as `TicketSlots` (lib/current-conversation.ts).

## Flow 05 · Internal notes + @mentions
- Composer has three tabs (Reply · Internal note · Internal chat). Colour, hint and send button say where the message goes.
- Amber = Figma status/warning (warning tokens, amber scale in dark). Indigo = indigo/500 of the scale (Figma #6366f1). No new tokens yet: waiting for the owner.
- Internal chat opens as a panel over the customer sidebar (owner choice, 21 Dec 2026).
- Signed-in agent in mock data = Sara Al-Qahtani (like the Demo file).
