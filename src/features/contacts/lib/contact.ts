import type { Channel } from "@/features/chat-center";
import type { ContactRecord } from "./types";

export const channels: Channel[] = ["call", "whatsapp", "instagram", "messenger"];

/** The contact's address on each channel. The phone line is the contact's own number. */
export function handlesOf(c: ContactRecord): Partial<Record<Channel, string>> {
  return { ...(c.phone && { call: c.phone }), ...c.accounts };
}
