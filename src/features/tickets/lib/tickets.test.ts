import { describe, expect, it } from "vitest";
import { assignable, canEdit, canView } from "./access";
import { roughTime, slaOf } from "./sla";
import {
  changeTicket,
  filterTickets,
  moveTargets,
  newTicket,
  NOBODY,
  nextStatuses,
  replied,
  teamKey,
  withNote,
  type TicketFilters,
} from "./tickets";
import type { TicketAgent, TicketInput, TicketViewer } from "./types";

const HOUR = 3_600_000;
const start = Date.parse("2026-12-20T08:00:00Z");
const at = (hours: number) => ({ by: "Sara", now: start + hours * HOUR });
const agents: TicketAgent[] = [
  { id: "sara", name: "Sara", team: "Support" },
  { id: "omar", name: "Omar", team: "Billing" },
];
const categories = [{ id: "billing", name: "Billing", team: "Billing" }];
const input: TicketInput = {
  subject: "Refund",
  description: "",
  requester: {
    conversationId: "c-1",
    name: "Ali",
    company: "Nafeth",
    role: "",
    phone: null,
    email: "",
    channels: ["whatsapp"],
  },
  source: "standalone",
  channel: "whatsapp",
  status: "new",
  priority: "normal",
  categoryId: "billing",
  assigneeId: null,
};
const make = (id = "INC-1", patch: Partial<TicketInput> = {}, hours = 0) =>
  newTicket(id, { ...input, ...patch }, { agents, categories }, at(hours));
const user = (role: TicketViewer["role"], id = "sara", team = "Support"): TicketViewer => ({
  id,
  name: id,
  team,
  role,
});

describe("SLA clock", () => {
  it("runs for the first response, then for the resolution", () => {
    const t = make();
    expect(slaOf(t, start + HOUR)).toMatchObject({
      target: "firstResponse",
      state: "onTrack",
      left: 3 * HOUR,
      percent: 75,
    });
    expect(slaOf(replied(t, at(1)), start + HOUR)).toMatchObject({
      target: "resolution",
      left: 23 * HOUR,
    });
  });

  it("warns when 80% of the time is used, and is overdue after it", () => {
    const t = make();
    expect(slaOf(t, start + 3.1 * HOUR).state).toBe("onTrack");
    expect(slaOf(t, start + 3.2 * HOUR).state).toBe("atRisk");
    expect(slaOf(t, start + 5 * HOUR)).toMatchObject({
      state: "overdue",
      left: -HOUR,
      percent: 0,
    });
  });

  it("stops while waiting on the customer and gives the time back", () => {
    const answered = replied(make(), at(1));
    const waiting = changeTicket(answered, { status: "waiting" }, agents, at(2));
    expect(slaOf(waiting, start + 50 * HOUR)).toMatchObject({ state: "paused", left: 22 * HOUR });
    const back = changeTicket(waiting, { status: "inProgress" }, agents, at(12));
    expect(slaOf(back, start + 12 * HOUR)).toMatchObject({ state: "onTrack", left: 22 * HOUR });
  });

  it("is met or missed at the moment of the resolution, and goes on after reopening", () => {
    const answered = replied(make(), at(1));
    const resolved = changeTicket(answered, { status: "resolved" }, agents, at(4));
    expect(slaOf(resolved, start + 90 * HOUR).state).toBe("met");
    const closed = changeTicket(resolved, { status: "closed" }, agents, at(30));
    expect(slaOf(closed, start + 90 * HOUR).state).toBe("met");
    const reopened = changeTicket(closed, { status: "open" }, agents, at(30));
    expect(slaOf(reopened, start + 30 * HOUR)).toMatchObject({
      state: "onTrack",
      left: 20 * HOUR,
    });
    const late = changeTicket(answered, { status: "resolved" }, agents, at(25));
    expect(slaOf(late, start + 90 * HOUR).state).toBe("missed");
  });

  it("follows the priority", () => {
    const urgent = changeTicket(make(), { priority: "urgent" }, agents, at(0));
    expect(slaOf(urgent, start).left).toBe(HOUR);
    expect(changeTicket(urgent, { priority: "normal" }, agents, at(0))).toMatchObject({
      firstResponseDue: make().firstResponseDue,
      resolutionDue: make().resolutionDue,
    });
  });

  it("rounds to a readable unit", () => {
    expect(roughTime(0)).toEqual({ unit: "minutes", count: 1 });
    expect(roughTime(-35 * 60_000)).toEqual({ unit: "minutes", count: 35 });
    expect(roughTime(3.6 * HOUR)).toEqual({ unit: "hours", count: 4 });
    expect(roughTime(72 * HOUR)).toEqual({ unit: "days", count: 3 });
  });
});

describe("access", () => {
  const mine = make("INC-1", { assigneeId: "sara" });
  const team = { ...mine, assigneeId: null };
  const other = make("INC-2", { assigneeId: "omar" });

  it("follows Own / Team / All", () => {
    const sees = (role: TicketViewer["role"]) =>
      [mine, team, other].map((t) => canView(user(role), t));
    const edits = (role: TicketViewer["role"]) =>
      [mine, team, other].map((t) => canEdit(user(role), t));
    expect(sees("agent")).toEqual([true, true, false]);
    expect(edits("agent")).toEqual([true, false, false]);
    expect(sees("supervisor")).toEqual([true, true, false]);
    expect(edits("supervisor")).toEqual([true, true, false]);
    expect(sees("admin")).toEqual([true, true, true]);
    expect(edits("admin")).toEqual([true, true, true]);
  });

  it("lets only an admin assign outside their team", () => {
    expect(assignable(user("admin"), agents)).toHaveLength(2);
    expect(assignable(user("supervisor"), agents).map((a) => a.id)).toEqual(["sara"]);
  });
});

describe("rules", () => {
  it("sends a new ticket to the assignee's team, else to the category's", () => {
    expect(make().team).toBe("Billing");
    expect(make("INC-1", { assigneeId: "sara" }).team).toBe("Support");
    const moved = changeTicket(make(), { assigneeId: "sara" }, agents, at(1));
    expect(moved).toMatchObject({ team: "Support", assigneeId: "sara" });
    expect(changeTicket(moved, { assigneeId: null }, agents, at(1)).team).toBe("Support");
  });

  it("writes every change and note down", () => {
    const t = withNote(replied(make(), at(1)), "Call him", at(2));
    expect(t.status).toBe("open");
    expect(t.events.map((e) => e.kind)).toEqual(["replied", "created"]);
    expect(t.notes[0]).toMatchObject({ text: "Call him", by: "Sara" });
    expect(t.updatedAt).toBe(new Date(at(2).now).toISOString());
  });

  it("never goes back to new, and only reopens a closed ticket", () => {
    expect(nextStatuses("open")).not.toContain("new");
    expect(nextStatuses("closed")).toEqual(["closed", "open"]);
    expect(moveTargets("closed")).toEqual(["open"]);
    expect(moveTargets("open")).toEqual(["inProgress", "waiting", "done"]);
  });

  it("filters, with the next due ticket first and finished ones last", () => {
    const later = make("INC-3", {}, 2);
    const done = changeTicket(make("INC-1"), { status: "resolved" }, agents, at(1));
    const first = make("INC-2", { subject: "Delivery", priority: "urgent" });
    const none = { q: "", status: null, priority: null, category: null, assignee: null, sla: null };
    const ids = (f: Partial<TicketFilters>) =>
      filterTickets([done, later, first], { ...none, ...f }, start).map((t) => t.id);
    expect(ids({})).toEqual(["INC-2", "INC-3", "INC-1"]);
    expect(ids({ q: "deliv" })).toEqual(["INC-2"]);
    expect(ids({ q: "inc-3" })).toEqual(["INC-3"]);
    expect(ids({ priority: "urgent" })).toEqual(["INC-2"]);
    expect(ids({ assignee: NOBODY })).toHaveLength(3);
    expect(ids({ assignee: "sara" })).toEqual([]);
    expect(ids({ assignee: teamKey("Billing") })).toHaveLength(3);
    expect(ids({ assignee: teamKey("Support") })).toEqual([]);
    expect(ids({ sla: "overdue" })).toEqual([]);
    expect(
      filterTickets([done, later, first], { ...none, sla: "overdue" }, start + 5 * HOUR),
    ).toEqual([first]);
  });
});
