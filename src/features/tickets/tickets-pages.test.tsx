import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatCenter } from "@/features/chat-center";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { TicketDetail } from "./components/ticket-detail";
import { ticketSlots } from "./components/ticket-slots";
import { TicketsPage } from "./components/tickets-page";
import { useTicketsStore } from "./lib/tickets-store";
import type { TicketViewer } from "./lib/types";
import { getRequesters, getTicket, getTickets } from "./services/get-tickets";
import { updateTicket } from "./services/tickets";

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
const pick = async (combobox: HTMLElement, option: string) => {
  await user.click(combobox);
  await user.click(screen.getByRole("option", { name: option }));
};
const agent: TicketViewer = {
  id: "sara",
  name: "Sara",
  team: "Support & Operations",
  role: "agent",
};

beforeAll(() => {
  // What Radix menus and selects need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
beforeEach(() => useTicketsStore.setState({ tickets: {} }));
afterEach(cleanup);

describe("tickets list", () => {
  it("renders every state in both languages with no missing message", async () => {
    const [data, requesters] = await Promise.all([getTickets(), getRequesters()]);
    if (data.access === "none") throw new Error("no access");
    for (const locale of ["ar", "en"]) {
      show(<TicketsPage data={data} requesters={requesters} />, { locale });
      cleanup();
      show(<TicketsPage data={{ ...data, tickets: [] }} requesters={[]} />, { locale });
      cleanup();
      show(<TicketsPage data={data} requesters={requesters} />, { locale, search: "?q=zzz" });
      cleanup();
      show(<TicketsPage data={{ access: "none" }} requesters={[]} />, { locale });
      expect(screen.queryByRole("button")).toBeNull();
      cleanup();
    }
  });

  it("creates a ticket for a contact and shows it", async () => {
    const [data, requesters] = await Promise.all([getTickets(), getRequesters()]);
    show(<TicketsPage data={data} requesters={requesters} />, { search: "?q=INC-1061" });
    await user.click(button("Create ticket"));
    await user.click(dialog().getByRole("button", { name: "Create ticket" }));
    expect(dialog().getAllByText("This field is required")).toHaveLength(3);

    const { name } = requesters[2];
    await user.type(dialog().getByLabelText("Search by name, company or phone"), name);
    await user.click(dialog().getAllByRole("button", { name: new RegExp(name) })[0]);
    await user.type(dialog().getByLabelText("Ticket"), "Wrong invoice");
    await pick(dialog().getByRole("combobox", { name: "Category" }), "Billing");
    await user.click(dialog().getByRole("button", { name: "Create ticket" }));
    await closed();
    expect(await screen.findByRole("link", { name: "Wrong invoice" })).toHaveAttribute(
      "href",
      "/tickets/INC-1061",
    );
  });
});

describe("tickets board", () => {
  const column = (name: string) => within(screen.getByRole("region", { name }));

  it("shows every ticket in its status column, in both languages", async () => {
    const [data, requesters] = await Promise.all([getTickets(), getRequesters()]);
    if (data.access === "none") throw new Error("no access");
    for (const locale of ["ar", "en"])
      for (const search of ["?layout=board&q=zzz", "?layout=board&sort=sla", "?layout=board"]) {
        cleanup();
        show(<TicketsPage data={data} requesters={requesters} />, { locale, search });
      }
    expect(screen.getAllByRole("listitem")).toHaveLength(data.tickets.length);
    const resolved = data.tickets.find((k) => k.status === "resolved")!;
    expect(column("Done").getByRole("link", { name: resolved.subject })).toBeInTheDocument();
  });

  it("moves a ticket with the card's menu, and starts a new one in a column", async () => {
    const [data, requesters] = await Promise.all([getTickets(), getRequesters()]);
    show(<TicketsPage data={data} requesters={requesters} />);
    await user.click(button("Board"));
    await user.click(button("Move INC-1042"));
    expect(screen.queryByRole("menuitem", { name: "New" })).toBeNull();
    await user.click(screen.getByRole("menuitem", { name: "Done" }));
    expect(await screen.findByText("INC-1042 moved to Done")).toBeInTheDocument();
    expect(useTicketsStore.getState().tickets["INC-1042"].status).toBe("resolved");
    await user.click(button("Create a ticket in Waiting on customer"));
    expect(dialog().getByRole("combobox", { name: "Status" })).toHaveTextContent(
      "Waiting on customer",
    );
  });

  it("only lets an agent move their own tickets", async () => {
    const data = await getTickets(agent);
    if (data.access === "none") throw new Error("no access");
    show(<TicketsPage data={data} requesters={[]} />, { search: "?layout=board" });
    const own = data.tickets.filter((k) => k.assigneeId === agent.id);
    expect(own.length).toBeLessThan(data.tickets.length);
    expect(screen.getAllByRole("button", { name: /^Move INC/ })).toHaveLength(own.length);
  });
});

describe("ticket page", () => {
  it("renders every ticket in both languages, and the missing and no-access states", async () => {
    const data = await getTickets();
    if (data.access === "none") throw new Error("no access");
    for (const locale of ["ar", "en"]) {
      for (const { id } of data.tickets) {
        show(<TicketDetail data={await getTicket(id)} />, { locale });
        cleanup();
      }
      show(<TicketDetail data={await getTicket("INC-0")} />, { locale });
      cleanup();
      show(<TicketDetail data={await getTicket("INC-1042", null)} />, { locale });
      cleanup();
    }
  });

  it("resolves, reopens and takes a note", async () => {
    show(<TicketDetail data={await getTicket("INC-1042")} />);
    await user.click(button("Resolve"));
    expect(await screen.findByText("Status changed to Resolved")).toBeInTheDocument();
    await user.click(button("Reopen"));
    expect(await screen.findByText("Status changed to Open")).toBeInTheDocument();
    await user.click(button("Add a note"));
    await user.type(screen.getByLabelText("Note"), "Finance confirmed");
    await user.click(button("Save note"));
    expect(await screen.findByText("Finance confirmed")).toBeInTheDocument();
  });

  it("limits an agent to their own tickets, in the page and in the service", async () => {
    // INC-1053 belongs to Sara's team and nobody has it yet.
    const data = await getTicket("INC-1053", agent);
    if (data.access === "none" || !data.ticket) throw new Error("not visible");
    show(<TicketDetail data={data} />);
    expect(screen.queryByRole("button", { name: "Resolve" })).toBeNull();
    expect(screen.getByText(/You can read this ticket/)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Status" })).toBeDisabled();
    await expect(updateTicket(data.ticket, { status: "resolved" }, data)).rejects.toThrow();
    cleanup();

    show(<TicketDetail data={await getTicket("INC-1045", agent)} />);
    expect(screen.getByText("Ticket not found")).toBeInTheDocument();
  });
});

describe("chat center", () => {
  it("creates a ticket for the open customer, and lists it beside the thread", async () => {
    show(<ChatCenter tickets={ticketSlots(await getTickets())} />);
    const sidebar = () => within(screen.getByRole("complementary", { name: "Contact" }));
    const before = sidebar().getAllByRole("link").length;
    await user.click(screen.getAllByRole("button", { name: "Create ticket" })[0]);
    expect(dialog().queryByLabelText("Search by name, company or phone")).toBeNull();
    expect(dialog().getByLabelText("Contact name")).toHaveAttribute("readonly");
    await user.type(dialog().getByLabelText("Ticket"), "From the chat");
    await pick(dialog().getByRole("combobox", { name: "Category" }), "Other");
    await user.click(dialog().getByRole("button", { name: "Create ticket" }));
    await closed();
    expect(await sidebar().findByRole("link", { name: /From the chat/ })).toBeInTheDocument();
    expect(sidebar().getAllByRole("link")).toHaveLength(before + 1);
  });
});
