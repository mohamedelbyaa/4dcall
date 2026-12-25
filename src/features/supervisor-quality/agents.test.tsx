import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { OrgViewer } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AddAgentPage } from "./components/add-agent/add-agent-page";
import { AgentProfile } from "./components/agent-profile/agent-profile";
import { AgentsPage } from "./components/agents/agents-page";
import {
  agentStats,
  draftProblems,
  filterAgents,
  isUnrouted,
  lateMinutes,
  NO_QUEUE,
  toAgents,
  weekTotals,
  workedMinutes,
} from "./lib/agents";
import { noAgentEdits, useAgentsStore } from "./lib/store";
import type { AgentsData, ShiftDay } from "./lib/types";
import { emptyDraft } from "./services/agents";
import { getAgent, getAgents } from "./services/get-agents";

const push = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push }),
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
const agentViewer: OrgViewer = { ...supervisor, id: "ag-nora", role: "agent" };
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const pick = async (label: string | RegExp, option: string | RegExp) => {
  await user.click(screen.getByRole("combobox", { name: label }));
  await user.click(await screen.findByRole("option", { name: option }));
};

let data: Exclude<AgentsData, { access: "none" }>;
const agentsOf = (d: typeof data) => toAgents(d.people, d.details, d.queues, d.live);

beforeAll(async () => {
  // What Radix menus and selects need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.scrollTo = () => {};
  const loaded = await getAgents();
  if (loaded.access === "none") throw new Error("no access");
  data = loaded;
});
beforeEach(() => {
  useAgentsStore.setState(noAgentEdits);
  push.mockClear();
});
afterEach(cleanup);

describe("agents", () => {
  it("gives a supervisor their own team only, and an agent nothing", async () => {
    const own = await getAgents(supervisor);
    if (own.access === "none") throw new Error("no access");
    expect(own.access).toBe("view");
    expect(new Set(agentsOf(own).map((a) => a.person.team))).toEqual(new Set(["Care"]));
    expect(own.live.every((a) => own.people.some((p) => p.id === a.id))).toBe(true);
    expect(own.queues.every((q) => q.team === "Care")).toBe(true);
    expect(await getAgents(agentViewer)).toEqual({ access: "none" });
    const other = await getAgent("ag-yousef", supervisor);
    expect(other.access !== "none" && other.report).toBeNull();
  });

  it("lists agents only, and finds the ones no work reaches", () => {
    const agents = agentsOf(data);
    expect(agents.every((a) => a.person.role === "agent")).toBe(true);
    const lost = agents.filter(isUnrouted);
    expect(lost.length).toBeGreaterThan(0);
    expect(agentStats(agents).unrouted).toBe(lost.length);
    const none = { q: "", team: null, status: null, queue: null, skill: null };
    expect(filterAgents(agents, { ...none, queue: NO_QUEUE })).toHaveLength(lost.length);
    expect(filterAgents(agents, { ...none, q: "1042" }).map((a) => a.id)).toEqual(["ag-nora"]);
  });

  it("counts breaks as worked time, and being late not", () => {
    const day: ShiftDay = {
      date: "2026-12-21",
      shift: { name: "A", from: 480, to: 960 },
      parts: [
        { kind: "late", from: 480, to: 504 },
        { kind: "worked", from: 504, to: 780 },
        { kind: "break", from: 780, to: 810 },
      ],
      breaks: 30,
    };
    expect(workedMinutes(day)).toBe(306);
    expect(lateMinutes(day)).toBe(24);
    expect(weekTotals({ last: [], this: [day], next: [] })).toEqual({
      planned: 480,
      shifts: 1,
      worked: 306,
    });
  });

  it("needs a queue for an agent, but not for an admin", () => {
    const draft = { ...emptyDraft("Care"), name: "Rana", email: "r@x.sa" };
    const ok = { email: true, mobile: true };
    expect(draftProblems(draft, ok)).toEqual({ details: [], routing: ["queue"] });
    expect(draftProblems({ ...draft, role: "admin", team: "" }, ok)).toEqual({
      details: [],
      routing: [],
    });
  });
});

describe("pages", () => {
  it("adds a skill to the ticked agents", async () => {
    show(<AgentsPage data={data} />, { search: "?q=nora" });
    await user.click(screen.getByRole("checkbox", { name: /Nora/ }));
    await user.click(button("Add skill"));
    await pick("Skill", "Technical");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Save skill" }),
    );
    expect(await screen.findByText("Skill saved for 1 agent")).toBeTruthy();
    const { skills } = useAgentsStore.getState().details["ag-nora"].routing;
    expect(skills.at(-1)).toMatchObject({ name: "Technical", level: "good" });
  });

  it("hides every change from a supervisor", async () => {
    const own = await getAgents(supervisor);
    show(<AgentsPage data={own} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByText("Add agent")).toBeNull();
    cleanup();
    show(<AddAgentPage data={own} />);
    expect(screen.getByText("Only an admin can add agents")).toBeTruthy();
    cleanup();
    show(<AgentProfile data={await getAgent("ag-nora", supervisor)} />, {
      search: "?tab=channels",
    });
    for (const s of screen.getAllByRole("switch"))
      expect((s as HTMLButtonElement).disabled).toBe(true);
  });

  it("invites an agent step by step", async () => {
    show(<AddAgentPage data={data} />);
    await user.click(button("Continue"));
    expect(screen.getByText("Enter a name.")).toBeTruthy();
    await user.type(screen.getByLabelText("Full name *"), "Rana Alqahtani");
    await user.type(screen.getByLabelText("Work email *"), "nora.alshehri@northstar.sa");
    expect(screen.getByText("Someone already uses this email.")).toBeTruthy();
    await user.clear(screen.getByLabelText("Work email *"));
    await user.type(screen.getByLabelText("Work email *"), "rana@northstar.sa");
    await user.click(button("Continue"));
    await user.click(button("Continue"));
    await user.click(button("Continue"));
    expect(screen.getByText("Pick at least one queue.")).toBeTruthy();
    await pick("Add queue", "Billing");
    await user.click(button("Continue"));
    await user.click(button("Send invite"));
    await waitFor(() => expect(push).toHaveBeenCalled(), { timeout: 4000 });
    const [added] = Object.values(useAgentsStore.getState().details);
    expect(push).toHaveBeenCalledWith(`/agents/${added.id}`);
    show(<AgentsPage data={data} />, { search: "?q=rana" });
    expect(screen.getAllByText("Billing").length).toBeGreaterThan(0);
    // Many typed characters and three mock calls of half a second.
  }, 20_000);

  it("shows an unknown agent as not found", async () => {
    show(<AgentProfile data={await getAgent("nobody")} />);
    expect(screen.getByText("Agent not found")).toBeTruthy();
  });

  it.each(["en", "ar"])(
    "renders every page and tab in %s",
    async (locale) => {
      const nora = await getAgent("ag-nora");
      for (const ui of [
        <AgentsPage key="a" data={data} />,
        <AgentsPage key="b" data={{ access: "none" }} />,
        <AddAgentPage key="c" data={data} />,
        <AgentProfile key="d" data={{ access: "none", id: "x" }} />,
      ]) {
        show(ui, { locale });
        cleanup();
      }
      for (const tab of ["overview", "performance", "channels", "schedule", "activity"]) {
        show(<AgentProfile data={nora} />, { locale, search: `?tab=${tab}` });
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Nora Alshehri");
        cleanup();
      }
    },
    20_000,
  );
});
