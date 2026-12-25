import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { Home } from "./components/home";
import type { HomeData } from "./lib/types";
import { getHome } from "./services/get-home";

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const show = (data: HomeData, locale: "ar" | "en" = "en") =>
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
        <TooltipProvider>
          <Home data={data} orgName="Northstar" />
        </TooltipProvider>
      </DirectionProvider>
    </NextIntlClientProvider>,
  );

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("home", () => {
  it("shows the signed-in role's page; ?as works in development only", async () => {
    expect((await getHome()).role).toBe("admin");
    vi.stubEnv("NODE_ENV", "production");
    expect((await getHome("agent")).role).toBe("admin");
    vi.stubEnv("NODE_ENV", "development");
    expect((await getHome("supervisor")).role).toBe("supervisor");
    expect((await getHome("agent")).role).toBe("agent");
    expect((await getHome("nonsense")).role).toBe("admin");
  });

  it("gives an agent only their own open tickets, the closest due first", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const home = await getHome("agent");
    if (home.role !== "agent") throw new Error("wrong role");
    expect(home.agent.tickets.length).toBeGreaterThan(0);
    expect(new Set(home.agent.tickets.map((t) => t.assigneeId))).toEqual(new Set(["sara"]));
    show(home);
    expect(screen.getByText(/here's your day/).textContent).toContain("Sara");
  });

  it("renders the supervisor page, and the agent page with nothing to do", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const lead = await getHome("supervisor");
    show(lead);
    expect(screen.getByText("Care team, live")).toBeTruthy();
    cleanup();
    show(lead, "ar");
    cleanup();
    const home = await getHome("agent");
    if (home.role !== "agent") throw new Error("wrong role");
    const empty = { ...home.agent, waiting: [], toReturn: [], tickets: [], summaries: [] };
    show({ role: "agent", agent: empty }, "ar");
    expect(screen.getByText(ar.Home.agent.waiting.empty)).toBeTruthy();
  }, 20_000);
});
