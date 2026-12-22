import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { ContactPageHeader } from "./components/contact-page-header";
import { ContactProfile } from "./components/contact-profile";
import { ContactsPage } from "./components/contacts-page";
import { useListQuery } from "./hooks/use-list-href";
import { noEdits, useContactsStore } from "./lib/contacts-store";
import type { ContactsAccess, ContactsData } from "./lib/types";
import { getContact, getContacts } from "./services/get-contacts";

const push = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push }),
  usePathname: () => "/contacts",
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

let data: ContactsData;
const user = userEvent.setup();
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const openMenu = async (name: string, item: string) => {
  await user.click(button(`Actions for ${name}`));
  await user.click(await screen.findByRole("menuitem", { name: item }));
};
const access = (patch: Partial<ContactsAccess>) => ({
  ...data,
  access: { ...data.access, ...patch },
});

beforeAll(async () => {
  // What Radix menus and selects need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  data = await getContacts();
});
beforeEach(() => {
  useContactsStore.setState(noEdits);
  useListQuery.setState({ query: "" });
  push.mockClear();
});
afterEach(cleanup);

describe("contacts page", () => {
  it("renders both views in both languages with no missing message", () => {
    for (const locale of ["ar", "en"])
      for (const search of ["", "?tab=blocked", "?q=zzz", "?tab=blocked&q=zzz"]) {
        show(<ContactsPage data={data} />, { locale, search });
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
          locale === "ar" ? "جهات الاتصال" : "Contacts",
        );
        cleanup();
      }
  });

  it("pages, searches, and clears a search with no results", async () => {
    show(<ContactsPage data={data} />);
    expect(screen.getByText(/Showing/)).toHaveTextContent("Showing 1–10 of 26");
    await user.click(button("Next"));
    await waitFor(() => expect(screen.getByText(/Showing/)).toHaveTextContent("11–20 of 26"));
    fireEvent.change(screen.getByPlaceholderText(/Search contacts/), { target: { value: "zzz" } });
    expect(await screen.findByText("No contacts match")).toBeInTheDocument();
    await user.click(button("Clear filters"));
    await waitFor(() => expect(screen.getByText(/Showing/)).toHaveTextContent("1–10 of 26"));
  });

  it("shows the empty state, and nothing at all without permission", () => {
    show(<ContactsPage data={{ ...data, contacts: [], blocks: [] }} />);
    expect(screen.getByText("No contacts yet")).toBeInTheDocument();
    cleanup();
    show(<ContactsPage data={access({ view: false })} />);
    expect(screen.queryByText("Noura Alqahtani")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("leaves out what the role can't do", async () => {
    show(<ContactsPage data={access({ block: false, delete: false, transfer: false })} />);
    expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Export" })).toBeNull();
    await user.click(button("Actions for Noura Alqahtani"));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual(["Edit contact", "Merge with… Soon"]);
    expect(items[1]).toHaveAttribute("aria-disabled", "true");
  });
});

describe("add, block and delete", () => {
  it("refuses a phone another contact has, then adds the contact", async () => {
    show(<ContactsPage data={data} />);
    await user.click(button("New contact"));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Sara New");
    const phone = within(dialog).getByLabelText("Phone");
    await user.type(phone, "0552041187");
    await user.click(within(dialog).getByRole("button", { name: "Add contact" }));
    expect(await within(dialog).findByText(/belongs to/)).toHaveTextContent("Noura Alqahtani");

    await user.clear(phone);
    await user.type(phone, "055 111 2223");
    await user.click(within(dialog).getByRole("button", { name: "Add contact" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 });
    expect(await screen.findByText(/was added/)).toHaveTextContent("Sara New was added");
    expect(Object.values(useContactsStore.getState().saved)[0].phone).toBe("+966551112223");
  });

  it("blocks a contact from its menu and unblocks it from the blocked list", async () => {
    show(<ContactsPage data={data} />);
    await openMenu("Noura Alqahtani", "Block contact");
    await user.click(await screen.findByRole("button", { name: "Block contact" }));
    expect(await screen.findByText(/is blocked/, {}, { timeout: 2000 })).toBeInTheDocument();

    await user.click(button("More options"));
    await user.click(await screen.findByRole("menuitem", { name: "Blocked contacts · 6" }));
    await user.click(await screen.findByRole("button", { name: "Unblock Noura Alqahtani" }));
    await user.click(await screen.findByRole("button", { name: "Unblock" }));
    expect(await screen.findByText(/· 5 blocked/, {}, { timeout: 2000 })).toBeVisible();

    await user.click(button("Back to all contacts"));
    expect(await screen.findByText(/Showing/)).toHaveTextContent("Showing 1–10 of 26");
  });

  it("deletes only after the confirmation", async () => {
    show(<ContactsPage data={data} />);
    await openMenu("Khalid Yasser", "Delete contact");
    expect(useContactsStore.getState().deleted).toEqual([]);
    await user.click(await screen.findByRole("button", { name: "Delete contact" }));
    await waitFor(() => expect(screen.getByText(/Showing/)).toHaveTextContent("of 25"), {
      timeout: 2000,
    });
  });
});

describe("import", () => {
  const pick = async (name: string, content: BlobPart) => {
    await act(async () => {
      fireEvent.change(screen.getByTestId("csv-file"), {
        target: { files: [new File([content], name)] },
      });
    });
  };

  it("refuses other files, reviews the CSV, then imports it", async () => {
    show(<ContactsPage data={data} />);
    await user.click(button("Import"));
    await pick("list.xlsx", "x");
    expect(await screen.findByText(/This isn't a CSV file/)).toBeInTheDocument();

    await pick("list.csv", "Name,Phone\nHani,0561234567\nNoura,0552041187\nBad,055");
    expect(await screen.findByText("Phone is too short")).toBeInTheDocument();
    expect(useContactsStore.getState().saved).toEqual({});
    await user.click(button("Import 2 contacts"));
    expect(
      await screen.findByText("2 contacts imported", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(Object.values(useContactsStore.getState().saved)).toHaveLength(2);
  });
});

describe("contact profile", () => {
  it("shows the customer in both languages, blocked or with a conversation", async () => {
    for (const locale of ["ar", "en"])
      for (const id of ["ct-1", "ct-7"]) {
        show(<ContactProfile data={await getContact(id)} />, { locale });
        expect(screen.queryByText(/isn't here/)).toBeNull();
        expect(
          screen.queryByRole("button", { name: locale === "en" ? "Unblock" : "إلغاء الحظر" }) !==
            null,
        ).toBe(id === "ct-7");
        cleanup();
      }
  });

  it("links back to the list with its search, filters and page", async () => {
    show(<ContactsPage data={data} />, { search: "?q=example&channel=call&page=2" });
    cleanup();
    const profile = await getContact("ct-11");
    show(<ContactPageHeader data={profile} />);
    const href = screen.getByRole("link", { name: "Contacts" }).getAttribute("href")!;
    const url = new URL(href, "http://x");
    expect(url.pathname).toBe("/contacts");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "example",
      channel: "call",
      page: "2",
    });
    expect(screen.getByText("Reem Alharbi")).toBeInTheDocument();
    cleanup();
    show(<ContactProfile data={profile} />);
    expect(screen.getByRole("link", { name: "Back to contacts" })).toHaveAttribute("href", href);
  });

  it("says when the contact doesn't exist", async () => {
    show(<ContactProfile data={await getContact("nope")} />);
    expect(screen.getByText("This contact isn't here")).toBeInTheDocument();
  });

  it("goes back to the list after a delete", async () => {
    show(<ContactProfile data={await getContact("ct-1")} />);
    await openMenu("Noura Alqahtani", "Delete contact");
    await user.click(await screen.findByRole("button", { name: "Delete contact" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/contacts"), { timeout: 2000 });
  });
});
