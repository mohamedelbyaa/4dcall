export const helpTopics = ["start", "voice", "channels", "tickets", "team", "billing"] as const;
export type HelpTopic = (typeof helpTopics)[number];

/** Titles and texts are translated: Help.articles.<id>. */
export const articles = [
  { id: "first-number", topic: "voice", minutes: 4, common: true, ready: true },
  { id: "template-rejected", topic: "channels", minutes: 3, common: true, ready: false },
  { id: "business-hours-flow", topic: "voice", minutes: 6, common: true, ready: false },
  { id: "conversation-to-ticket", topic: "tickets", minutes: 2, common: true, ready: false },
  { id: "sla-rule", topic: "tickets", minutes: 3, common: true, ready: false },
  { id: "balance-usage", topic: "billing", minutes: 3, common: true, ready: false },
  { id: "port-number", topic: "voice", minutes: 5, common: false, ready: false },
  { id: "forward-calls", topic: "voice", minutes: 3, common: false, ready: false },
  { id: "agents-available", topic: "team", minutes: 2, common: false, ready: false },
] as const satisfies {
  id: string;
  topic: HelpTopic;
  minutes: number;
  /** Listed under "Common questions". */
  common: boolean;
  /** False = the title is known, the text isn't written yet. */
  ready: boolean;
}[];
export type Article = (typeof articles)[number];
export type ArticleId = Article["id"];

export const topicCount = (topic: HelpTopic) => articles.filter((a) => a.topic === topic).length;

/** Common questions by default; every match once someone searches, picks a topic, or asks for all. */
export function findArticles(
  query: string,
  topic: HelpTopic | null,
  all: boolean,
  titleOf: (id: ArticleId) => string,
): Article[] {
  const q = query.trim().toLowerCase();
  return articles.filter(
    (a) =>
      (topic === null || a.topic === topic) &&
      titleOf(a.id).toLowerCase().includes(q) &&
      (a.common || all || topic !== null || q !== ""),
  );
}

export const requestCategories = [
  "voice",
  "whatsapp",
  "tickets",
  "billing",
  "reports",
  "team",
] as const;
export type RequestCategory = (typeof requestCategories)[number];
export const requestPriorities = ["high", "normal", "low"] as const;
export type RequestPriority = (typeof requestPriorities)[number];
export const requestStatuses = ["open", "waiting", "resolved", "closed"] as const;
/** waiting = 4DCall support asked something. */
export type RequestStatus = (typeof requestStatuses)[number];

export interface RequestMessage {
  id: string;
  by: string;
  /** From the 4DCall team, not from this organization. */
  support: boolean;
  at: string;
  text: string;
  files: string[];
}

export interface SupportRequest {
  id: string;
  subject: string;
  category: RequestCategory;
  priority: RequestPriority;
  status: RequestStatus;
  /** Number it is about. */
  affected?: string;
  openedAt: string;
  updatedAt: string;
  /** Who answers it at 4DCall. */
  assignee: string | null;
  messages: RequestMessage[];
}

export const requestTabs = ["all", "open", "waiting", "resolved"] as const;
export type RequestTab = (typeof requestTabs)[number];

/** Closed ones were resolved too, so they share a tab. */
export function inRequestTab(r: SupportRequest, tab: RequestTab): boolean {
  if (tab === "all") return true;
  if (tab === "resolved") return isOver(r);
  return r.status === tab;
}

export const isOver = (r: SupportRequest) => r.status === "resolved" || r.status === "closed";

export interface RequestFilters {
  tab: RequestTab;
  q: string;
  category: RequestCategory | null;
  priority: RequestPriority | null;
}

export function filterRequests(list: SupportRequest[], f: RequestFilters): SupportRequest[] {
  const q = f.q.trim().toLowerCase();
  return list.filter(
    (r) =>
      inRequestTab(r, f.tab) &&
      (!f.category || r.category === f.category) &&
      (!f.priority || r.priority === f.priority) &&
      `${r.id} ${r.subject}`.toLowerCase().includes(q),
  );
}

const MAX_FILE = 25 * 1024 * 1024;
const fileTypes = /\.(png|jpe?g|mp3|wav)$/i;

export const fileProblem = (file: Pick<File, "name" | "size">): "type" | "size" | null =>
  !fileTypes.test(file.name) ? "type" : file.size > MAX_FILE ? "size" : null;
