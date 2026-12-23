import { describe, expect, it } from "vitest";
import { conversations } from "../data/mock-data";
import { filterConversations, emptyFilters } from "./filter";
import { mergeAccount, removeAccount, withLinks, type AccountLink } from "./linked-accounts";
import type { Message } from "./types";

const link: AccountLink = {
  channel: "messenger",
  account: {
    id: "x",
    name: "N",
    initials: "N",
    handle: "@n",
    conversationCount: 1,
    messages: [
      { id: "1", kind: "in", text: "a", time: "10:00" },
      { id: "2", kind: "out", text: "b", time: "12:00" },
    ],
  },
};
const today: Message[] = [
  { id: "d", kind: "day", label: "Today", labelKey: "today" },
  { id: "t", kind: "in", channel: "call", text: "hi" },
];
const ids = (thread: Message[]) => thread.map((m) => m.id);

describe("mergeAccount", () => {
  it("adds a Yesterday block before today when there is none", () => {
    expect(ids(mergeAccount(today, link))).toEqual([
      "linked-x-day",
      "linked-x-1",
      "linked-x-2",
      "d",
      "t",
    ]);
  });

  it("puts the messages in time order inside an existing Yesterday block", () => {
    const thread: Message[] = [
      { id: "y", kind: "day", label: "Yesterday", labelKey: "yesterday" },
      { id: "y1", kind: "in", channel: "whatsapp", text: "x", time: "11:00" },
      ...today,
    ];
    const merged = mergeAccount(thread, link);
    expect(ids(merged)).toEqual(["y", "linked-x-1", "y1", "linked-x-2", "d", "t"]);
    expect(removeAccount(merged, "x")).toEqual(thread);
  });

  it("is fully undone by removeAccount", () => {
    expect(removeAccount(mergeAccount(today, link), "x")).toEqual(today);
  });
});

describe("withLinks", () => {
  it("adds the channel to the contact and to the list filter, without changing the source", () => {
    const noura = conversations.find((c) => c.id === "c-noura")!;
    const linked = withLinks(noura, [link]);
    expect(linked.contact.handles.messenger).toBe("@n");
    expect(filterConversations([linked], { ...emptyFilters, view: "messenger" })).toHaveLength(1);
    expect(noura.contact.handles.messenger).toBeUndefined();
  });
});
