import type { OrgViewer } from "@/features/organization";
import type { LoadedLive } from "@/features/supervisor-quality";
import type { Ticket } from "@/features/tickets";

// Home data (2.1 Admin, 2.2 Supervisor, 2.3 Agent). Screens depend only on these types; the mock in
// data/ is replaced by the API client later.

export type Tone = "positive" | "warning" | "negative" | "neutral";

export type KpiKey =
  "openConversations" | "callsToday" | "slaBreach" | "agentsOnline" | "openTickets";

export interface Kpi {
  key: KpiKey;
  /** Already formatted for display (Western digits, see 13_ux_writing_rtl_guide §7). */
  value: string;
  /** Message values for the line under the number. */
  note: Record<string, string | number>;
  tone: Tone;
}

export type UsageKey = "agentSeats" | "supervisorSeats" | "callMinutes" | "whatsappConversations";

export interface UsageMeter {
  key: UsageKey;
  used: number;
  limit: number;
}

export interface PlanUsage {
  plan: string;
  active: boolean;
  /** ISO date. */
  renewsOn: string;
  meters: UsageMeter[];
}

export type SetupStepKey = "profile" | "number" | "callFlow" | "team" | "inviteAgent" | "whatsapp";

export interface SetupStep {
  key: SetupStepKey;
  done: boolean;
  /** Message values for the step's detail line. */
  detail?: Record<string, string | number>;
  href: string;
}

export type ChannelKind = "voice" | "whatsapp" | "webchat" | "instagram" | "email";
export type ChannelState = "healthy" | "expiring" | "reconnect" | "notConnected";

export interface ChannelHealth {
  kind: ChannelKind;
  state: ChannelState;
  /** Voice: the E.164 number shown in the name. */
  number?: string;
  detail: Record<string, string | number>;
  /** Which detail message to show. */
  detailKey: "uptime" | "quality" | "sites" | "tokenExpires" | "tokenExpired" | "notConnected";
}

export type ActivityKey = "addedUser" | "changedSla" | "createdQueue" | "templateApproved";

export interface AdminActivity {
  id: string;
  /** null = done by the system. */
  actor: string | null;
  key: ActivityKey;
  values: Record<string, string>;
  /** ISO date-time. */
  at: string;
}

export interface TeamSeats {
  admins: number;
  supervisors: number;
  agents: number;
  invited: number;
  seatsTotal: number;
}

export interface QueueRow {
  id: string;
  name: string;
  available: number;
  staffed: number;
  waiting: number;
  /** Seconds; null when nobody waited. */
  avgWaitSec: number | null;
  /** 0–100. */
  sla: number;
}

export type AlertKey = "numberNeedsRouting" | "whatsappCheckFailed";

export interface OperationalAlert {
  id: string;
  key: AlertKey;
  tone: "warning" | "negative";
  values: Record<string, string>;
  href: string;
}

export interface AdminHomeData {
  timeZone: string;
  kpis: Kpi[];
  plan: PlanUsage;
  setup: SetupStep[];
  channels: ChannelHealth[];
  activity: AdminActivity[];
  team: TeamSeats;
  queues: QueueRow[];
  alerts: OperationalAlert[];
}

export type MessageChannel = "whatsapp" | "instagram" | "messenger" | "webchat";

/** One of the agent's conversations that waits for a reply. */
export interface WaitingConversation {
  id: string;
  name: string;
  channel: MessageChannel;
  text: string;
  since: string;
  due: string;
}

export interface CallToReturn {
  id: string;
  kind: "missed" | "voicemail";
  /** Missing = not saved as a contact. */
  name?: string;
  /** E.164. */
  phone: string;
  at: string;
  /** Length of the voicemail, in seconds. */
  seconds?: number;
}

export interface CallSummary {
  id: string;
  /** Name or phone number. */
  who: string;
  seconds: number;
  about: string;
  ready: boolean;
}

export interface AgentHomeData {
  viewer: OrgViewer;
  timeZone: string;
  now: number;
  signedInAt: string;
  waiting: WaitingConversation[];
  toReturn: CallToReturn[];
  /** Mine, still open, the closest due date first. */
  tickets: Ticket[];
  handled: { calls: number; chats: number; handleTime: number };
  summaries: CallSummary[];
}

/** Each role lands on its own page (D-025). */
export type HomeData =
  | { role: "admin"; admin: AdminHomeData }
  | { role: "supervisor"; live: LoadedLive }
  | { role: "agent"; agent: AgentHomeData };
