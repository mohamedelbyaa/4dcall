import type { Ticket } from "@/features/tickets";
import { search, type SearchData, type SearchResults } from "../lib/search";

// Stand-in for the search API. The real one searches on the server and returns only what this user
// may see; here each module's own read already leaves out the rest.

let loaded: Promise<SearchData & { names: Map<string, string> }> | null = null;

/** The lists are only fetched once someone searches, so they are not part of every page. */
async function load() {
  const [contacts, chat, tickets] = await Promise.all([
    import("@/features/contacts"),
    import("@/features/chat-center"),
    import("@/features/tickets"),
  ]);
  const [people, conversations, work] = await Promise.all([
    contacts.getContacts(),
    chat.getConversations(),
    tickets.getTickets(),
  ]);
  return {
    contacts: people.access.view ? people.contacts : [],
    conversations,
    tickets: work.access === "none" ? [] : work.tickets,
    isDone: (ticket: Ticket) => tickets.isDone(ticket.status),
    names: new Map(
      work.access === "none" ? [] : work.agents.map((a): [string, string] => [a.id, a.name]),
    ),
  };
}

export async function searchAll(query: string, includeClosed: boolean): Promise<SearchResults> {
  loaded ??= load();
  try {
    const { names, ...data } = await loaded;
    return search(data, query, includeClosed, (id) => names.get(id) ?? null);
  } catch (error) {
    // Try again next time instead of keeping the failure.
    loaded = null;
    throw error;
  }
}
