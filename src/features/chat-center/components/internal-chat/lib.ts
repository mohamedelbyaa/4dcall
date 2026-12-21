import { teammateById } from "../../data/mock-data";
import type { InternalChat, Teammate } from "../../lib/types";

export function chatMembers(chat: InternalChat): Teammate[] {
  return chat.memberIds.map(teammateById).filter((m): m is Teammate => Boolean(m));
}

/** Last text message, for previews ("Mona: Approved. Go ahead."). */
export function lastMessage(chat: InternalChat) {
  const last = [...chat.messages].reverse().find((m) => m.kind === "text");
  if (!last || last.kind !== "text") return null;
  return {
    author: teammateById(last.authorId)?.name.split(" ")[0] ?? "",
    text: last.text,
    time: last.time,
  };
}

export function textCount(chat: InternalChat) {
  return chat.messages.filter((m) => m.kind === "text").length;
}
