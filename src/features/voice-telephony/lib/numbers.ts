import { phoneMatches } from "@/lib/phone";

// Phone numbers (MOD-03, sitemap 11.2). Screens depend only on these types; the mock behind
// services/ is replaced by the API client later.

export const numberTypes = ["unified", "local", "tollFree", "mobile"] as const;
export type NumberType = (typeof numberTypes)[number];

export const cities = ["riyadh", "jeddah", "dammam"] as const;
export type City = (typeof cities)[number];

export const numberStatuses = ["live", "paused", "noFlow", "porting"] as const;
export type NumberStatus = (typeof numberStatuses)[number];

/** A published call flow. A number runs exactly one. */
export interface CallFlow {
  id: string;
  name: string;
  /** Queue or team the call reaches. null = voicemail. */
  rings: string | null;
}

export interface PhoneNumber {
  id: string;
  /** E.164. */
  phone: string;
  type: NumberType;
  /** Local numbers only. */
  city: City | null;
  flowId: string | null;
  recording: boolean;
  paused: boolean;
  /** On its way from another operator. Nothing can be changed until it arrives. */
  porting: boolean;
  callsToday: number;
  missedToday: number;
  /** ISO. null while porting. */
  addedAt: string | null;
}

/** What the signed-in user may do here (08_permissions_matrix). Decided on the server. */
export type NumbersAccess = "manage" | "view" | "none";

export type NumbersData =
  | { access: "none" }
  | {
      access: "manage" | "view";
      numbers: PhoneNumber[];
      flows: CallFlow[];
      timeZone: string;
    };

export type NumberPatch = Partial<Pick<PhoneNumber, "flowId" | "recording" | "paused">>;

/** A number the provider can sell now. */
export interface AvailableNumber {
  phone: string;
  type: NumberType;
  city: City | null;
  /** SAR a month. */
  price: number;
}

export type BuyResult = { ok: true; number: PhoneNumber } | { ok: false; reason: "taken" };

export function statusOf(n: PhoneNumber): NumberStatus {
  if (n.porting) return "porting";
  if (!n.flowId) return "noFlow";
  return n.paused ? "paused" : "live";
}

/** null = no filter. These names are the page's URL parameters. */
export interface NumberFilters {
  q: string;
  type: NumberType | null;
  status: NumberStatus | null;
  flow: string | null;
  city: City | null;
}

/** The matching numbers, busiest first. */
export function filterNumbers(
  numbers: PhoneNumber[],
  flows: CallFlow[],
  f: NumberFilters,
): PhoneNumber[] {
  const q = f.q.trim().toLowerCase();
  const matches = (n: PhoneNumber) => {
    if (!q || phoneMatches(n.phone, q)) return true;
    const flow = flows.find((x) => x.id === n.flowId);
    return `${flow?.name ?? ""} ${flow?.rings ?? ""}`.toLowerCase().includes(q);
  };
  return numbers
    .filter(
      (n) =>
        (!f.type || n.type === f.type) &&
        (!f.status || statusOf(n) === f.status) &&
        (!f.flow || n.flowId === f.flow) &&
        (!f.city || n.city === f.city) &&
        matches(n),
    )
    .sort((a, b) => b.callsToday - a.callsToday);
}

export function numberStats(numbers: PhoneNumber[]) {
  const count = (status: NumberStatus) => numbers.filter((n) => statusOf(n) === status).length;
  return {
    total: numbers.length,
    cities: new Set(numbers.flatMap((n) => n.city ?? [])).size,
    live: count("live"),
    noFlow: count("noFlow"),
    porting: count("porting"),
    callsToday: numbers.reduce((sum, n) => sum + n.callsToday, 0),
  };
}
