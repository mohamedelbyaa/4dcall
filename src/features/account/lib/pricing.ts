import type {
  BillingAccount,
  BillingDocument,
  BillingPeriod,
  PaymentCard,
  PlanChoice,
  PlanId,
  UsageMeter,
} from "./types";

/** Per seat and month, in halalas, before VAT. */
export const seatPrice: Record<PlanId, number> = {
  starter: 129_00,
  growth: 249_00,
  contactCenter: 349_00,
};
export const VAT = 0.15;
export const ANNUAL_DISCOUNT = 0.15;

const vatOn = (net: number) => Math.round(net * VAT);

/** One month of a plan at the monthly price, before VAT. */
const month = (plan: PlanId, seats: number) => seatPrice[plan] * seats;

/** The invoice for a whole period (a month or a year), VAT included. */
export function renewalTotal({ plan, cycle, seats }: PlanChoice): number {
  const net =
    cycle === "annual"
      ? Math.round(month(plan, seats) * 12 * (1 - ANNUAL_DISCOUNT))
      : month(plan, seats);
  return net + vatOn(net);
}

export interface Quote {
  /** What applies from today. */
  today: PlanChoice;
  addedSeats: number;
  net: number;
  vat: number;
  charge: number;
  renewal: number;
  /** Something waits for the renewal: fewer seats, a smaller plan or another cycle. */
  later: boolean;
  changed: boolean;
}

/**
 * What a change costs. More seats or a bigger plan start today, and the days left of the period are
 * charged. Fewer seats, a smaller plan and another cycle start at the renewal, without a refund.
 */
export function quote(
  account: Pick<BillingAccount, "current" | "renewal" | "period">,
  next: PlanChoice,
): Quote {
  const { current, renewal, period } = account;
  const today: PlanChoice = {
    plan: seatPrice[next.plan] > seatPrice[current.plan] ? next.plan : current.plan,
    cycle: current.cycle,
    seats: Math.max(next.seats, current.seats),
  };
  const more = month(today.plan, today.seats) - month(current.plan, current.seats);
  const net = Math.round((more * period.daysLeft) / period.days);
  const vat = vatOn(net);
  return {
    today,
    addedSeats: today.seats - current.seats,
    net,
    vat,
    charge: net + vat,
    renewal: renewalTotal(next),
    later: !same(next, today),
    changed: !same(next, renewal),
  };
}

export const same = (a: PlanChoice, b: PlanChoice) =>
  a.plan === b.plan && a.cycle === b.cycle && a.seats === b.seats;

/** The calendar month around `now`, in the organization's time zone. */
export function periodAt(now: number, timeZone: string): BillingPeriod {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone })
    .format(now)
    .split("-")
    .map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { renewsOn: isoDay(y, m + 1, 1), daysLeft: days - d + 1, days };
}

/** Months may run over: month 13 is January of the next year. */
export const isoDay = (y: number, m: number, d: number) =>
  new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);

export const seatsInUse = (a: Pick<BillingAccount, "seatsUsed">) =>
  a.seatsUsed.agents + a.seatsUsed.supervisors;

/** Every paid seat that isn't a supervisor's is free for an agent. */
export function metersOf(a: Pick<BillingAccount, "seatsUsed" | "current" | "usage">): UsageMeter[] {
  const { agents, supervisors } = a.seatsUsed;
  return [
    { key: "agentSeats", used: agents, limit: a.current.seats - supervisors },
    { key: "supervisorSeats", used: supervisors, limit: supervisors },
    ...a.usage,
  ];
}

/** A card works until the end of its month. True when it can't pay the renewal after the next one. */
export function expiresSoon(card: PaymentCard, renewsOn: string): boolean {
  const [y, m] = renewsOn.split("-").map(Number);
  return card.expires.year * 12 + card.expires.month < y * 12 + m + 1;
}

export type BillingAlert = "balance" | "card";

export const alertsOf = (a: BillingAccount): BillingAlert[] => [
  ...(a.balance < a.balanceAlert ? (["balance"] as const) : []),
  ...(expiresSoon(a.card, a.period.renewsOn) ? (["card"] as const) : []),
];

/** The invoice that is due follows the plan that starts at the renewal. */
export const withRenewal = (documents: BillingDocument[], renewal: PlanChoice) =>
  documents.map((d) =>
    d.type === "subscription" && d.status === "due" ? { ...d, total: renewalTotal(renewal) } : d,
  );
