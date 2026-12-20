// Chat center types: contacts (customer) and conversations.
export type Channel = "call" | "whatsapp" | "instagram" | "messenger";

export interface Contact {
  initials: string;
  name: string;
  role: string;
  company: string;
  phone: string; // E.164
  email: string;
  address: string;
  created: string;
  creator: string;
  access: string;
  segment: string;
  budget: string;
  requirementDate: string;
  tags: string[];
  onlineChannels: Channel[];
  /** Connected address per channel (number or handle). Missing = not connected. */
  handles: Partial<Record<Channel, string>>;
}

export type AvatarTone = "blue" | "sky" | "violet" | "amber";

export interface TeamAvatar {
  initials: string;
  tone: AvatarTone;
}

export interface ContactTicket {
  id: string;
  priority: "high" | "normal";
  title: string;
  /** The ticket linked to the open conversation (highlighted). */
  current?: boolean;
}

export interface InternalChat {
  title: string;
  members: TeamAvatar[];
  unread: number;
  lastAuthor: string;
  lastText: string;
  time: string;
  resolved?: boolean;
}

export interface ContactNote {
  text: string;
  author: TeamAvatar & { name: string };
  ago: string;
  date: string;
  pinned?: boolean;
}

export interface ContactActivity {
  text: string;
  meta: string;
  tone: "brand" | "ai";
}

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
