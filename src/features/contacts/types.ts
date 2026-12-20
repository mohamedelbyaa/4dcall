// Customer (contact) types shared by Chat center, Contacts and other screens.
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
