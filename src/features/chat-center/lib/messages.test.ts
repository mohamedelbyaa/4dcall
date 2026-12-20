import { describe, expect, it } from "vitest";
import { filterMessages } from "./filter";
import type { Message } from "./types";

const thread: Message[] = [
  { id: "d1", kind: "day", label: "Yesterday" },
  { id: "1", kind: "in", channel: "instagram", text: "hi" },
  { id: "d2", kind: "day", label: "Today" },
  { id: "2", kind: "in", channel: "whatsapp", text: "hello" },
  { id: "3", kind: "call", direction: "in", duration: "01:00", progress: 0, summary: "s" },
];

describe("filterMessages", () => {
  it("returns everything with no channel", () => {
    expect(filterMessages(thread, null)).toHaveLength(5);
  });

  it("keeps one channel and only the day separators that head it", () => {
    expect(filterMessages(thread, "whatsapp").map((m) => m.id)).toEqual(["d2", "2"]);
    expect(filterMessages(thread, "instagram").map((m) => m.id)).toEqual(["d1", "1"]);
  });

  it("treats call cards as the call channel", () => {
    expect(filterMessages(thread, "call").map((m) => m.id)).toEqual(["d2", "3"]);
  });

  it("returns nothing when the channel has no messages", () => {
    expect(filterMessages(thread, "messenger")).toEqual([]);
  });
});
