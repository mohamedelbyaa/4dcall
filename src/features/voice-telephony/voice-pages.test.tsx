import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OrganizationTabs } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { NumbersPage } from "./components/numbers/numbers-page";
import { QueueDetail } from "./components/queues/queue-detail";
import { QueuesPage } from "./components/queues/queues-page";
import { numbers as serverNumbers } from "./data/numbers";
import type { NumbersData } from "./lib/numbers";
import { noVoiceEdits, useVoiceStore } from "./lib/voice-store";
import { getNumbers } from "./services/get-numbers";
import { getQueue, getQueues } from "./services/get-queues";

vi.mock("@/i18n/navigation", () => ({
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
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const dialog = () => within(screen.getByRole("dialog"));
const closed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
const tick = (name: string) => user.click(screen.getByRole("checkbox", { name: `Select ${name}` }));
const tabs = <OrganizationTabs active="queues" />;

let numbers: Exclude<NumbersData, { access: "none" }>;
beforeAll(async () => {
  // What Radix menus and selects need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  const data = await getNumbers();
  if (data.access !== "none") numbers = data;
});
beforeEach(() => useVoiceStore.setState(noVoiceEdits));
afterEach(cleanup);

describe("phone numbers", () => {
  it("renders every state in both languages with no missing message", () => {
    for (const locale of ["ar", "en"]) {
      show(<NumbersPage data={numbers} />, { locale });
      cleanup();
      show(<NumbersPage data={numbers} />, { locale, search: "?q=zzz" });
      cleanup();
      show(<NumbersPage data={{ ...numbers, numbers: [] }} />, { locale });
      cleanup();
      show(<NumbersPage data={{ access: "none" }} />, { locale });
      expect(screen.queryByRole("button")).toBeNull();
      cleanup();
    }
  });

  it("only shows the list to someone who can't manage it", () => {
    show(<NumbersPage data={{ ...numbers, access: "view" }} />);
    expect(screen.getAllByRole("row")).toHaveLength(9);
    expect(screen.queryByRole("button", { name: "Add a number" })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("clears a search with no results", async () => {
    show(<NumbersPage data={numbers} />, { search: "?q=zzz" });
    expect(screen.getByText("No results match")).toBeInTheDocument();
    await user.click(button("Clear filters"));
    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(9));
  });

  it("buys a number without a flow, then shows it as not reaching anyone", async () => {
    show(<NumbersPage data={numbers} />);
    await user.click(button("Add a number"));
    expect(dialog().getByRole("radio", { name: /Port the number/ })).toBeDisabled();
    await user.click(dialog().getByRole("button", { name: "Continue" }));
    const [first] = await dialog().findAllByRole("radio");
    expect(dialog().getByRole("button", { name: "Continue" })).toBeDisabled();
    await user.click(first);
    await user.click(dialog().getByRole("button", { name: "Continue" }));
    expect(dialog().getByText("SAR 350 a month")).toBeInTheDocument();
    await user.click(dialog().getByRole("button", { name: "Buy number" }));
    await closed();
    expect(screen.getAllByRole("row")).toHaveLength(10);
    expect(screen.getAllByText("No flow")).toHaveLength(2);
  });

  it("pauses a number, and changes nothing on one that is porting", async () => {
    show(<NumbersPage data={numbers} />);
    await tick("+966 9200 44556");
    expect(button("Pause")).toBeDisabled();
    expect(button("Release")).toBeDisabled();
    await tick("+966 11 234 5678");
    await user.click(button("Pause"));
    await user.click(dialog().getByRole("button", { name: "Pause" }));
    await closed();
    expect(Object.values(useVoiceStore.getState().numbers)).toEqual([
      { ...serverNumbers[1], paused: true },
    ]);
  });

  it("asks before releasing", async () => {
    show(<NumbersPage data={numbers} />);
    await tick("+966 11 234 5678");
    await user.click(button("Release"));
    expect(dialog().getByRole("heading")).toHaveTextContent("Release +966 11 234 5678?");
    await user.click(dialog().getByRole("button", { name: "Cancel" }));
    expect(useVoiceStore.getState().released).toEqual([]);
    await user.click(button("Release"));
    await user.click(dialog().getByRole("button", { name: "Release" }));
    await closed();
    expect(screen.getAllByRole("row")).toHaveLength(8);
  });
});

describe("queues", () => {
  it("renders every state in both languages with no missing message", async () => {
    const data = await getQueues("manage");
    if (data.access === "none") throw new Error();
    for (const locale of ["ar", "en"]) {
      for (const d of [data, { ...data, queues: [] }, { access: "none" as const }]) {
        show(<QueuesPage data={d} tabs={tabs} />, { locale });
        cleanup();
      }
      for (const [id, access] of [
        ["support-ar", "manage"],
        ["support-ar", "members"],
        ["billing", "members"],
        ["billing", "none"],
        ["nope", "manage"],
      ] as const) {
        show(<QueueDetail data={await getQueue(id, access)} />, { locale });
        cleanup();
      }
    }
  });

  it("adds a queue", async () => {
    show(<QueuesPage data={await getQueues("manage")} tabs={tabs} />);
    await user.click(button("Add queue"));
    await user.click(dialog().getByRole("button", { name: "Add queue" }));
    expect(dialog().getByText("Enter a name.")).toBeInTheDocument();
    await user.type(dialog().getByLabelText("Name"), "Billing");
    await user.click(dialog().getByRole("button", { name: "Add queue" }));
    expect(await dialog().findByText("A queue already has this name.")).toBeInTheDocument();
    await user.type(dialog().getByLabelText("Name"), " VIP");
    await user.click(dialog().getByRole("button", { name: "Add queue" }));
    await closed();
    expect(screen.getByRole("link", { name: "Billing VIP" })).toBeInTheDocument();
  });

  it("lets a supervisor change members but not rules", async () => {
    show(<QueuesPage data={await getQueues("members")} tabs={tabs} />);
    expect(screen.queryByRole("button", { name: "Add queue" })).toBeNull();
    await tick("Web chat");
    expect(button("Add agents")).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
    cleanup();

    show(<QueueDetail data={await getQueue("support-ar", "members")} />);
    expect(screen.getByRole("combobox", { name: "Strategy" })).toBeDisabled();
    expect(button("Save changes")).toBeDisabled();
    await user.click(button("Remove Nora Alshehri"));
    await user.click(button("Save changes"));
    await waitFor(
      () => expect(useVoiceStore.getState().queues["support-ar"]?.members).toHaveLength(13),
      { timeout: 3000 },
    );
    await waitFor(() => expect(button("Save changes")).toBeDisabled());
  });

  it("keeps changes as a draft until saved", async () => {
    show(<QueueDetail data={await getQueue("web-chat", "manage")} />);
    await user.click(button("Add agents"));
    await user.click(dialog().getByRole("checkbox", { name: /Majed/ }));
    await user.click(dialog().getByRole("button", { name: "Add 1 agent" }));
    await closed();
    expect(screen.getByText("Majed Alomari")).toBeInTheDocument();
    expect(useVoiceStore.getState().queues).toEqual({});
    await user.click(button("Discard changes"));
    expect(screen.queryByText("Majed Alomari")).toBeNull();
  });
});
