// Conversation types shared by Chat center, Live, Tickets and any screen that lists conversations.
import type { Channel, Contact } from "@/features/contacts/types";

export type {
  AvatarTone,
  Channel,
  Contact,
  ContactActivity,
  ContactNote,
  ContactTicket,
  InternalChat,
  TeamAvatar,
} from "@/features/contacts/types";

export type ConversationStatus = "open" | "pending" | "resolved";

/** View chips at the top of the list. "ai" = conversations with an AI summary or bot step. */
export type ChannelView = "all" | Channel | "ai";

export type Message =
  | { id: string; kind: "in" | "out"; text: string; channel: Channel; time?: string }
  | {
      id: string;
      kind: "call";
      direction: "in" | "out";
      duration: string; // mm:ss
      progress: number; // 0..1 played
      summary: string;
      time?: string;
    }
  | { id: string; kind: "day"; label: string; labelKey?: "today" | "yesterday" };

/** The channel a message came through (calls are always "call"). Day separators have none. */
export function messageChannel(m: Message): Channel | null {
  if (m.kind === "call") return "call";
  if (m.kind === "day") return null;
  return m.channel;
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

export interface Conversation {
  id: string;
  name: string;
  initials: string;
  company: string;
  preview: string;
  time: string;
  channels: Channel[];
  /** Shown as the first badge when set (e.g. "Voice" for AI voice conversations). */
  ai?: boolean;
  unread: number;
  status: ConversationStatus;
  phone: string;
  ticket?: { id: string; status: string };
  contact: Contact;
  messages: Message[];
}
