import { quote } from "../lib/pricing";
import { useBillingStore as store } from "../lib/store";
import type { BillingAccount, PlanChoice } from "../lib/types";

// Stand-in for the billing API (writes). No card is charged. The real call checks that the sender is
// the Owner, works out the price again itself, and charges the card through the payment provider.

/** Above the mock receipts' numbers. The API hands out the real ones. */
let lastReceipt = 418;

export async function changePlan(account: BillingAccount, next: PlanChoice): Promise<void> {
  await new Promise((done) => setTimeout(done, 400));
  const { today, charge } = quote(account, next);
  store.setState((s) => ({
    plan: { current: today, renewal: next },
    receipts:
      charge > 0
        ? [
            {
              id: `RCP-0${++lastReceipt}`,
              type: "planChange",
              date: new Intl.DateTimeFormat("en-CA", { timeZone: account.timeZone }).format(
                account.now,
              ),
              total: charge,
              status: "paid",
            },
            ...s.receipts,
          ]
        : s.receipts,
  }));
}
