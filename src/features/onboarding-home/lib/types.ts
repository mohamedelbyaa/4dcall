// Admin home (2.1) data. Screens depend only on these types; the mock in
// data/ is replaced by the API client later.

export type Tone = "positive" | "warning" | "negative" | "neutral";

export type KpiKey = "openConversations" | "callsToday" | "slaBreach" | "agentsOnline" | "openTickets";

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
