import { conversations } from "../data/mock-data";
import type { Conversation } from "../lib/types";

export async function getConversations(): Promise<Conversation[]> {
  return conversations;
}

/** Stand-in for the conversations API: one contact has one conversation (MOD-01). */
export async function getConversation(id: string): Promise<Conversation | null> {
  return conversations.find((c) => c.id === id) ?? null;
}
