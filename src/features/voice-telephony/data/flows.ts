import type { NodeType } from "../lib/flow-nodes";
import {
  createNode,
  type Flow,
  type FlowNode,
  type FlowRefs,
  type FlowsAccess,
} from "../lib/flows";
import { agents, audio, queues, teams } from "./queues";

// Mock data in the shape of the Demo file (2305:61709, 2307:58453). Read only by services/ and by
// the numbers mock. The design's AI agent, Classify and survey steps are not ready, so they're left out.

export const flowsAccess: FlowsAccess = "manage";
export const editorName = "Lina Alzahrani";

export const flowRefs: Omit<FlowRefs, "flows"> = {
  schedules: [
    { id: "sch-main", name: "Northstar main" },
    { id: "sch-ramadan", name: "Ramadan" },
  ],
  audio,
  teams: [...teams, "Riyadh team", "Jeddah team"].map((name) => ({ id: name, name })),
  agents: agents.map(({ id, name }) => ({ id, name })),
  // Only a queue that takes calls.
  queues: queues.filter((q) => q.channels.includes("voice")).map(({ id, name }) => ({ id, name })),
  templates: [
    { id: "missed_call_ar", name: "missed_call_ar" },
    { id: "branch_location_ar", name: "branch_location_ar" },
    { id: "call_summary_ar", name: "call_summary_ar", pending: true },
  ],
};

const step = (
  id: string,
  type: NodeType,
  name: string,
  settings: Record<string, string>,
  next: Record<string, string> = {},
  keys?: FlowNode["keys"],
): FlowNode => {
  const node = createNode(type, id);
  return {
    ...node,
    name,
    settings: { ...node.settings, ...settings },
    next,
    ...(keys && { keys }),
  };
};
const start = (next?: string) => step("start", "start", "", {}, next ? { next } : {});

const mainFlow = (template: string): FlowNode[] => [
  start("rec"),
  step("rec", "recording", "Start recording", {}, { done: "find", optedOut: "find" }),
  step(
    "find",
    "lookup",
    "Find by phone",
    {},
    {
      found: "vip",
      notFound: "hours",
      several: "hours",
      failed: "hours",
    },
  ),
  step("vip", "condition", "VIP caller?", { value: "VIP" }, { yes: "manager", no: "hours" }),
  step(
    "manager",
    "agent",
    "Account manager",
    { agent: "ag-nora" },
    {
      noAnswer: "support",
      unavailable: "support",
    },
  ),
  step(
    "hours",
    "workingHours",
    "Check working hours",
    { schedule: "sch-main" },
    {
      open: "menu",
      closed: "sorry",
    },
  ),
  step(
    "menu",
    "ivr",
    "Welcome menu",
    { prompt: "au-welcome-ar" },
    { "key:1": "account", "key:2": "sales", invalid: "support", noInput: "support" },
    [
      { key: "1", label: "Support" },
      { key: "2", label: "Sales" },
    ],
  ),
  step(
    "account",
    "collect",
    "Account number",
    { prompt: "au-welcome-ar", saveAs: "account_no" },
    {
      collected: "support",
      invalid: "support",
      noInput: "support",
    },
  ),
  step(
    "support",
    "queue",
    "Customer support",
    { queue: "support-ar" },
    {
      afterCall: "summary",
      timeout: "mailbox",
      full: "mailbox",
      noAgents: "mailbox",
    },
  ),
  step(
    "sales",
    "team",
    "Sales team",
    { team: "Sales" },
    {
      noAnswer: "mailbox",
      unavailable: "mailbox",
    },
  ),
  step("summary", "message", "Send the summary", { template }, {}),
  step(
    "sorry",
    "audio",
    "Closed message",
    { text: "شكرًا لاتصالك بنورث ستار. نحن خارج ساعات العمل الآن." },
    { completed: "mailbox" },
  ),
  step(
    "mailbox",
    "voicemail",
    "Support voicemail",
    { greeting: "au-calm", deliverTo: "Care" },
    {
      recorded: "bye",
    },
  ),
  step("bye", "end", "End the call", { reason: "closedHours" }),
];

/** One team or queue, then voicemail. */
const simple = (main: FlowNode): FlowNode[] => [
  start(main.id),
  main,
  step("mailbox", "voicemail", "Voicemail", { greeting: "au-calm", deliverTo: "Care" }),
];
const toMailbox = { noAnswer: "mailbox", unavailable: "mailbox" };
const queueToMailbox = { timeout: "mailbox", full: "mailbox", noAgents: "mailbox" };

const salesFlow = (keys: FlowNode["keys"]): FlowNode[] => [
  start("menu"),
  step(
    "menu",
    "ivr",
    "Sales menu",
    { prompt: "au-welcome-en" },
    { "key:1": "new", "key:2": "accounts", invalid: "new", noInput: "new" },
    keys,
  ),
  step("new", "queue", "New customers", { queue: "sales-voice" }, queueToMailbox),
  step("accounts", "team", "Key accounts", { team: "Key accounts" }, toMailbox),
  step("mailbox", "voicemail", "Sales voicemail", { greeting: "au-calm", deliverTo: "Sales" }),
];
const salesKeys = [
  { key: "1", label: "New customers" },
  { key: "2", label: "Key accounts" },
];

const flow = (
  id: string,
  name: string,
  version: number,
  nodes: FlowNode[],
  editedBy: string,
  editedAt: string,
  draft = nodes,
): Flow => ({
  id,
  name,
  draft,
  published: version ? { version, nodes } : null,
  editedBy,
  editedAt,
});

export const callFlows: Flow[] = [
  flow(
    "fl-main",
    "Main support",
    8,
    mainFlow("missed_call_ar"),
    "Lina Alzahrani",
    "2026-12-21T09:42:00Z",
    mainFlow("call_summary_ar"),
  ),
  flow(
    "fl-riyadh",
    "Riyadh branch",
    3,
    simple(step("ring", "team", "Riyadh team", { team: "Riyadh team" }, toMailbox)),
    "Lina Alzahrani",
    "2026-11-30T12:05:00Z",
  ),
  flow(
    "fl-sales",
    "Sales",
    5,
    salesFlow(salesKeys),
    "Salma Alharthi",
    "2026-12-20T14:10:00Z",
    salesFlow([...salesKeys, { key: "3", label: "Partners" }]),
  ),
  flow(
    "fl-jeddah",
    "Jeddah branch",
    2,
    simple(step("ring", "team", "Jeddah team", { team: "Jeddah team" }, toMailbox)),
    "Salma Alharthi",
    "2026-10-18T08:20:00Z",
  ),
  flow(
    "fl-hours",
    "After hours",
    1,
    [
      start("mailbox"),
      step("mailbox", "voicemail", "Night voicemail", { greeting: "au-calm", deliverTo: "Care" }),
    ],
    "Lina Alzahrani",
    "2026-09-02T10:00:00Z",
  ),
  flow(
    "fl-dammam",
    "Dammam branch",
    4,
    simple(step("ring", "queue", "Key accounts", { queue: "key-accounts" }, queueToMailbox)),
    "Lina Alzahrani",
    "2026-12-02T11:30:00Z",
  ),
  flow(
    "fl-ramadan",
    "Ramadan hours",
    0,
    [
      start("hours"),
      step("hours", "workingHours", "Ramadan schedule", { schedule: "sch-ramadan" }),
    ],
    "Salma Alharthi",
    "2026-12-22T07:15:00Z",
  ),
];
