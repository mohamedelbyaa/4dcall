import { describe, expect, it } from "vitest";
import { filterConversations, type ListFilters } from "./filter";
import { conversations } from "../data/mock-data";

const none: ListFilters = { view: "all", query: "", channel: "all", status: "all" };

describe("filterConversations", () => {
  it("returns everything with no filters", () => {
    expect(filterConversations(conversations, none)).toHaveLength(conversations.length);
  });

  it("filters by channel view", () => {
    const wa = filterConversations(conversations, { ...none, view: "whatsapp" });
    expect(wa.map((c) => c.name)).toEqual([
      "Ali Abdul Ghaffar",
      "Ahmad Altaisani",
      "Mazin Ashmawi",
    ]);
  });

  it("filters by status", () => {
    const resolved = filterConversations(conversations, { ...none, status: "resolved" });
    expect(resolved.map((c) => c.name)).toEqual(["Ahmad Altaisani"]);
  });

  it("searches name, company and phone digits", () => {
    expect(filterConversations(conversations, { ...none, query: "mimar" })).toHaveLength(1);
    expect(filterConversations(conversations, { ...none, query: "0123" })[0]?.name).toBe(
      "Khalid Yasser",
    );
    // Local KSA format finds the E.164 number.
    expect(filterConversations(conversations, { ...none, query: "0501234567" })[0]?.name).toBe(
      "Khalid Yasser",
    );
  });
});
