import type { ChannelView, Conversation, ConversationStatus } from "./types";

export interface ListFilters {
  view: ChannelView;
  query: string;
  channel: "all" | Conversation["channels"][number];
  status: "all" | ConversationStatus;
}

export function filterConversations(list: Conversation[], f: ListFilters): Conversation[] {
  const q = f.query.trim().toLowerCase();
  return list.filter((c) => {
    if (f.view === "ai" && !c.ai) return false;
    if (f.view !== "all" && f.view !== "ai" && !c.channels.includes(f.view)) return false;
    if (f.channel !== "all" && !c.channels.includes(f.channel)) return false;
    if (f.status !== "all" && c.status !== f.status) return false;
    if (q) {
      const hay = `${c.name} ${c.company} ${c.preview} ${c.phone}`.toLowerCase();
      if (!hay.includes(q) && !c.phone.includes(q.replace(/\D/g, "") || "\u0000")) return false;
    }
    return true;
  });
}
