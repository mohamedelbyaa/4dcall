import { describe, expect, it } from "vitest";
import { callFlows, flowRefs } from "../data/flows";
import { numbers } from "../data/numbers";
import { CARD, layoutFlow } from "./flow-layout";
import type { NodeType } from "./flow-nodes";
import {
  canPlace,
  connect,
  createNode,
  exitGroups,
  exitsOf,
  filterFlows,
  flowStatusOf,
  hasErrors,
  insertNode,
  moveNode,
  nextVersion,
  patchNode,
  publicFlow,
  refsFor,
  removeNode,
  slotAfter,
  validateFlow,
  type FlowNode,
  type FlowRow,
} from "./flows";

const refs = refsFor("new", callFlows, flowRefs);
const ready: Partial<Record<NodeType, Record<string, string>>> = {
  team: { team: "Care" },
  queue: { queue: "billing" },
  voicemail: { greeting: "au-calm", deliverTo: "Care" },
  audio: { text: "Hello" },
  condition: { value: "VIP" },
  ivr: { prompt: "au-calm" },
  message: { template: "missed_call_ar" },
};
const step = (id: string, type: NodeType, next: Record<string, string> = {}): FlowNode => {
  const node = createNode(type, id);
  return { ...node, settings: { ...node.settings, ...ready[type] }, next };
};
const start = (next?: string) => step("start", "start", next ? { next } : {});
const at = (from: string, ...exits: string[]) => ({ from, exits });
const get = (nodes: FlowNode[], id: string) => nodes.find((n) => n.id === id)!;
const kinds = (nodes: FlowNode[], hasNumber = true) =>
  validateFlow(nodes, { refs, hasNumber }).map((i) => `${i.level}:${i.nodeId}:${i.kind}`);

describe("editing a flow", () => {
  it("puts a step between two others, on its main path", () => {
    const nodes = insertNode(
      [start("q"), step("q", "queue")],
      step("a", "audio"),
      at("start", "next"),
    );
    expect(get(nodes, "start").next).toEqual({ next: "a" });
    expect(get(nodes, "a").next).toEqual({ completed: "q" });
  });

  it("puts a step on every exit that shares a line", () => {
    const team = step("t", "team", { noAnswer: "v", unavailable: "v" });
    expect(exitGroups(team).map((g) => g.exits)).toEqual([
      ["afterCall"],
      ["noAnswer", "unavailable"],
    ]);
    const nodes = insertNode(
      [start("t"), team, step("v", "voicemail")],
      step("a", "audio"),
      at("t", "noAnswer", "unavailable"),
    );
    expect(get(nodes, "t").next).toEqual({ noAnswer: "a", unavailable: "a" });
    expect(get(nodes, "a").next).toEqual({ completed: "v" });
  });

  it("joins the ends when a step is taken out", () => {
    const { nodes, lost } = removeNode(
      [start("a"), step("a", "audio", { completed: "q" }), step("q", "queue")],
      "a",
    );
    expect(lost).toEqual([]);
    expect(get(nodes, "start").next).toEqual({ next: "q" });
  });

  it("takes the steps of the other paths along, and says which", () => {
    const { nodes, lost } = removeNode(
      [
        start("c"),
        step("c", "condition", { yes: "t", no: "a" }),
        step("t", "team", { noAnswer: "v" }),
        step("a", "audio", { completed: "v" }),
        step("v", "voicemail"),
      ],
      "c",
    );
    // The voicemail stays: the team still leads to it.
    expect(lost).toEqual(["a"]);
    expect(nodes.map((n) => n.id)).toEqual(["start", "t", "v"]);
  });

  it("never removes the incoming call, and survives removing a step that loops to itself", () => {
    const nodes = [start("a"), step("a", "audio", { completed: "a" })];
    expect(removeNode(nodes, "start").nodes).toBe(nodes);
    expect(removeNode(nodes, "a").nodes).toEqual([start()]);
  });

  it("moves a step, but not one that would lose its paths", () => {
    const nodes = [
      start("a"),
      step("a", "audio", { completed: "t" }),
      step("t", "team", { noAnswer: "v" }),
      step("v", "voicemail"),
    ];
    const moved = moveNode(nodes, "a", at("t", "noAnswer"))!;
    expect(get(moved, "start").next).toEqual({ next: "t" });
    expect(get(moved, "t").next).toEqual({ noAnswer: "a" });
    expect(get(moved, "a").next).toEqual({ completed: "v" });
    expect(moveNode(nodes, "a", at("a", "completed"))).toBeNull();
    expect(moveNode(nodes, "start", at("t", "noAnswer"))).toBeNull();

    const branch = [
      start("c"),
      step("c", "condition", { yes: "t", no: "a" }),
      step("t", "team"),
      step("a", "audio"),
    ];
    expect(moveNode(branch, "c", at("t", "noAnswer"))).toBeNull();
  });

  it("drops the path of a key or an exit that is gone", () => {
    const menu: FlowNode = {
      ...step("m", "ivr", { "key:1": "t", "key:2": "t" }),
      keys: [
        { key: "1", label: "Sales" },
        { key: "2", label: "Support" },
      ],
    };
    const nodes = patchNode([start("m"), menu, step("t", "team")], "m", {
      keys: [{ key: "2", label: "Support" }],
    });
    expect(get(nodes, "m").next).toEqual({ "key:2": "t" });

    const hours = step("h", "workingHours");
    expect(exitsOf(hours)).toEqual(["open", "closed"]);
    expect(exitsOf({ ...hours, settings: { holidaysClosed: "off" } })).toContain("holiday");
  });

  it("only offers steps that fit the place", () => {
    const nodes = [start("t"), step("t", "team", { noAnswer: "v" }), step("v", "voicemail")];
    expect(canPlace(nodes, "team", at("t", "afterCall"))).toBe(false);
    expect(canPlace(nodes, "message", at("t", "afterCall"))).toBe(true);
    expect(canPlace(nodes, "condition", at("v", "recorded"))).toBe(false);
    // Nothing can follow a step that ends the call.
    expect(canPlace(nodes, "end", at("t", "noAnswer"))).toBe(false);
    expect(canPlace(nodes, "end", at("t", "unavailable"))).toBe(true);
    expect(slotAfter(nodes, get(nodes, "start"), "audio")).toEqual(at("start", "next"));
    expect(slotAfter([step("e", "end")], step("e", "end"), "audio")).toBeNull();
    // Voicemail can't follow a finished call, so it takes the first path where the call still runs.
    const queue = [start("q"), step("q", "queue")];
    expect(slotAfter(queue, queue[1], "condition")).toEqual(at("q", "afterCall"));
    expect(slotAfter(queue, queue[1], "voicemail")).toEqual(at("q", "timeout"));
  });
});

describe("checks before publishing", () => {
  it("accepts a complete flow", () => {
    const nodes = [
      start("t"),
      step("t", "team", { noAnswer: "v", unavailable: "v" }),
      step("v", "voicemail"),
    ];
    expect(kinds(nodes)).toEqual([]);
    expect(kinds(nodes, false)).toEqual(["info:start:noNumber"]);
  });

  it("finds an empty flow, a missing field and a step nothing leads to", () => {
    expect(kinds([start()])).toEqual(["error:start:noSteps"]);
    expect(kinds([start("t"), createNode("team", "t")])).toContain("error:t:required");
    expect(kinds([start("e"), step("e", "end"), step("x", "end")])).toEqual([
      "error:x:unreachable",
    ]);
  });

  it("only warns when an exit hangs up on the caller", () => {
    const issues = validateFlow([start("t"), step("t", "team")], { refs, hasNumber: true });
    expect(issues).toEqual([
      { level: "warning", nodeId: "t", kind: "hangsUp", exits: ["noAnswer", "unavailable"] },
    ]);
    expect(hasErrors(issues)).toBe(false);
  });

  it("stops a key that goes nowhere and a menu without keys", () => {
    expect(kinds([start("m"), step("m", "ivr")])).toContain("error:m:openKeys");
    expect(kinds([start("m"), { ...step("m", "ivr"), keys: [] }])).toContain("error:m:noKeys");
  });

  it("stops an endless circle unless an IVR menu is part of it", () => {
    const circle = [
      start("a"),
      step("a", "audio", { completed: "b" }),
      step("b", "audio", { completed: "a" }),
    ];
    expect(kinds(circle)).toEqual(["error:a:loop", "error:b:loop"]);
    const menu = [
      start("m"),
      step("m", "ivr", { "key:1": "a", invalid: "a", noInput: "a" }),
      step("a", "audio", { completed: "m" }),
    ];
    expect(kinds(menu)).toEqual([]);
  });

  it("stops a step for a live call after the call has ended", () => {
    expect(
      kinds([start("t"), step("t", "team", { afterCall: "q" }), step("q", "queue")]),
    ).toContain("error:q:wrongPhase");
  });

  it("checks phone numbers, digits, deleted records and unapproved templates", () => {
    const one = (type: NodeType, settings: Record<string, string>) => {
      const node = step("x", type);
      return kinds([start("x"), { ...node, settings: { ...node.settings, ...settings } }]);
    };
    expect(one("forward", { phone: "05" })).toContain("error:x:phone");
    expect(one("forward", { phone: "0551234567" })).not.toContain("error:x:phone");
    expect(one("collect", { prompt: "au-calm", saveAs: "a", minDigits: "12" })).toContain(
      "error:x:digits",
    );
    expect(one("queue", { queue: "deleted" })).toContain("error:x:gone");
    expect(one("message", { template: "call_summary_ar" })).toContain("warning:x:pending");
  });

  it("offers no transfer to the flow itself or to a draft", () => {
    const ids = refsFor("fl-main", callFlows, flowRefs).flows.map((f) => f.id);
    expect(ids).not.toContain("fl-main");
    expect(ids).not.toContain("fl-ramadan");
    expect(ids).toContain("fl-sales");
  });
});

describe("drawing a flow", () => {
  it("gives every step of every flow one card, and no two cards overlap", () => {
    for (const flow of callFlows) {
      const { cards } = layoutFlow(flow.draft);
      expect(cards.map((c) => c.node.id).sort()).toEqual(flow.draft.map((n) => n.id).sort());
      for (const a of cards)
        for (const b of cards)
          if (a !== b && Math.abs(a.y - b.y) < CARD.height)
            expect(Math.abs(a.x - b.x)).toBeGreaterThan(CARD.width);
    }
  });

  it("shows a jump for a shared step, and draws circles and loose steps once", () => {
    const { cards, stubs } = layoutFlow([
      start("a"),
      step("a", "audio", { completed: "b" }),
      step("b", "audio", { completed: "a" }),
      step("x", "audio", { completed: "y" }),
      step("y", "audio", { completed: "x" }),
    ]);
    expect(cards).toHaveLength(5);
    expect(stubs.map((s) => `${s.from}>${s.to}`).sort()).toEqual(["b>a", "y>x"]);
  });
});

describe("the list", () => {
  it("knows drafts, unpublished changes and the next version", () => {
    const status = Object.fromEntries(callFlows.map((f) => [f.id, flowStatusOf(f)]));
    expect(status).toMatchObject({
      "fl-main": "changes",
      "fl-riyadh": "published",
      "fl-ramadan": "draft",
    });
    expect(nextVersion(callFlows[0])).toBe(9);
    expect(nextVersion(callFlows.find((f) => f.id === "fl-ramadan")!)).toBe(1);
  });

  it("only publishes published flows to the numbers page, with who they ring", () => {
    const listed = callFlows.flatMap((f) => publicFlow(f, flowRefs));
    expect(listed).toHaveLength(6);
    expect(listed.find((f) => f.id === "fl-main")?.rings).toBe("Support · AR");
    expect(listed.find((f) => f.id === "fl-hours")?.rings).toBeNull();
    // Every number runs a flow that is published.
    for (const n of numbers) if (n.flowId) expect(listed.map((f) => f.id)).toContain(n.flowId);
  });

  it("filters by name, editor and status, the last edited first", () => {
    const rows = callFlows.map((flow): FlowRow => ({
      id: flow.id,
      flow,
      status: flowStatusOf(flow),
      numbers: [],
      errors: 0,
    }));
    const ids = (q: string, status: FlowRow["status"] | null = null) =>
      filterFlows(rows, { q, status }).map((r) => r.id);
    expect(ids("")[0]).toBe("fl-ramadan");
    expect(ids("branch")).toEqual(["fl-dammam", "fl-riyadh", "fl-jeddah"]);
    expect(ids("salma", "changes")).toEqual(["fl-sales"]);
  });
});

it("connects and disconnects an exit", () => {
  const nodes = [start(), step("e", "end")];
  const on = connect(nodes, at("start", "next"), "e");
  expect(get(on, "start").next).toEqual({ next: "e" });
  expect(get(connect(on, at("start", "next"), null), "start").next).toEqual({});
});
