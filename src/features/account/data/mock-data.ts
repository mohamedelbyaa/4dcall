import { isoDay, periodAt, renewalTotal } from "../lib/pricing";
import type { BillingAccount, BillingDocument, PlanChoice } from "../lib/types";

// Mock data from the Demo file, "B1 Billing overview" and "B3 Invoices" (2359:41965, 2360:583).
// The dates move with today, so there is always one invoice due on the next 1st.

const current: PlanChoice = { plan: "growth", cycle: "monthly", seats: 9 };
const before: PlanChoice = { ...current, seats: 8 };

export function accountAt(
  now: number,
  timeZone: string,
): Omit<BillingAccount, "viewer" | "orgName"> {
  const period = periodAt(now, timeZone);
  const [y, m] = period.renewsOn.split("-").map(Number);
  /** Day `d` of the month `back` months before the renewal. */
  const day = (back: number, d: number) => isoDay(y, m - back, d);
  const invoice = (
    id: string,
    back: number,
    choice: PlanChoice,
    status: BillingDocument["status"] = "paid",
  ): BillingDocument => ({
    id,
    type: "subscription",
    date: day(back, 1),
    total: renewalTotal(choice),
    status,
  });
  return {
    timeZone,
    now,
    period,
    current,
    renewal: current,
    seatsUsed: { agents: 6, supervisors: 2 },
    usage: [
      { key: "callMinutes", used: 2340, limit: 5000 },
      { key: "whatsappConversations", used: 1248, limit: 2000 },
    ],
    balance: 420_00,
    balanceAlert: 500_00,
    card: { brand: "Mada", last4: "4417", expires: { month: 1, year: 2027 } },
    backupCard: null,
    email: "finance@northstar.sa",
    vatNumber: "310123456700003",
    documents: [
      invoice("INV-1123", 0, current, "due"),
      { id: "RCP-0418", type: "topUp", date: day(1, 18), total: 575_00, status: "paid" },
      { id: "RCP-0402", type: "topUp", date: day(1, 2), total: 1150_00, status: "paid" },
      invoice("INV-1098", 1, current),
      { id: "RCP-0377", type: "autoTopUp", date: day(2, 21), total: 575_00, status: "failed" },
      invoice("INV-1071", 2, before),
      invoice("INV-1044", 3, before),
      invoice("INV-1012", 4, before, "refunded"),
    ].filter((d) => d.status === "due" || Date.parse(d.date) <= now) as BillingDocument[],
  };
}
