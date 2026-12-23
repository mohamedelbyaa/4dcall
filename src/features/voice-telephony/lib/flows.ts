import { parsePhone } from "@/lib/phone";
import {
  fits,
  nodeDefs,
  phaseAfter,
  type FieldDef,
  type NodeType,
  type Phase,
  type RefKind,
} from "./flow-nodes";
import type { CallFlow, PhoneNumber } from "./numbers";

// Call flows (MOD-03, sitemap 11.8; the list is a tab of AI automation). Everything here is pure:
// screens and services share the same edits and checks. The real API must run the checks again.

export const ivrKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "*", "#"] as const;

export interface IvrKey {
  key: string;
  label: string;
}

export interface FlowNode {
  id: string;
  type: NodeType;
  /** Empty = the name of its type. */
  name: string;
  settings: Record<string, string>;
  /** IVR menu only. */
  keys?: IvrKey[];
  /** Exit → id of the next step. Missing = the call hangs up. */
  next: Record<string, string>;
}

export interface Flow {
  id: string;
  name: string;
  /** What the editor shows. */
  draft: FlowNode[];
  /** What calls run now. null = never published. */
  published: { version: number; nodes: FlowNode[] } | null;
  editedBy: string;
  /** ISO. */
  editedAt: string;
}

export interface FlowRef {
  id: string;
  name: string;
  /** A template WhatsApp has not approved yet. */
  pending?: boolean;
}
export type FlowRefs = Record<RefKind, FlowRef[]>;

/** Owner and Admin only (docs/08). Decided on the server. */
export type FlowsAccess = "manage" | "none";

export type FlowsData =
  | { access: "none" }
  | {
      access: "manage";
      flows: Flow[];
      refs: Omit<FlowRefs, "flows">;
      numbers: PhoneNumber[];
      timeZone: string;
    };

export type SaveFlowResult = { ok: true; flow: Flow } | { ok: false; reason: "nameTaken" };
export type PublishResult = SaveFlowResult | { ok: false; reason: "invalid" };

export const flowStatuses = ["published", "changes", "draft"] as const;
export type FlowStatus = (typeof flowStatuses)[number];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function flowStatusOf(flow: Flow): FlowStatus {
  if (!flow.published) return "draft";
  return same(flow.draft, flow.published.nodes) ? "published" : "changes";
}

/** The version the draft gets when it is published. */
export const nextVersion = (flow: Flow) => (flow.published?.version ?? 0) + 1;

/** What the Phone numbers page needs: published flows only, with who they ring first. */
export function publicFlow(flow: Flow, refs: Pick<FlowRefs, "queues" | "teams">): CallFlow[] {
  if (!flow.published) return [];
  const { nodes } = flow.published;
  const name = (list: FlowRef[], id: string) => list.find((r) => r.id === id)?.name ?? null;
  const step = nodes.find((n) => n.type === "queue" || n.type === "team");
  const rings = !step
    ? null
    : step.type === "queue"
      ? name(refs.queues, step.settings.queue)
      : name(refs.teams, step.settings.team);
  return [{ id: flow.id, name: flow.name, rings }];
}

/** What one flow may point to: it can transfer to every published flow except itself. */
export const refsFor = (id: string, flows: Flow[], refs: Omit<FlowRefs, "flows">): FlowRefs => ({
  ...refs,
  flows: flows
    .filter((f) => f.published && f.id !== id)
    .map(({ id: flowId, name }) => ({ id: flowId, name })),
});

// ---- Steps and exits

export const keyExit = (key: string) => `key:${key}`;

export function exitsOf(node: FlowNode): string[] {
  const { exits } = nodeDefs[node.type];
  if (node.type === "ivr") return [...(node.keys ?? []).map((k) => keyExit(k.key)), ...exits];
  if (node.type === "workingHours" && node.settings.holidaysClosed === "on")
    return exits.filter((e) => e !== "holiday");
  return [...exits];
}

/** The path a new step is put on when none is named. */
export const mainExit = (node: FlowNode): string | null =>
  nodeDefs[node.type].ends ? null : (exitsOf(node)[0] ?? null);

export const fieldsOf = (node: FlowNode): FieldDef[] =>
  nodeDefs[node.type].fields.filter((f) => !f.when || node.settings[f.when.key] === f.when.is);

/** Exits drawn on the canvas: every path of a branch, the main path, and whatever is connected. */
export const drawnExits = (node: FlowNode): string[] =>
  exitsOf(node).filter((exit) => {
    if (node.next[exit]) return true;
    if (node.type === "ivr") return exit.startsWith("key:");
    return nodeDefs[node.type].branches || exit === mainExit(node);
  });

/** Exits of one step that lead to the same place. A new step is put on all of them. */
export interface Slot {
  from: string;
  exits: string[];
}
export type ExitGroup = Slot & { to: string | null };

/** The lines drawn under a step: one for each place it leads to, and one for each open exit. */
export function exitGroups(node: FlowNode): ExitGroup[] {
  const groups: ExitGroup[] = [];
  for (const exit of drawnExits(node)) {
    const to = node.next[exit] ?? null;
    const known = to && groups.find((g) => g.to === to);
    if (known) known.exits.push(exit);
    else groups.push({ from: node.id, exits: [exit], to });
  }
  return groups;
}

export function createNode(type: NodeType, id: string): FlowNode {
  return {
    id,
    type,
    name: "",
    settings: Object.fromEntries(nodeDefs[type].fields.map((f) => [f.key, f.initial ?? ""])),
    ...(type === "ivr" && { keys: [{ key: "1", label: "" }] }),
    next: {},
  };
}

// ---- Edits

/** Drops links that point nowhere: a removed step, an exit that no longer exists. */
function tidy(nodes: FlowNode[]): FlowNode[] {
  const ids = new Set(nodes.map((n) => n.id));
  return nodes.map((n) => {
    const exits = exitsOf(n);
    const next = Object.fromEntries(
      Object.entries(n.next).filter(([exit, to]) => exits.includes(exit) && ids.has(to)),
    );
    return same(next, n.next) ? n : { ...n, next };
  });
}

export const patchNode = (nodes: FlowNode[], id: string, patch: Partial<FlowNode>): FlowNode[] =>
  tidy(nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)));

export const connect = (
  nodes: FlowNode[],
  { from, exits }: Slot,
  to: string | null,
): FlowNode[] => {
  const links = Object.fromEntries(exits.map((exit) => [exit, to ?? ""]));
  return tidy(nodes.map((n) => (n.id === from ? { ...n, next: { ...n.next, ...links } } : n)));
};

/** Puts a step on a line. What was there before follows the new step's main path. */
export function insertNode(nodes: FlowNode[], node: FlowNode, at: Slot): FlowNode[] {
  const after = nodes.find((n) => n.id === at.from)?.next[at.exits[0]];
  const main = mainExit(node);
  const placed = after && main ? { ...node, next: { ...node.next, [main]: after } } : node;
  return connect([...nodes, placed], at, node.id);
}

/** Every step a call can reach from here, including here. */
export function reachable(nodes: FlowNode[], from: string): Set<string> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const queue = [from];
  for (let id = queue.pop(); id; id = queue.pop()) {
    const node = byId.get(id);
    if (!node || seen.has(id)) continue;
    seen.add(id);
    queue.push(...Object.values(node.next));
  }
  return seen;
}

const startOf = (nodes: FlowNode[]) => nodes.find((n) => n.type === "start")?.id ?? "";

/**
 * Takes a step out. Whatever led to it goes to the next step on its main path. Steps that only its
 * other paths reached go with it; `lost` has them, so the screen can ask first.
 */
export function removeNode(nodes: FlowNode[], id: string): { nodes: FlowNode[]; lost: string[] } {
  const node = nodes.find((n) => n.id === id);
  if (!node || node.type === "start") return { nodes, lost: [] };
  const main = mainExit(node);
  const following = [main && node.next[main], ...exitsOf(node).map((e) => node.next[e])];
  const heir = following.find((to) => to && to !== id) ?? "";
  const left = tidy(
    nodes
      .filter((n) => n.id !== id)
      .map((n) => ({
        ...n,
        // A step can't become its own next step.
        next: Object.fromEntries(
          Object.entries(n.next).map(([exit, to]) => [
            exit,
            to === id ? (heir === n.id ? "" : heir) : to,
          ]),
        ),
      })),
  );
  const before = reachable(nodes, startOf(nodes));
  const below = reachable(nodes, id);
  const after = reachable(left, startOf(left));
  // Taking out a step that was never connected must not take its own chain along.
  const lost = before.has(id)
    ? left.filter((n) => below.has(n.id) && before.has(n.id) && !after.has(n.id)).map((n) => n.id)
    : [];
  return { nodes: tidy(left.filter((n) => !lost.includes(n.id))), lost };
}

/**
 * Moves a step to another line. null = it can't: it has paths of its own that would be lost, or the
 * place is on the step itself.
 */
export function moveNode(nodes: FlowNode[], id: string, at: Slot): FlowNode[] | null {
  const node = nodes.find((n) => n.id === id);
  if (!node || at.from === id) return null;
  const taken = removeNode(nodes, id);
  if (taken.lost.length || taken.nodes.length === nodes.length) return null;
  const main = mainExit(node);
  const next = Object.fromEntries(Object.entries(node.next).filter(([exit]) => exit !== main));
  return insertNode(taken.nodes, { ...node, next }, at);
}

/**
 * Where a step added from the library goes: after this one, on the first free path it fits (one
 * that hangs up counts, even with no line drawn), or else on the main one.
 */
export function slotAfter(nodes: FlowNode[], node: FlowNode, type: NodeType): Slot | null {
  const main = mainExit(node);
  const free = exitsOf(node).filter((exit) => !node.next[exit]);
  const taken = exitGroups(node).find((g) => g.to && main && g.exits.includes(main));
  const slots = [...free.map((exit) => [exit]), ...(taken ? [taken.exits] : [])].map((exits) => ({
    from: node.id,
    exits,
  }));
  return slots.find((slot) => canPlace(nodes, type, slot)) ?? null;
}

/** Can this kind of step stand on an exit? A step that ends the call can't have others after it. */
export function canPlace(nodes: FlowNode[], type: NodeType, at: Slot): boolean {
  const from = nodes.find((n) => n.id === at.from);
  if (!from) return false;
  const phase = phasesOf(nodes).get(at.from) ?? "live";
  return at.exits.every(
    (exit) => fits(type, phaseAfter(exit, phase)) && !(nodeDefs[type].ends && from.next[exit]),
  );
}

// ---- Phases and checks

/** When each step runs. A step reached in several ways keeps the strictest one. */
export function phasesOf(nodes: FlowNode[]): Map<string, Phase> {
  const rank: Record<Phase, number> = { live: 0, afterCall: 1, afterVoicemail: 2 };
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const phases = new Map<string, Phase>();
  const visit = (id: string, phase: Phase) => {
    const node = byId.get(id);
    const known = phases.get(id);
    if (!node || (known && rank[known] >= rank[phase])) return;
    phases.set(id, phase);
    for (const [exit, to] of Object.entries(node.next)) visit(to, phaseAfter(exit, phase));
  };
  visit(startOf(nodes), "live");
  return phases;
}

/** Steps on a circle that no IVR menu is part of: nothing would ever stop the call. */
function endless(nodes: FlowNode[]): Set<string> {
  const plain = tidy(nodes.filter((n) => n.type !== "ivr"));
  return new Set(
    plain
      .filter((n) => Object.values(n.next).some((to) => reachable(plain, to).has(n.id)))
      .map((n) => n.id),
  );
}

export type IssueLevel = "error" | "warning" | "info";

type Problem =
  | { kind: "noSteps" | "unreachable" | "loop" | "wrongPhase" | "noKeys" | "noNumber" }
  | { kind: "required" | "phone" | "gone" | "pending" | "digits"; field: string }
  | { kind: "openKeys" | "hangsUp"; exits: string[] };

export type Issue = Problem & { level: IssueLevel; nodeId: string };

/** Everything wrong with a flow, step by step (US-305). Errors stop publishing. */
export function validateFlow(
  nodes: FlowNode[],
  { refs, hasNumber }: { refs: FlowRefs; hasNumber: boolean },
): Issue[] {
  const phases = phasesOf(nodes);
  const circle = endless(nodes);
  const issues: Issue[] = [];

  for (const node of nodes) {
    const add = (level: IssueLevel, problem: Problem) =>
      issues.push({ ...problem, level, nodeId: node.id });
    const phase = phases.get(node.id);
    if (node.type === "start") {
      if (!node.next.next) add("error", { kind: "noSteps" });
      if (!hasNumber) add("info", { kind: "noNumber" });
      continue;
    }
    if (!phase) add("error", { kind: "unreachable" });
    if (circle.has(node.id)) add("error", { kind: "loop" });
    if (phase && !fits(node.type, phase)) add("error", { kind: "wrongPhase" });

    for (const f of fieldsOf(node)) {
      const value = (node.settings[f.key] ?? "").trim();
      if (!value) add("error", { kind: "required", field: f.key });
      else if (f.kind === "phone" && !("e164" in parsePhone(value)))
        add("error", { kind: "phone", field: f.key });
      else if (f.ref) {
        const picked = refs[f.ref].find((r) => r.id === value);
        if (!picked) add("error", { kind: "gone", field: f.key });
        else if (picked.pending) add("warning", { kind: "pending", field: f.key });
      }
    }
    if (
      node.type === "collect" &&
      Number(node.settings.minDigits) > Number(node.settings.maxDigits)
    )
      add("error", { kind: "digits", field: "minDigits" });
    if (node.type === "ivr" && !node.keys?.length) add("error", { kind: "noKeys" });

    const open = exitsOf(node).filter((exit) => !node.next[exit]);
    const keys = open.filter((exit) => exit.startsWith("key:"));
    if (keys.length) add("error", { kind: "openKeys", exits: keys });
    // A caller still on the line is hung up on (DEC-NS-003): allowed, but say so.
    const cut = open.filter((e) => !keys.includes(e) && phaseAfter(e, phase ?? "live") === "live");
    if (cut.length) add("warning", { kind: "hangsUp", exits: cut });
  }
  return issues;
}

export const hasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

// ---- The list

/** A flow with what its row shows. */
export interface FlowRow {
  id: string;
  flow: Flow;
  status: FlowStatus;
  numbers: PhoneNumber[];
  errors: number;
}

export interface FlowFilters {
  q: string;
  status: FlowStatus | null;
}

/** The matching flows, the last edited first. */
export function filterFlows(rows: FlowRow[], f: FlowFilters): FlowRow[] {
  const text = f.q.trim().toLowerCase();
  return rows
    .filter(
      (r) =>
        (!f.status || r.status === f.status) &&
        `${r.flow.name} ${r.flow.editedBy}`.toLowerCase().includes(text),
    )
    .sort((a, b) => b.flow.editedAt.localeCompare(a.flow.editedAt));
}

export function flowStats(rows: FlowRow[]) {
  return {
    total: rows.length,
    published: rows.filter((r) => r.flow.published).length,
    unpublished: rows.filter((r) => r.status !== "published").length,
    numbers: rows.reduce((sum, r) => sum + r.numbers.length, 0),
    errors: rows.reduce((sum, r) => sum + r.errors, 0),
  };
}
