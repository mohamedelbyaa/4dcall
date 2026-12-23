// The steps a call flow is built from (MOD-03, Figma "MOD-06 · AI automation"). The editor's
// library, settings panel, exits and checks all read this catalogue. Words are in the messages.

export const nodeGroups = [
  { key: "conditions", types: ["workingHours", "ivr", "collect", "condition", "shift"] },
  { key: "routing", types: ["team", "agent", "queue", "transfer", "forward"] },
  { key: "audio", types: ["audio", "voicemail", "recording", "end"] },
  { key: "customer", types: ["lookup", "update", "message", "survey"] },
  { key: "ai", types: ["aiAgent", "classify"] },
] as const;

export type LibraryType = (typeof nodeGroups)[number]["types"][number];
/** Shown as "Coming soon". They can't be added to a flow yet. */
export const soonTypes = ["survey", "aiAgent", "classify"] as const;
export type NodeType = "start" | Exclude<LibraryType, (typeof soonTypes)[number]>;

export const isReady = (type: LibraryType): type is Exclude<NodeType, "start"> =>
  !soonTypes.some((s) => s === type);

/** Lists of the organization a setting picks from. */
export type RefKind = "schedules" | "audio" | "teams" | "agents" | "queues" | "flows" | "templates";

export interface FieldDef {
  key: string;
  kind: "select" | "ref" | "text" | "textarea" | "phone" | "toggle";
  /** For kind "ref". */
  ref?: RefKind;
  /** For kind "select". `unit` says how the number is written; without it the option has a message. */
  options?: readonly string[];
  unit?: "seconds" | "minutes" | "times" | "digits";
  /** Value of a new step. A field that starts empty must be filled before publishing. */
  initial?: string;
  /** Under "Advanced settings". Has an initial value, so a closed section never hides a missing one. */
  advanced?: boolean;
  /** Two of these share a row. */
  half?: boolean;
  /** Written left to right in Arabic too (names of variables). */
  ltr?: boolean;
  /** Only asked when another setting has this value. */
  when?: { key: string; is: string };
}

export interface NodeDef {
  fields: readonly FieldDef[];
  /** Where the call can go next. The first one is the main path. */
  exits: readonly string[];
  /** The main path ends here: nothing can follow except the exits, which are for failures. */
  ends?: boolean;
  /** Every exit is a path of its own on the canvas, connected or not. */
  branches?: boolean;
  /** Settings shown on the card. */
  summary: readonly string[];
}

const ringTimes = ["15", "20", "30", "45", "60"] as const;
const languages = ["both", "ar", "en"] as const;
const ringTime: FieldDef = {
  key: "ringTime",
  kind: "select",
  options: ringTimes,
  unit: "seconds",
  initial: "30",
  half: true,
};
const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "12", "15", "20"] as const;

export const nodeDefs: Record<NodeType, NodeDef> = {
  start: {
    fields: [{ key: "language", kind: "select", options: languages, initial: "both" }],
    exits: ["next"],
    summary: [],
  },
  workingHours: {
    fields: [
      { key: "schedule", kind: "ref", ref: "schedules" },
      { key: "holidaysClosed", advanced: true, kind: "toggle", initial: "on" },
    ],
    exits: ["open", "closed", "holiday"],
    branches: true,
    summary: ["schedule"],
  },
  ivr: {
    fields: [
      { key: "language", advanced: true, kind: "select", options: languages, initial: "both" },
      { key: "prompt", kind: "ref", ref: "audio" },
      {
        key: "timeout",
        advanced: true,
        kind: "select",
        options: ["3", "5", "8", "10"],
        unit: "seconds",
        initial: "5",
        half: true,
      },
      {
        key: "retries",
        advanced: true,
        kind: "select",
        options: ["1", "2", "3"],
        unit: "times",
        initial: "2",
        half: true,
      },
      { key: "extensions", advanced: true, kind: "toggle", initial: "off" },
    ],
    // Its keys come first, see exitsOf.
    exits: ["invalid", "noInput"],
    branches: true,
    summary: [],
  },
  collect: {
    fields: [
      { key: "prompt", kind: "ref", ref: "audio" },
      { key: "saveAs", kind: "text", ltr: true },
      {
        key: "minDigits",
        kind: "select",
        options: digits,
        unit: "digits",
        initial: "6",
        half: true,
      },
      {
        key: "maxDigits",
        kind: "select",
        options: digits,
        unit: "digits",
        initial: "10",
        half: true,
      },
      {
        key: "finishKey",
        advanced: true,
        kind: "select",
        options: ["hash", "star", "none"],
        initial: "hash",
      },
      { key: "sensitive", advanced: true, kind: "toggle", initial: "off" },
    ],
    exits: ["collected", "invalid", "noInput"],
    summary: ["saveAs"],
  },
  condition: {
    fields: [
      { key: "field", kind: "select", options: ["tier", "language", "city"], initial: "tier" },
      {
        key: "operator",
        kind: "select",
        options: ["is", "isNot"],
        initial: "is",
        half: true,
      },
      { key: "value", kind: "text", half: true },
    ],
    exits: ["yes", "no"],
    branches: true,
    summary: ["field", "operator", "value"],
  },
  shift: {
    fields: [{ key: "team", kind: "ref", ref: "teams" }],
    exits: ["morning", "evening", "noShift"],
    branches: true,
    summary: ["team"],
  },
  team: {
    fields: [
      { key: "team", kind: "ref", ref: "teams" },
      // The only strategies in P1 (DEC-RT-003).
      {
        key: "strategy",
        kind: "select",
        options: ["ringAll", "roundRobin"],
        initial: "roundRobin",
        half: true,
      },
      ringTime,
      { key: "lastAgent", advanced: true, kind: "toggle", initial: "on" },
    ],
    exits: ["afterCall", "noAnswer", "unavailable"],
    summary: ["strategy", "ringTime"],
  },
  agent: {
    fields: [
      { key: "agent", kind: "ref", ref: "agents" },
      ringTime,
      { key: "whisper", advanced: true, kind: "toggle", initial: "off" },
    ],
    exits: ["afterCall", "noAnswer", "unavailable"],
    summary: ["agent", "ringTime"],
  },
  queue: {
    fields: [
      { key: "queue", kind: "ref", ref: "queues" },
      {
        key: "priority",
        advanced: true,
        kind: "select",
        options: ["high", "normal", "low"],
        initial: "normal",
      },
    ],
    exits: ["afterCall", "timeout", "full", "noAgents"],
    summary: ["queue", "priority"],
  },
  transfer: {
    fields: [
      { key: "flow", kind: "ref", ref: "flows" },
      { key: "passVariables", advanced: true, kind: "toggle", initial: "on" },
    ],
    exits: ["failed"],
    ends: true,
    summary: ["flow"],
  },
  forward: {
    fields: [
      { key: "phone", kind: "phone" },
      ringTime,
      {
        key: "maxDuration",
        advanced: true,
        kind: "select",
        options: ["10", "20", "30", "60"],
        unit: "minutes",
        initial: "20",
        half: true,
      },
      { key: "keyPress", advanced: true, kind: "toggle", initial: "on" },
    ],
    exits: ["noAnswer", "failed"],
    ends: true,
    summary: ["phone"],
  },
  audio: {
    fields: [
      { key: "source", kind: "select", options: ["tts", "file"], initial: "tts" },
      {
        key: "voice",
        kind: "select",
        options: ["arFemale", "arMale", "enFemale", "enMale"],
        initial: "arFemale",
        when: { key: "source", is: "tts" },
      },
      { key: "text", kind: "textarea", when: { key: "source", is: "tts" } },
      { key: "file", kind: "ref", ref: "audio", when: { key: "source", is: "file" } },
      {
        key: "repeat",
        advanced: true,
        kind: "select",
        options: ["1", "2", "3"],
        unit: "times",
        initial: "1",
      },
      { key: "interruptible", advanced: true, kind: "toggle", initial: "off" },
    ],
    exits: ["completed"],
    summary: ["source", "text", "file"],
  },
  voicemail: {
    fields: [
      { key: "greeting", kind: "ref", ref: "audio" },
      { key: "deliverTo", kind: "ref", ref: "teams" },
      {
        key: "maxLength",
        advanced: true,
        kind: "select",
        options: ["1", "2", "3", "5"],
        unit: "minutes",
        initial: "2",
        half: true,
      },
      {
        key: "silence",
        advanced: true,
        kind: "select",
        options: ["3", "5", "10"],
        unit: "seconds",
        initial: "5",
        half: true,
      },
      { key: "transcribe", advanced: true, kind: "toggle", initial: "on" },
    ],
    exits: ["recorded", "empty"],
    summary: ["maxLength", "deliverTo"],
  },
  recording: {
    fields: [
      { key: "action", kind: "select", options: ["start", "pause", "stop"], initial: "start" },
    ],
    exits: ["done", "optedOut"],
    summary: ["action"],
  },
  end: {
    fields: [
      {
        key: "reason",
        kind: "select",
        options: ["completed", "closedHours", "noAgents", "wrongNumber"],
        initial: "completed",
      },
    ],
    exits: [],
    ends: true,
    summary: ["reason"],
  },
  lookup: {
    fields: [
      { key: "findBy", kind: "select", options: ["phone", "accountNo"], initial: "phone" },
      {
        key: "searchTime",
        advanced: true,
        kind: "select",
        options: ["2", "5"],
        unit: "seconds",
        initial: "2",
      },
    ],
    exits: ["found", "notFound", "several", "failed"],
    summary: ["findBy"],
  },
  update: {
    fields: [
      { key: "field", kind: "select", options: ["language", "tier", "city"], initial: "language" },
      { key: "value", kind: "text" },
      { key: "onlyIfEmpty", advanced: true, kind: "toggle", initial: "off" },
    ],
    exits: ["updated", "noCustomer"],
    summary: ["field", "value"],
  },
  message: {
    // Outside the 24-hour window WhatsApp only takes an approved template, so a step sends one.
    fields: [{ key: "template", kind: "ref", ref: "templates" }],
    exits: ["sent", "failed"],
    summary: ["template"],
  },
};

/** What the caller is doing when a step runs. A step for a live call makes no sense afterwards. */
export type Phase = "live" | "afterCall" | "afterVoicemail";

const allowedAfter: Record<Exclude<Phase, "live">, readonly NodeType[]> = {
  afterCall: ["condition", "update", "message", "end"],
  afterVoicemail: ["update", "message", "end"],
};

export const fits = (type: NodeType, phase: Phase) =>
  type !== "start" && (phase === "live" || allowedAfter[phase].includes(type));

/** The phase after leaving a step by one of its exits. */
export function phaseAfter(exit: string, phase: Phase): Phase {
  if (exit === "afterCall") return "afterCall";
  if (exit === "recorded" || exit === "empty") return "afterVoicemail";
  return phase;
}
