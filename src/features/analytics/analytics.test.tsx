import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter, type OnUrlUpdateFunction } from "nuqs/adapters/testing";
import type { ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { OrgViewer } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AnalyticsPage } from "./components/analytics-page";
import { coaching } from "./data/people-reports";
import { agentSeeds } from "./data/scope";
import type { Filters } from "./lib/filters";
import { lastWeek, periodOf, share, spread, sum } from "./lib/numbers";
import { useAnalyticsStore } from "./lib/store";
import {
  reportTabs,
  type AnalyticsData,
  type Body,
  type Report,
  type ReportTab,
} from "./lib/types";
import { getAnalytics } from "./services/get-report";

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

const owner: OrgViewer = { id: "layla", name: "Layla Alharbi", role: "owner", team: null };
const supervisor: OrgViewer = {
  id: "omar-q",
  name: "Omar Alqahtani",
  role: "supervisor",
  team: "Care",
};
const agent: OrgViewer = { id: "ag-sara", name: "Sara Alotaibi", role: "agent", team: "Care" };
const all: Filters = { range: "7d", channel: null, queue: null };

const errors = vi.fn();
const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.hasPointerCapture = () => false;
});
beforeEach(() => {
  errors.mockClear();
  onUrlUpdate.mockClear();
  useAnalyticsStore.setState({ delivery: {}, exports: [], cleared: false });
});
afterEach(cleanup);

function show(data: AnalyticsData, tab: ReportTab, locale: "en" | "ar" = "en") {
  return render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "ar" ? ar : en}
      timeZone="Asia/Riyadh"
      onError={errors}
    >
      <DirectionProvider dir={locale === "ar" ? "rtl" : "ltr"}>
        <TooltipProvider>
          <NuqsTestingAdapter onUrlUpdate={onUrlUpdate}>
            <AnalyticsPage data={data} tab={tab} />
          </NuqsTestingAdapter>
        </TooltipProvider>
      </DirectionProvider>
    </NextIntlClientProvider>,
  );
}

async function reportOf(tab: ReportTab, filters: Partial<Filters> = {}, viewer = owner) {
  const data = await getAnalytics(tab, { ...all, ...filters }, viewer);
  if (data.access === "none" || !("report" in data.content)) throw new Error("no report");
  return data.content.report;
}
const metricOf = (report: Report | null, key: string) =>
  report?.metrics.find((m) => m.key === key)?.value;
function bodyOf<T extends Body["type"]>(report: Report | null, key: string, type: T) {
  const body = report?.rows.flat().find((c) => c.key === key)?.body;
  if (body?.type !== type) throw new Error(`${key} is not ${type}`);
  return body as Extract<Body, { type: T }>;
}

describe("numbers", () => {
  it("splits a total without losing any", () => {
    expect(spread(10, [1, 1, 1])).toEqual([4, 3, 3]);
    expect(sum(spread(2340, [14, 18, 17, 21, 19, 6, 5]))).toBe(2340);
    expect(spread(5, [0, 0])).toEqual([0, 0]);
  });

  it("has no share of nothing", () => {
    expect(share(1, 0)).toBeNull();
    expect(share(138, 2340)).toBe(5.9);
  });

  it("covers full days up to yesterday, in the organization's time zone", () => {
    // 22:30 on 24 December in UTC is already the 25th in Riyadh.
    const now = Date.parse("2026-12-24T22:30:00Z");
    expect(periodOf("7d", now, "Asia/Riyadh")).toMatchObject({
      from: "2026-12-18",
      to: "2026-12-24",
    });
    expect(periodOf("4w", now, "Asia/Riyadh").points).toHaveLength(4);
    expect(lastWeek(now, "Asia/Riyadh")).toMatchObject({ from: "2026-12-13", to: "2026-12-19" });
  });
});

describe("reports", () => {
  it("adds up: every breakdown matches the number above it", async () => {
    for (const filters of [{}, { channel: "whatsapp" as const }, { queue: "billing" }]) {
      const report = await reportOf("conversations", filters);
      const total = metricOf(report, "newConversations");
      expect(
        sum(bodyOf(report, "firstReplyTime", "chart").points.map((p) => p.values.replies!)),
      ).toBe(total);
      expect(
        sum(bodyOf(report, "perAgent", "table").rows.map((r) => Number(r.cells.handled))),
      ).toBe(total);
    }
    const calls = await reportOf("calls");
    const rows = bodyOf(calls, "byNumber", "table").rows;
    expect(sum(rows.map((r) => Number(r.cells.missed)))).toBe(metricOf(calls, "missed"));
  });

  it("says the same number on every page", async () => {
    const overview = await reportOf("overview");
    const calls = await reportOf("calls");
    expect(metricOf(overview, "calls")).toBe(metricOf(calls, "calls"));
    expect(metricOf(overview, "answerRate")).toBe(85);
  });

  it("has no calls on a chat channel, instead of zeros", async () => {
    expect(await reportOf("calls", { channel: "whatsapp" })).toBeNull();
    expect(metricOf(await reportOf("overview", { channel: "whatsapp" }), "calls")).toBeNull();
  });

  it("finds each agent's number furthest behind the median", () => {
    const list = agentSeeds.map((a) => ({ ...a, name: a.id, team: null }));
    const rows = coaching(list).rows;
    expect(rows[0].id).toBe("ag-faisal");
    expect(rows[0].cells.weakest).toMatchObject({ badge: "firstReply" });
  });
});

describe("access", () => {
  it("is closed to agents", async () => {
    expect(await getAnalytics("overview", all, agent)).toEqual({ access: "none" });
    show({ access: "none" }, "overview");
    expect(screen.getByText("You can't open Analytics")).toBeTruthy();
  });

  it("counts only the supervisor's own team", async () => {
    const data = await getAnalytics("agents", all, supervisor);
    if (data.access === "none") throw new Error("no access");
    expect(data.team).toBe("Care");
    expect(data.queues.map((q) => q.id)).toEqual(["support-ar", "web-chat"]);
    const text = JSON.stringify(data);
    expect(text).toContain("Nora Alshehri");
    expect(text).not.toContain("Khalid Almutairi");
    const own = metricOf(await reportOf("calls", {}, supervisor), "calls")!;
    expect(own).toBeLessThan(2340);
  });

  it("ignores a queue the supervisor can't see", async () => {
    const plain = await reportOf("calls", {}, supervisor);
    expect(await reportOf("calls", { queue: "billing" }, supervisor)).toEqual(plain);
  });

  it("keeps the organization's weekly report and other people's reports from a supervisor", async () => {
    const weekly = await getAnalytics("weekly", all, supervisor);
    expect(weekly).toMatchObject({ content: { weekly: null } });
    const reports = await getAnalytics("reports", all, supervisor);
    if (reports.access === "none" || reports.content.tab !== "reports") throw new Error("no list");
    expect(reports.content.library.saved.map((r) => r.id)).toEqual(["scorecard"]);
  });
});

describe("pages", () => {
  it.each(reportTabs)(
    "%s has every word in both languages",
    async (tab) => {
      const lists = [
        await getAnalytics(tab, all, owner),
        await getAnalytics(tab, { ...all, range: "4w", channel: "voice" }, owner),
        await getAnalytics(tab, all, supervisor),
      ];
      for (const data of lists) {
        for (const locale of ["en", "ar"] as const) {
          show(data, tab, locale);
          cleanup();
        }
      }
      expect(errors.mock.calls.map(([e]) => String(e))).toEqual([]);
    },
    30_000,
  );

  it("filters everything to a channel from its row", async () => {
    show(await getAnalytics("channels", all, owner), "channels");
    const table = screen.getByRole("table", { name: "Per-channel performance" });
    fireEvent.click(within(table).getByRole("button", { name: "WhatsApp" }));
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    expect(onUrlUpdate.mock.calls[0][0].queryString).toBe("?channel=whatsapp");
  });

  it("offers to clear the filters when nothing matches", async () => {
    show(await getAnalytics("calls", { ...all, channel: "email" }, owner), "calls");
    expect(screen.getByText("No data for this period")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export" })).toHaveProperty("disabled", true);
  });

  it("exports what the page shows, and lists the file", async () => {
    const { downloadCsv } = await import("@/lib/csv");
    show(await getAnalytics("calls", all, owner), "calls");
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    const [name, csv] = vi.mocked(downloadCsv).mock.calls.at(-1)!;
    expect(name).toMatch(/^analytics-calls-\d{4}-\d\d-\d\d\.csv$/);
    expect(csv).toContain('Total calls,"2,340"');
    expect(csv).toContain("+966 11 234 5678");
    expect(csv).not.toMatch(/[\u2066-\u2069]/);
    cleanup();
    show(await getAnalytics("reports", all, owner), "reports");
    expect(screen.getByText(name)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(screen.getByText("No downloads yet")).toBeTruthy());
  });

  it("switches a delivery off", async () => {
    show(await getAnalytics("reports", all, owner), "reports");
    fireEvent.click(screen.getByRole("switch", { name: "Send “Breach log” on schedule" }));
    const row = within(screen.getByRole("table", { name: "Saved reports" }))
      .getByText("Breach log")
      .closest("tr")!;
    expect(within(row).getByText("Manual")).toBeTruthy();
  });
});
