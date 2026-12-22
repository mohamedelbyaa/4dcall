import { conversations } from "../data/mock-data";
import type { Conversation } from "../lib/types";

/** Stand-in for the conversations API: one contact has one conversation (MOD-01). */
export async function getConversation(id: string): Promise<Conversation | null> {
  return conversations.find((c) => c.id === id) ?? null;
}
