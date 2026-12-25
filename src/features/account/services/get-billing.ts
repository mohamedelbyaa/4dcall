import { areaAccessOf, getOrgProfile, getViewer, type OrgViewer } from "@/features/organization";
import { accountAt } from "../data/mock-data";
import { metersOf, seatsInUse } from "../lib/pricing";
import type { BillingData, PlanUsage } from "../lib/types";

// Stand-in for the billing API (reads). The server checks the role: only the Owner gets prices,
// invoices and payment details.

export async function getBilling(as?: OrgViewer): Promise<BillingData> {
  const viewer = as ?? (await getViewer());
  if (!areaAccessOf(viewer.role, "billing").view) return { access: "none" };
  const org = await getOrgProfile(viewer);
  if (org.access === "none") return { access: "none" };
  return {
    access: "owner",
    viewer,
    orgName: org.profile.name,
    ...accountAt(org.now, org.timeZone),
  };
}

/** Plan name and allowances for Home, which Admins see too: no prices. */
export async function getPlanUsage(timeZone: string): Promise<PlanUsage> {
  const account = accountAt(Date.now(), timeZone);
  return {
    plan: account.current.plan,
    active: true,
    renewsOn: account.period.renewsOn,
    seats: { used: seatsInUse(account), total: account.current.seats },
    meters: metersOf(account),
  };
}
