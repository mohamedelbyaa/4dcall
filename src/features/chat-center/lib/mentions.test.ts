import { describe, expect, it } from "vitest";
import {
  activeMentionQuery,
  insertMention,
  matchTeammates,
  mentionedTeammates,
  splitMentions,
} from "./mentions";
import type { Teammate } from "./types";

const team: Teammate[] = [
  {
    id: "sara",
    name: "Sara Al-Qahtani",
    initials: "SA",
    tone: "blue",
    status: "available",
    team: "Support",
  },
  {
    id: "omar-k",
    name: "Omar Khalid",
    initials: "OK",
    tone: "sky",
    status: "available",
    team: "Billing",
  },
  {
    id: "omar-a",
    name: "Omar Alqahtani",
    initials: "OA",
    tone: "emerald",
    status: "on-call",
    team: "Care",
  },
  { id: "mona", name: "Mona Osman", initials: "MO", tone: "violet", status: "break", team: "VIP" },
];

describe("activeMentionQuery", () => {
  it("finds the @query before the caret", () => {
    expect(activeMentionQuery("hi @Om", 6)).toEqual({ start: 3, query: "Om" });
    expect(activeMentionQuery("@", 1)).toEqual({ start: 0, query: "" });
  });

  it("ignores e-mail addresses and closed mentions", () => {
    expect(activeMentionQuery("a@b", 3)).toBeNull();
    expect(activeMentionQuery("@Omar ", 6)).toBeNull();
  });
});

describe("matchTeammates", () => {
  it("matches the start of any word and leaves out the current user", () => {
    expect(matchTeammates(team, "om", "sara").map((m) => m.id)).toEqual(["omar-k", "omar-a"]);
    expect(matchTeammates(team, "osm").map((m) => m.id)).toEqual(["mona"]);
    expect(matchTeammates(team, "", "sara")).toHaveLength(3);
  });
});

describe("insertMention", () => {
  it("replaces the query with the full name and moves the caret after it", () => {
    expect(insertMention("ask @Om now", 4, 7, "Omar Khalid")).toEqual({
      text: "ask @Omar Khalid  now",
      caret: 17,
    });
  });
});

describe("splitMentions", () => {
  it("splits full-name and first-name mentions", () => {
    expect(splitMentions("Ping @Omar Khalid and @Sara.", team)).toEqual([
      { type: "text", value: "Ping " },
      { type: "mention", value: "@Omar Khalid", teammateId: "omar-k" },
      { type: "text", value: " and " },
      { type: "mention", value: "@Sara", teammateId: "sara" },
      { type: "text", value: "." },
    ]);
  });

  it("keeps unknown names and e-mails as text", () => {
    expect(splitMentions("@Ali a@b.com", team)).toEqual([{ type: "text", value: "@Ali a@b.com" }]);
  });

  it("lists mentioned teammates once", () => {
    expect(mentionedTeammates("@Mona hi @Mona Osman", team).map((m) => m.id)).toEqual(["mona"]);
  });
});
