import type { LinkedAccount } from "@/features/channels-identity";
import type { Channel, Conversation, Message } from "./types";

/** A customer account linked to a conversation's contact (MOD-02, 4.4). */
export interface AccountLink {
  channel: Channel;
  account: LinkedAccount;
}

const prefix = (accountId: string) => `linked-${accountId}-`;

/**
 * Moves the account's messages into the thread, in time order. Mock: they are all from
 * yesterday, so a "Yesterday" separator is added when the thread has none. With the API,
 * the server returns the merged thread.
 */
export function mergeAccount(thread: Message[], { channel, account }: AccountLink): Message[] {
  if (account.messages.length === 0) return thread;
  const moved = account.messages.map<Message>((m) => ({
    ...m,
    id: prefix(account.id) + m.id,
    channel,
  }));
  const isDay = (key: "today" | "yesterday") => (m: Message) =>
    m.kind === "day" && m.labelKey === key;
  const start = thread.findIndex(isDay("yesterday"));

  if (start === -1) {
    const today = thread.findIndex(isDay("today"));
    const at = today === -1 ? thread.length : today;
    const day: Message = {
      id: `${prefix(account.id)}day`,
      kind: "day",
      label: "Yesterday",
      labelKey: "yesterday",
    };
    return [...thread.slice(0, at), day, ...moved, ...thread.slice(at)];
  }

  const next = thread.findIndex((m, i) => i > start && m.kind === "day");
  const end = next === -1 ? thread.length : next;
  const merged = thread.slice(start + 1, end);
  for (const m of moved) {
    const at = merged.findIndex((x) => timeOf(x) > timeOf(m));
    merged.splice(at === -1 ? merged.length : at, 0, m);
  }
  return [...thread.slice(0, start + 1), ...merged, ...thread.slice(end)];
}

/** Undo: takes out only what mergeAccount added. */
export function removeAccount(thread: Message[], accountId: string): Message[] {
  return thread.filter((m) => !m.id.startsWith(prefix(accountId)));
}

/** The conversation with its newly linked channels on the contact, the list badges and the filters. */
export function withLinks(conversation: Conversation, links: AccountLink[] = []): Conversation {
  if (links.length === 0) return conversation;
  const add = (channels: Channel[]) => [...new Set([...channels, ...links.map((l) => l.channel)])];
  const { contact } = conversation;
  return {
    ...conversation,
    channels: add(conversation.channels),
    contact: {
      ...contact,
      onlineChannels: add(contact.onlineChannels),
      handles: {
        ...contact.handles,
        ...Object.fromEntries(links.map((l) => [l.channel, l.account.handle])),
      },
    },
  };
}

/** "HH:mm" sorts as text. Items without a time stay before timed ones. */
const timeOf = (m: Message) => ("time" in m && m.time) || "";
