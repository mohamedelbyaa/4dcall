import { beforeEach, describe, expect, it } from "vitest";
import { agents, queues } from "../data/queues";
import { getQueue, getQueues } from "../services/get-queues";
import { addAgents, createQueue, updateQueues } from "../services/queues";
import {
  addMembers,
  filterQueues,
  memberRows,
  queueStats,
  queueStatusOf,
  strategies,
  type QueueFilters,
} from "./queues";
import { noVoiceEdits, useVoiceStore } from "./voice-store";

const none: QueueFilters = { q: "", team: null, channel: null, status: null, strategy: null };
const find = (patch: Partial<QueueFilters>) =>
  filterQueues(queues, { ...none, ...patch }).map((q) => q.id);

beforeEach(() => useVoiceStore.setState(noVoiceEdits));

describe("queues", () => {
  it("offers only the two P1 strategies (DEC-RT-003)", () => {
    expect(strategies).toEqual(["ringAll", "roundRobin"]);
  });

  it("filters, with the most people waiting first", () => {
    expect(find({})[0]).toBe("billing");
    expect(find({ team: "Care", channel: "webchat" })).toEqual(["web-chat"]);
    expect(find({ status: "understaffed" })).toEqual(["billing"]);
    expect(find({ q: "SALES", strategy: "ringAll" })).toEqual(["sales-voice"]);
  });

  it("counts an agent in several queues once, and names the short queues", () => {
    const stats = queueStats(queues);
    expect(stats.agents).toBe(agents.length);
    expect(stats).toMatchObject({ total: 7, teams: 5, waiting: 11, longestWait: 252 });
    expect(stats.short.map((q) => q.id)).toEqual(["billing", "web-chat"]);
  });

  it("is understaffed with nobody in it, and paused above all", () => {
    expect(queueStatusOf({ ...queues[0], members: [] })).toBe("understaffed");
    expect(queueStatusOf({ ...queues[0], members: [], paused: true })).toBe("paused");
  });

  it("sorts members by priority and adds each agent once", () => {
    const rows = memberRows(queues[0].members, agents);
    expect(rows.map((r) => r.priority)).toEqual(rows.map((r) => r.priority).sort());
    const added = addMembers(queues[0].members, ["ag-nora", "ag-majed"]);
    expect(added).toHaveLength(queues[0].members.length + 1);
    expect(added.at(-1)).toEqual({ agentId: "ag-majed", priority: "2" });
  });
});

describe("queues service", () => {
  it("gives a supervisor their team's queues, and only the names of the others", async () => {
    const list = await getQueues("members");
    expect(list.access !== "none" && list.queues.map((q) => q.team)).toEqual(["Care", "Care"]);
    expect(list).toMatchObject({ serviceLevel: 91 });
    expect(await getQueues("manage")).toMatchObject({ serviceLevel: 92 });
    const other = await getQueue("billing", "members");
    expect(other).toMatchObject({ queue: null });
    expect(other.access !== "none" && Object.keys(other.names[0])).toEqual(["id", "name"]);
    expect(await getQueues("none")).toEqual({ access: "none" });
    expect(await getQueue("billing", "none")).toEqual({ access: "none", id: "billing" });
  });

  it("creates a queue once per name", async () => {
    const input = {
      name: "Returns",
      team: "Care",
      channels: ["voice" as const],
      strategy: "ringAll" as const,
      overflow: "voicemail",
    };
    expect(await createQueue(input)).toMatchObject({ ok: true, queue: { members: [] } });
    expect(await createQueue({ ...input, name: " returns " })).toEqual({
      ok: false,
      reason: "nameTaken",
    });
  });

  it("never lets a queue overflow to itself", async () => {
    await updateQueues(["support-ar", "billing"], { rules: { overflow: "billing" } });
    const saved = useVoiceStore.getState().queues;
    expect(saved["support-ar"].rules.overflow).toBe("billing");
    expect(saved.billing.rules.overflow).toBe("voicemail");
    await addAgents(["billing"], ["ag-majed"]);
    expect(useVoiceStore.getState().queues.billing.members).toHaveLength(5);
  });
});
