import { phoneMatches } from "@/lib/phone";
import type { Channel, ChannelView, Conversation, ConversationStatus, Message } from "./types";

/** Filters of the conversation list (view chips, search, status). */
export interface ListFilters {
  view: ChannelView;
  query: string;
  channel: "all" | Conversation["channels"][number];
  status: "all" | ConversationStatus;
}

export const emptyFilters: ListFilters = { view: "all", query: "", channel: "all", status: "all" };

export function filterConversations(list: Conversation[], f: ListFilters): Conversation[] {
  const q = f.query.trim().toLowerCase();
  return list.filter((c) => {
    if (f.view === "ai" && !c.ai) return false;
    if (f.view !== "all" && f.view !== "ai" && !c.channels.includes(f.view)) return false;
    if (f.channel !== "all" && !c.channels.includes(f.channel)) return false;
    if (f.status !== "all" && c.status !== f.status) return false;
    if (q) {
      const hay = `${c.name} ${c.company} ${c.preview}`.toLowerCase();
      if (!hay.includes(q) && !phoneMatches(c.phone, q)) return false;
    }
    return true;
  });
}

/** The channel a message came through (calls are always "call"). Day separators have none. */
export function messageChannel(m: Message): Channel | null {
  if (m.kind === "call") return "call";
  if (m.kind === "in" || m.kind === "out") return m.channel;
  // Day separators and team-only items (notes, internal chats) have no channel.
  return null;
}

/**
 * Channel a reply to the customer goes out on (MOD-01 §4.3): the preferred channel if the
 * customer wrote on it, else the one they last wrote on. null = the customer has not written
 * on any text channel, so there is nothing to reply to (a phone call can't carry text).
 */
export function replyChannel(
  messages: Message[],
  preferred: Channel | null = null,
): Channel | null {
  const written = messages.flatMap<Channel>((m) =>
    m.kind === "in" && m.channel !== "call" ? [m.channel] : [],
  );
  if (preferred && written.includes(preferred)) return preferred;
  return written.at(-1) ?? null;
}

/** Keep only one channel's messages, and the day separators that still head a message. */
export function filterMessages(messages: Message[], channel: Channel | null): Message[] {
  if (!channel) return messages;
  const out: Message[] = [];
  let pendingDay: Message | null = null;
  for (const m of messages) {
    if (m.kind === "day") {
      pendingDay = m;
      continue;
    }
    if (messageChannel(m) !== channel) continue;
    if (pendingDay) {
      out.push(pendingDay);
      pendingDay = null;
    }
    out.push(m);
  }
  return out;
}
