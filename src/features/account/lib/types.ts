import type { OrgViewer } from "@/features/organization";

// Billing (B1 Overview, B3 Invoices, B4 Change plan). Money is in halalas (SAR 1 = 100), so sums
// are exact. Prices are before VAT; totals say so when it's included.

export const planIds = ["starter", "growth", "contactCenter"] as const;
export type PlanId = (typeof planIds)[number];
export const cycles = ["monthly", "annual"] as const;
export type Cycle = (typeof cycles)[number];

/** What the organization pays for. */
export interface PlanChoice {
  plan: PlanId;
  cycle: Cycle;
  seats: number;
}

/** Days in calendar months: the subscription renews on the 1st. */
export interface BillingPeriod {
  /** ISO date of the next renewal. */
  renewsOn: string;
  /** Today included. */
  daysLeft: number;
  days: number;
}

export type MeterKey = "agentSeats" | "supervisorSeats" | "callMinutes" | "whatsappConversations";

export interface UsageMeter {
  key: MeterKey;
  used: number;
  limit: number;
}

/** What Home shows about the plan. */
export interface PlanUsage {
  plan: PlanId;
  active: boolean;
  renewsOn: string;
  seats: { used: number; total: number };
  meters: UsageMeter[];
}

export type DocumentType = "subscription" | "topUp" | "autoTopUp" | "planChange";
export type DocumentStatus = "due" | "paid" | "failed" | "refunded";

export interface BillingDocument {
  id: string;
  type: DocumentType;
  /** ISO date. A subscription covers the month (or the year) that starts here. */
  date: string;
  total: number;
  status: DocumentStatus;
}

export interface PaymentCard {
  brand: "Mada" | "Visa" | "Mastercard";
  /** The only digits the payment provider gives us. */
  last4: string;
  expires: { month: number; year: number };
}

export interface BillingAccount {
  viewer: OrgViewer;
  orgName: string;
  timeZone: string;
  /** Epoch ms, from the server. */
  now: number;
  period: BillingPeriod;
  current: PlanChoice;
  /** What starts at the next renewal. Same as `current` when nothing is planned. */
  renewal: PlanChoice;
  seatsUsed: { agents: number; supervisors: number };
  usage: UsageMeter[];
  balance: number;
  /** Warn when the balance is under this. */
  balanceAlert: number;
  card: PaymentCard;
  backupCard: PaymentCard | null;
  email: string;
  vatNumber: string;
  /** Newest first. */
  documents: BillingDocument[];
}

export type BillingData = { access: "none" } | ({ access: "owner" } & BillingAccount);
