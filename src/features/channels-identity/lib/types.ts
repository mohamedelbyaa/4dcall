// Channels & identity types (MOD-02). Screens depend only on these; the mock behind
// services/ is replaced by the API client later.

export type ChannelKind =
  "voice" | "whatsapp" | "instagram" | "messenger" | "email" | "livechat" | "sms" | "telegram";

/** later = on the roadmap, can't be connected yet. */
export type ChannelStatus = "healthy" | "expiring" | "notConnected" | "later";

/** The line under a connected channel's name. */
export type ChannelDetail =
  | { key: "voice"; numbers: number; flows: number; uptime: number }
  | { key: "whatsapp"; numbers: number; templates: number }
  | { key: "tokenExpires"; handle: string; days: number }
  | { key: "connectedAs"; name: string };

export interface HubChannel {
  kind: ChannelKind;
  status: ChannelStatus;
  /** Only for connected channels. */
  detail?: ChannelDetail;
  /** The connect form exists for this channel. */
  connectable: boolean;
  /** Known values when reconnecting. Never includes the token. */
  saved?: { name: string; pageId: string };
}

/** What the signed-in user may do here (08_permissions_matrix). Decided on the server. */
export type ChannelAccess = "manage" | "view" | "none";

export interface ChannelStats {
  interactionsToday: number;
  /** Share of contacts linked to a phone number, 0–100. */
  identityCoverage: number;
  incidents: { count: number; last: { kind: ChannelKind; daysAgo: number } | null };
}

export type ChannelHubData =
  { access: "none" } | { access: "manage" | "view"; channels: HubChannel[]; stats: ChannelStats };

export interface ConnectInput {
  name: string;
  pageId: string;
  token: string;
}

export interface ConnectSuccess {
  ok: true;
  /** The page as the platform names it. */
  pageName: string;
  team: string;
}

export interface ConnectFailure {
  ok: false;
  reason: "tokenRejected" | "network";
  /** ISO date, when the platform says the token expired. */
  expiredOn?: string;
}

export type ConnectResult = ConnectSuccess | ConnectFailure;

/** Customer channels an agent can link to a contact. */
export type LinkableChannel = "call" | "whatsapp" | "instagram" | "messenger";

/** A customer's account on a channel, with the conversation it already has. */
export interface LinkedAccount {
  id: string;
  name: string;
  initials: string;
  /** How the customer appears on the channel, e.g. "@noura". */
  handle: string;
  conversationCount: number;
  /** Messages that move into the contact's thread (all from yesterday in the mock). */
  messages: { id: string; kind: "in" | "out"; text: string; time: string }[];
}

export type LinkResult =
  | { status: "linked"; account: LinkedAccount }
  /** An identity belongs to one contact at a time (MOD-02 §7). */
  | { status: "taken"; account: LinkedAccount; contactName: string }
  | { status: "notFound" }
  | { status: "network" };
