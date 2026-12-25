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

export type AvatarTone = "blue" | "sky" | "violet" | "amber" | "emerald";

export interface TeamAvatar {
  initials: string;
  tone: AvatarTone;
}

/** Where a teammate is right now (dot in the mention picker). */
export type PresenceStatus = "available" | "on-call" | "break" | "offline";

/** A member of the team who can be @mentioned or added to an internal chat. */
export interface Teammate extends TeamAvatar {
  id: string;
  name: string;
  status: PresenceStatus;
  /** Team or queue, e.g. "Billing". */
  team: string;
  /** Shown in "Sara added Mona Osman (Supervisor)". */
  role?: string;
}

export type InternalChatMessage =
  | {
      id: string;
      kind: "text";
      authorId: string;
      text: string;
      time: string;
      /** Customer message quoted at the start of the chat. */
      quote?: { label: string; text: string };
    }
  /** System line: someone was added to the chat. The text is translated when shown. */
  | { id: string; kind: "system"; event: "member-added"; actorId: string; memberId: string };

/** Private team chat about one customer (Flow 05, IC1–IC5). Never sent to the customer. */
export interface InternalChat {
  id: string;
  /** The customer conversation this chat is about. */
  conversationId: string;
  title: string;
  memberIds: string[];
  unread: number;
  messages: InternalChatMessage[];
  /** Shown instead of the last message time when the chat has no messages yet. */
  time?: string;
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
  | { id: string; kind: "day"; label: string; labelKey?: "today" | "yesterday" }
  /** Internal note: only the team sees it (Flow 05, IN3). */
  | {
      id: string;
      kind: "note";
      authorId: string;
      text: string;
      time: string;
      replies?: NoteReply[];
      /** Epoch ms until the author can still edit it. */
      editableUntil?: number;
    }
  /** The conversation was handed to someone else, with a note for them (Figma T3). */
  | { id: string; kind: "transfer"; fromId: string; to: Assignee; note: string; time: string }
  /** Message pinned from an internal chat into the thread (IC3). */
  | { id: string; kind: "pinned-note"; authorId: string; text: string }
  /** Card that opens an internal chat (IC1). */
  | { id: string; kind: "internal-chat"; chatId: string };

/** Who has a conversation: a teammate, or a whole team. */
export type Assignee = { kind: "person" | "team"; id: string };

export interface Assignment {
  to: Assignee | null;
  /** This user handed it over: they can still read it and add notes. */
  transferred?: boolean;
  /** Still gets its updates. */
  following?: boolean;
}

/** A team that conversations can be given to. */
export interface AssignTeam {
  id: string;
  name: string;
  /** Conversations nobody took yet. */
  waiting: number;
}

export interface NoteReply {
  id: string;
  authorId: string;
  text: string;
  time: string;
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
  contact: Contact;
  messages: Message[];
}
