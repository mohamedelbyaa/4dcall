import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { OrgViewer } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AgentsLivePage } from "./components/live/agents-live";
import { LiveCallsPage } from "./components/live/live-calls";
import { Wallboard } from "./components/live/wallboard";
import { toAgents } from "./lib/agents";
import {
  crowdedQueue,
  IDLE_SECONDS,
  liveAgents,
  presence,
  queueTotals,
  type LoadedLive,
} from "./lib/live";
import { noAgentEdits, useAgentsStore } from "./lib/store";
import { getLive } from "./services/get-live";

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const show = (ui: React.ReactNode, { locale = "en", search = "" } = {}) =>
  render(
    <NextIntlClientProvider
      locale={locale}
      timeZone="Asia/Riyadh"
      messages={locale === "en" ? en : ar}
      onError={(e) => {
        throw e;
      }}
    >
      <DirectionProvider dir={locale === "ar" ? "rtl" : "ltr"}>
        <NuqsTestingAdapter searchParams={search} hasMemory>
          <TooltipProvider>{ui}</TooltipProvider>
          <AppToaster />
        </NuqsTestingAdapter>
      </DirectionProvider>
    </NextIntlClientProvider>,
  );

const user = userEvent.setup();
const supervisor: OrgViewer = {
  id: "omar-q",
  name: "Omar Alqahtani",
  role: "supervisor",
  team: "Care",
};
const load = async (viewer?: OrgViewer) => (await getLive(viewer)) as LoadedLive;

beforeEach(() => useAgentsStore.setState(noAgentEdits));
afterEach(cleanup);

describe("live numbers", () => {
  it("weighs the service level by calls and counts abandoned calls", async () => {
    const [first, second] = (await load()).queues;
    const queues = [
      { ...first, live: { ...first.live, serviceLevel: 100, abandonRate: 0, avgWait: 10 } },
      { ...second, live: { ...second.live, serviceLevel: 50, abandonRate: 50, avgWait: 40 } },
    ];
    const totals = queueTotals(queues, { [first.id]: 30, [second.id]: 10 });
    expect(totals.serviceLevel).toBe(87.5);
    expect(totals.abandoned).toBe(10);
    expect(totals.abandonRate).toBe(20);
    expect(totals.answerRate).toBe(80);
    expect(totals.avgWait).toBe(17.5);
    expect(queueTotals([], {})).toMatchObject({ waiting: 0, longest: 0, serviceLevel: null });
  });

  it("names the crowded queue with the longest wait, never a paused one", async () => {
    const [queue] = (await load()).queues;
    const make = (id: string, waiting: number, longestWait: number, paused = false) => ({
      ...queue,
      id,
      paused,
      live: { ...queue.live, waiting, longestWait },
    });
    expect(crowdedQueue([make("a", 4, 900)])).toBeUndefined();
    expect(crowdedQueue([make("a", 5, 10), make("b", 6, 90), make("c", 9, 99, true)])?.id).toBe(
      "b",
    );
  });

  it("starts a changed state at once, or after the call", async () => {
    const data = await load();
    const agents = toAgents(data.people, data.details, data.queues, data.live);
    const at = new Date(data.now).toISOString();
    const change = { state: "break" as const, reason: "x", at };
    const later = data.now + 60_000;
    const live = liveAgents(
      agents,
      { "ag-nora": { ...change, later: true }, "ag-omar": { ...change, later: false } },
      later,
      data.now,
    );
    const find = (id: string) => live.find((a) => a.id === id);
    expect(find("ag-nora")).toMatchObject({ status: "onCall", next: "break" });
    expect(find("ag-omar")).toMatchObject({ status: "break", seconds: 60 });
    expect(presence(live).idle.every((a) => a.seconds > IDLE_SECONDS)).toBe(true);
  });
});

describe("live access", () => {
  it("gives a supervisor only the own team, and an agent nothing", async () => {
    const data = await load(supervisor);
    expect(data.people.every((p) => p.team === "Care")).toBe(true);
    const ids = new Set(data.people.map((p) => p.id));
    expect(data.calls.length).toBeGreaterThan(0);
    expect(data.calls.every((c) => ids.has(c.agentId))).toBe(true);
    expect((await getLive({ ...supervisor, role: "agent" })).access).toBe("none");
  });

  it("explains a missing permission", async () => {
    show(<LiveCallsPage data={{ access: "none" }} />);
    expect(screen.getByText(en.Live.noAccess.title)).toBeTruthy();
  });
});

describe("live pages", () => {
  it("shows no customer names on the wallboard", async () => {
    const data = await load();
    show(<Wallboard data={data} />);
    for (const { customer } of data.calls) expect(screen.queryByText(customer)).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Billing");
  });

  it("joins a call, switches how, and leaves", async () => {
    show(<LiveCallsPage data={await load()} />);
    await user.click(screen.getByRole("button", { name: "Whisper: Huda Aldosari" }));
    await screen.findByText(en.Live.calls.inCall.whisper);
    await user.click(screen.getByRole("button", { name: "Barge" }));
    await screen.findByText(en.Live.calls.inCall.barge);
    await user.click(screen.getByRole("button", { name: "Leave" }));
    expect(useAgentsStore.getState().monitoring).toBeNull();
  }, 20_000);

  it("needs a reason to change a state, and waits for the call to end", async () => {
    show(<AgentsLivePage data={await load()} />);
    await user.click(screen.getByRole("button", { name: "Change the status of Huda Aldosari" }));
    const dialog = within(screen.getByRole("dialog"));
    const submit = dialog.getByRole("button", { name: "Change status" }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    await user.type(dialog.getByLabelText("Reason"), "Team meeting");
    await user.click(submit);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(useAgentsStore.getState().states["ag-huda"]).toMatchObject({
      reason: "Team meeting",
      later: true,
    });
  }, 20_000);

  it("renders in Arabic, also when empty", async () => {
    const data = { ...(await load()), calls: [], waiting: [], atRisk: [], queues: [] };
    for (const ui of [
      <Wallboard key="w" data={data} />,
      <LiveCallsPage key="c" data={data} />,
      <AgentsLivePage key="a" data={data} />,
    ]) {
      show(ui, { locale: "ar" });
      cleanup();
    }
    show(<LiveCallsPage data={data} />, { locale: "ar", search: "?view=waiting" });
    expect(screen.getByText(ar.Live.calls.noWaiting)).toBeTruthy();
  }, 20_000);
});
