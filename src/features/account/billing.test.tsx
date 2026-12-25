import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { OrgViewer } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { BillingPage } from "./components/billing-page";
import { InvoicesPage } from "./components/invoices-page";
import { expiresSoon, periodAt, quote, renewalTotal } from "./lib/pricing";
import { useBillingStore } from "./lib/store";
import type { BillingData, PlanChoice } from "./lib/types";
import { getBilling } from "./services/get-billing";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/lib/csv", async (original) => ({
  ...(await original<typeof import("@/lib/csv")>()),
  downloadCsv: vi.fn(),
}));

const errors = vi.fn();
const viewer = (role: OrgViewer["role"]): OrgViewer => ({
  id: role,
  name: "Layla Alharbi",
  role,
  team: role === "supervisor" || role === "agent" ? "Care" : null,
});

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
beforeEach(() => {
  errors.mockClear();
  useBillingStore.setState({ plan: null, receipts: [] });
});
afterEach(cleanup);

function show(page: ReactNode, locale: "en" | "ar" = "en") {
  return render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "ar" ? ar : en}
      timeZone="Asia/Riyadh"
      onError={errors}
    >
      <DirectionProvider dir={locale === "ar" ? "rtl" : "ltr"}>
        <TooltipProvider>{page}</TooltipProvider>
      </DirectionProvider>
    </NextIntlClientProvider>,
  );
}

const growth: PlanChoice = { plan: "growth", cycle: "monthly", seats: 9 };
/** The day drawn in the design: 14 of 30 days left. */
const november = {
  current: growth,
  renewal: growth,
  period: periodAt(Date.parse("2026-11-17T09:00:00Z"), "Asia/Riyadh"),
};

describe("prices", () => {
  it("matches the design to the halala", () => {
    expect(november.period).toEqual({ renewsOn: "2026-12-01", daysLeft: 14, days: 30 });
    expect(quote(november, { ...growth, seats: 10 })).toMatchObject({
      net: 116_20,
      vat: 17_43,
      charge: 133_63,
      renewal: 2863_50,
      addedSeats: 1,
      later: false,
    });
    expect(renewalTotal(growth)).toBe(2577_15);
  });

  it("charges nothing today for less, and starts it at the renewal", () => {
    for (const next of [
      { ...growth, seats: 8 },
      { ...growth, plan: "starter" as const },
      { ...growth, cycle: "annual" as const },
    ]) {
      expect(quote(november, next)).toMatchObject({ charge: 0, later: true, today: growth });
    }
  });

  it("splits a bigger plan with fewer seats: the plan today, the seats later", () => {
    const next: PlanChoice = { plan: "contactCenter", cycle: "monthly", seats: 8 };
    const q = quote(november, next);
    expect(q.today).toEqual({ ...next, seats: 9 });
    expect(q.net).toBe(Math.round((9 * 100_00 * 14) / 30));
    expect(q.renewal).toBe(renewalTotal(next));
  });

  it("takes 15% off a year", () => {
    expect(renewalTotal({ ...growth, cycle: "annual" })).toBe(
      Math.round(249_00 * 9 * 12 * 0.85 * 1.15),
    );
  });

  it("counts days in the organization's time zone, over the end of the year", () => {
    // Still 30 December in UTC, already the 31st in Riyadh.
    const period = periodAt(Date.parse("2026-12-30T22:00:00Z"), "Asia/Riyadh");
    expect(period).toEqual({ renewsOn: "2027-01-01", daysLeft: 1, days: 31 });
  });

  it("warns about a card that can't pay the renewal after the next one", () => {
    const card = (month: number, year: number) => ({
      brand: "Mada" as const,
      last4: "4417",
      expires: { month, year },
    });
    expect(expiresSoon(card(1, 2027), "2027-01-01")).toBe(true);
    expect(expiresSoon(card(2, 2027), "2027-01-01")).toBe(false);
  });
});

describe("billing pages", () => {
  it.each(["admin", "supervisor", "agent"] as const)("is closed to %s", async (role) => {
    const data = await getBilling(viewer(role));
    expect(data).toEqual({ access: "none" });
    show(<BillingPage data={data} />);
    expect(screen.getByText("Only the Owner can open billing")).toBeTruthy();
  });

  it("has every word in both languages", async () => {
    const data = await getBilling(viewer("owner"));
    for (const locale of ["en", "ar"] as const) {
      show(<BillingPage data={data} />, locale);
      const label = (locale === "ar" ? ar : en).Billing.changePlan;
      fireEvent.click(screen.getAllByRole("button", { name: label })[0]);
      expect(screen.getByRole("dialog")).toBeTruthy();
      cleanup();
      show(<InvoicesPage data={data} />, locale);
      cleanup();
    }
    expect(errors.mock.calls.map(([e]) => String(e))).toEqual([]);
  });

  /** Two weeks before a renewal, so the price is the one in the design. */
  async function inNovember(): Promise<BillingData> {
    const data = await getBilling(viewer("owner"));
    if (data.access === "none") throw new Error("no access");
    return { ...data, now: Date.parse("2026-11-17T09:00:00Z"), period: november.period };
  }

  it("adds a seat, and shows it everywhere", async () => {
    show(<BillingPage data={await inNovember()} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Change plan" })[0]);
    const sheet = within(screen.getByRole("dialog"));
    expect(sheet.getByRole("button", { name: "Confirm" })).toHaveProperty("disabled", true);
    fireEvent.click(sheet.getByRole("button", { name: "Add a seat" }));
    fireEvent.click(sheet.getByRole("button", { name: "Confirm and pay SAR 133.63" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText("2 seats left")).toBeTruthy();
    const table = within(screen.getByRole("table", { name: "Invoices and receipts" }));
    expect(table.getByText("SAR 2,863.50")).toBeTruthy();
    expect(table.getByText("SAR 133.63")).toBeTruthy();
  });

  it("keeps a seat for everyone who has one", async () => {
    show(<BillingPage data={await inNovember()} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Change plan" })[0]);
    const sheet = within(screen.getByRole("dialog"));
    const fewer = sheet.getByRole("button", { name: "Remove a seat" });
    fireEvent.click(fewer);
    expect(fewer).toHaveProperty("disabled", true);
    fireEvent.click(sheet.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText(/From 1 Dec 2026: Growth, Monthly, 8 seats/)).toBeTruthy();
    expect(screen.getByText("1 seat left")).toBeTruthy();
  });

  it("exports amounts a spreadsheet can add up", async () => {
    const { downloadCsv } = await import("@/lib/csv");
    show(<InvoicesPage data={await getBilling(viewer("owner"))} />);
    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    expect(vi.mocked(downloadCsv).mock.calls[0][1]).toContain(",2577.15,Due");
  });
});
