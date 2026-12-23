import type { Channel } from "@/features/chat-center";

export const stages = [
  "new",
  "salesLead",
  "qualified",
  "proposal",
  "activation",
  "activeCustomer",
  "returning",
  "priority",
] as const;
export type Stage = (typeof stages)[number];

export interface ContactRecord {
  id: string;
  name: string;
  role: string;
  company: string;
  /** E.164. null = reached only by email or a social account. */
  phone: string | null;
  email: string;
  address: string;
  stage: Stage;
  tags: string[];
  creator: string;
  createdAt: string;
  segment: string;
  /** Linked accounts besides the phone line (which comes from `phone`). */
  accounts: Partial<Record<Exclude<Channel, "call">, string>>;
  interactions: number;
  /** Missing = the customer has not contacted the team yet. */
  conversationId?: string;
}

export const blockReasons = ["spam", "abusive", "wrongNumber", "other"] as const;
export type BlockReason = (typeof blockReasons)[number];
export type OnCall = "reject" | "message";

export interface BlockRecord {
  id: string;
  /** null = a number that isn't a contact. */
  contactId: string | null;
  phone: string | null;
  reason: BlockReason;
  /** What the caller hears. Messages are always saved but not routed. */
  onCall: OnCall;
  blockedBy: string;
  blockedAt: string;
  /** null = until someone unblocks it. */
  expiresAt: string | null;
}

/** What the signed-in user may do (docs/08_permissions_matrix.md). The server checks it again. */
export interface ContactsAccess {
  view: boolean;
  /** Owner, Admin, Supervisor. */
  block: boolean;
  /** Owner, Admin. */
  delete: boolean;
  /** Import and export: Owner, Admin. */
  transfer: boolean;
}

export interface ContactsData {
  access: ContactsAccess;
  contacts: ContactRecord[];
  blocks: BlockRecord[];
  /** The organization's time zone. */
  timeZone: string;
}

/** What the add / edit dialog and the CSV import send. */
export interface ContactInput {
  name: string;
  phone: string | null;
  email: string;
  company: string;
  role: string;
  address: string;
  stage: Stage;
  tags: string[];
}

export interface BlockInput {
  /** Set when blocking from a contact; a typed number is matched by the server. */
  contactId: string | null;
  phone: string | null;
  reason: BlockReason;
  onCall: OnCall;
  /** null = forever. */
  days: number | null;
}

export type SaveResult =
  { ok: true; contact: ContactRecord } | { ok: false; reason: "phoneTaken"; owner: ContactRecord };

export type BlockResult =
  { ok: true; block: BlockRecord } | { ok: false; reason: "alreadyBlocked" };
