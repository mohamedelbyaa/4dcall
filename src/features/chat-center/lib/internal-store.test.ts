import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { currentUserId } from "../data/mock-data";
import { useInternal } from "./internal-store";

const initial = useInternal.getState();

beforeEach(() => {
  vi.useFakeTimers();
  useInternal.setState(initial, true);
});
afterEach(() => vi.useRealTimers());

describe("internal chat members", () => {
  it("adds a mentioned teammate once, with a language-neutral system line", () => {
    const { startChat, sendChatMessage } = useInternal.getState();
    startChat("test", "@Omar Khalid can you check?");
    const chatId = useInternal.getState().chats[0].id;
    sendChatMessage("test", chatId, "@Mona Osman please join");
    sendChatMessage("test", chatId, "@Mona Osman thanks");

    const chat = useInternal.getState().chats[0];
    expect(chat.memberIds).toEqual([currentUserId, "omar-k", "mona"]);
    expect(chat.messages.filter((m) => m.kind === "system")).toEqual([
      expect.objectContaining({
        event: "member-added",
        actorId: currentUserId,
        memberId: "mona",
      }),
    ]);
  });
});

describe("customer replies", () => {
  it("adds the reply at the end of its own conversation only", () => {
    const { sendReply } = useInternal.getState();
    sendReply("c-ali", "On its way", "whatsapp");
    sendReply("c-ali", "Anything else?", "whatsapp");

    const { threads } = useInternal.getState();
    expect(threads["c-ali"].slice(-2)).toEqual([
      expect.objectContaining({ kind: "out", channel: "whatsapp", text: "On its way" }),
      expect.objectContaining({ kind: "out", channel: "whatsapp", text: "Anything else?" }),
    ]);
    expect(threads["c-ali"].length).toBeGreaterThan(2);
    expect(threads["c-mazin"]).toBeUndefined();
  });
});

describe("internal chats per customer", () => {
  it("links a new chat to the conversation it was started from", () => {
    useInternal.getState().startChat("c-noura", "@Huda Zahrani please check the refund");
    const { chats } = useInternal.getState();
    const about = (id: string) => chats.filter((c) => c.conversationId === id).map((c) => c.id);
    expect(about("c-noura")).toEqual([chats[0].id]);
    expect(about("c-ali")).toEqual(["ic-refund", "ic-escalation"]);
    expect(about("c-khalid")).toEqual([]);
  });
});

describe("assignment", () => {
  const omar = { kind: "person", id: "omar-k" } as const;

  it("hands a conversation over with its note, and undoes both", () => {
    const { transfer } = useInternal.getState();
    const before = useInternal.getState();
    const undo = transfer("c-noura", omar, "Wants a refund");
    const after = useInternal.getState();
    expect(after.assignments["c-noura"]).toEqual({ to: omar, transferred: true, following: true });
    expect(after.threads["c-noura"].at(-1)).toMatchObject({ kind: "transfer" });

    undo();
    expect(useInternal.getState().assignments["c-noura"]?.to ?? null).toEqual(
      before.assignments["c-noura"]?.to ?? null,
    );
    expect(useInternal.getState().threads["c-noura"].some((m) => m.kind === "transfer")).toBe(
      false,
    );
  });

  it("keeps who has it when following stops", () => {
    const { transfer, follow } = useInternal.getState();
    transfer("c-noura", omar, "");
    follow("c-noura", false);
    expect(useInternal.getState().assignments["c-noura"]).toMatchObject({
      to: omar,
      following: false,
    });
  });
});
