import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { OrgViewer } from "@/features/organization";
import { useSoftphone } from "@/features/voice-telephony";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AccountMenu } from "./components/account-menu/account-menu";
import { ContactSupport } from "./components/help/contact-support";
import { HelpArticle } from "./components/help/help-article";
import { HelpCenter } from "./components/help/help-center";
import { SupportRequests } from "./components/help/support-requests";
import { NotificationsPage } from "./components/notifications/notifications-page";
import { ProfilePage } from "./components/profile/profile-page";
import { SearchPalette } from "./components/search/search-palette";
import { defaultNotifications } from "./data/profile";
import { supportRequestsAt } from "./data/support";
import { fileProblem, filterRequests, findArticles, inRequestTab, topicCount } from "./lib/help";
import { groupBy, inTab, unreadCount } from "./lib/notifications";
import { useNotificationStore } from "./lib/notifications-store";
import { usePalette } from "./lib/palette-store";
import {
  checkPersonal,
  passwordRules,
  photoProblem,
  profileSections,
  setCell,
  strongPassword,
} from "./lib/profile";
import { useProfileStore } from "./lib/profile-store";
import { completePhone, isPhoneQuery, readKeys, splitMatch, ticketNumber } from "./lib/search";
import { useSupportStore } from "./lib/support-store";
import { getProfile } from "./services/get-profile";
import { getSupportNumbers, getSupportRequests } from "./services/get-support";
import { loadNotifications, markNotifications } from "./services/notifications";
import { searchAll } from "./services/search";

const push = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ push, replace: vi.fn() }),
  usePathname: () => "/home",
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

const owner: OrgViewer = { id: "u-layla", name: "Layla Alharbi", role: "owner", team: "" };

const show = (ui: ReactNode, locale: "en" | "ar" = "en", searchParams = "") => {
  const onError = vi.fn();
  render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : ar}
      timeZone="Asia/Riyadh"
      onError={onError}
    >
      <NuqsTestingAdapter searchParams={searchParams} hasMemory>
        <TooltipProvider>{ui}</TooltipProvider>
      </NuqsTestingAdapter>
    </NextIntlClientProvider>,
  );
  return onError;
};

const support = async (searchParams = "", locale: "en" | "ar" = "en") =>
  show(<SupportRequests data={await getSupportRequests()} by="Layla" />, locale, searchParams);

// jsdom has neither; cmdk needs both.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Element.prototype.scrollIntoView = vi.fn();

afterEach(cleanup);
beforeEach(() => {
  push.mockClear();
  useSupportStore.setState({ requests: {} });
  useNotificationStore.setState({ state: "idle", items: [] });
  usePalette.setState(usePalette.getInitialState(), true);
  useProfileStore.setState(useProfileStore.getInitialState(), true);
});

describe("search", () => {
  it("tells a phone number, a ticket number and a name apart", () => {
    expect(isPhoneQuery("055 987")).toBe(true);
    expect(isPhoneQuery("+966 5")).toBe(true);
    expect(isPhoneQuery("٠٥٥٩")).toBe(true);
    expect(isPhoneQuery("1042")).toBe(false);
    expect(isPhoneQuery("khalid")).toBe(false);
    expect(completePhone("055 987 6543")).toBe("+966559876543");
    expect(completePhone("055 987")).toBeNull();
    expect(ticketNumber("inc 1042")).toBe("1042");
    expect(ticketNumber("1042")).toBe("1042");
    expect(ticketNumber("10")).toBeNull();
    expect(splitMatch("Khalid Yasser", "yas")).toEqual(["Khalid ", "Yas", "ser"]);
  });

  it("puts a ticket's conversation next to it and leaves closed tickets out until asked", async () => {
    const found = await searchAll("1042", false);
    expect(found.tickets.map((t) => t.ticket.id)).toEqual(["INC-1042"]);
    expect(found.linked?.id).toBe("c-ali");
    expect(found.conversations).toEqual([]);
    const open = await searchAll("INC-", false);
    expect(open.tickets.every((t) => !["resolved", "closed"].includes(t.ticket.status))).toBe(true);
    // The first search loads every module's list, which is slow while all tests run at once.
  }, 20000);

  it("reads one key, two keys, and keys that mean nothing", () => {
    expect(readKeys(["KeyN"], ["newTicket"])).toBe("partial");
    expect(readKeys(["KeyN", "KeyT"], ["newTicket"])).toBe("newTicket");
    expect(readKeys(["KeyC"], ["call"])).toBe("call");
    expect(readKeys(["KeyG"], ["call", "newTicket"])).toBeNull();
  });

  it("opens with ⌘K, finds, and goes to what is selected", async () => {
    show(<SearchPalette viewer={owner} />);
    fireEvent.keyDown(window, { code: "KeyK", metaKey: true });
    const field = await screen.findByRole("combobox");
    fireEvent.change(field, { target: { value: "khalid" } });
    await screen.findByText("Contacts", {}, { timeout: 15000 });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/contacts\//));
    expect(usePalette.getState().open).toBe(false);
    expect(usePalette.getState().recent).toHaveLength(1);
  }, 20000);

  it("selects the first row of every new answer", async () => {
    show(<SearchPalette viewer={owner} />);
    fireEvent.keyDown(window, { code: "KeyK", metaKey: true });
    const field = await screen.findByRole("combobox");
    fireEvent.change(field, { target: { value: "ali abdul" } });
    await screen.findByText("Conversations", {}, { timeout: 15000 });
    fireEvent.change(field, { target: { value: "1042" } });
    await screen.findByText("Linked conversation");
    await waitFor(() =>
      expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true"),
    );
  }, 20000);

  it("ignores the shortcuts while someone types", () => {
    show(
      <>
        <SearchPalette viewer={owner} />
        <input aria-label="field" />
      </>,
    );
    const press = (target: Element | Window, code: string) => fireEvent.keyDown(target, { code });
    press(screen.getByLabelText("field"), "KeyN");
    press(screen.getByLabelText("field"), "KeyT");
    expect(push).not.toHaveBeenCalled();
    press(document.body, "KeyN");
    press(document.body, "KeyT");
    expect(push).toHaveBeenCalledWith("/tickets?new=true");
  });
});

describe("status", () => {
  it("asks for the reason of a break and forgets it afterwards", () => {
    useSoftphone.getState().setStatus("break", "prayer");
    expect(useSoftphone.getState()).toMatchObject({ status: "break", breakReason: "prayer" });
    useSoftphone.getState().setStatus("available");
    expect(useSoftphone.getState()).toMatchObject({ status: "available", breakReason: null });
  });

  it.each(["en", "ar"] as const)("shows the menu (%s)", async (locale) => {
    const onError = show(<AccountMenu viewer={owner} />, locale);
    fireEvent.pointerDown(screen.getByRole("button"), { button: 0, ctrlKey: false });
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(onError).not.toHaveBeenCalled();
  });
});

describe("notifications", () => {
  it("sorts them into the tabs and groups neighbours", async () => {
    await loadNotifications();
    const { items } = useNotificationStore.getState();
    expect(items.filter((n) => inTab(n, "all"))).toHaveLength(items.length);
    expect(items.filter((n) => inTab(n, "alerts")).map((n) => n.kind)).toContain("missedCall");
    expect(items.filter((n) => inTab(n, "alerts")).map((n) => n.kind)).not.toContain("mention");
    expect(groupBy([1, 3, 2, 5], (n) => n % 2).map((g) => g.items)).toEqual([[1, 3], [2], [5]]);
  });

  it("marks one, then all", async () => {
    await loadNotifications();
    const before = unreadCount(useNotificationStore.getState().items);
    const first = useNotificationStore.getState().items.find((n) => !n.read);
    markNotifications(true, new Set([first?.id ?? ""]));
    expect(unreadCount(useNotificationStore.getState().items)).toBe(before - 1);
    markNotifications(true);
    expect(unreadCount(useNotificationStore.getState().items)).toBe(0);
  });

  it.each(["en", "ar"] as const)("shows every kind (%s)", async (locale) => {
    const onError = show(<NotificationsPage />, locale);
    await waitFor(() => expect(screen.getAllByRole("listitem").length).toBeGreaterThan(8));
    expect(onError).not.toHaveBeenCalled();
  });
});

describe("my profile", () => {
  it("checks the names and writes the mobile in E.164", async () => {
    const { personal } = (await getProfile()).profile;
    const ok = checkPersonal({ ...personal, mobile: "050 123 4567" });
    expect(ok.ok && ok.value.mobile).toBe("+966501234567");
    expect(checkPersonal({ ...personal, fullName: " ", mobile: "05" })).toMatchObject({
      ok: false,
      errors: { fullName: "required", mobile: "tooShort" },
    });
  });

  it("knows the password rules", () => {
    expect(passwordRules.uppercase("abc")).toBe(false);
    expect(strongPassword("short1A")).toBe(false);
    expect(strongPassword("long enough 1A")).toBe(true);
  });

  it("never turns what an admin decided", () => {
    expect(setCell(defaultNotifications, "slaRisk", "email", true)).toBe(defaultNotifications);
    expect(setCell(defaultNotifications, "mentions", "email", false).events.mentions.email).toBe(
      false,
    );
  });

  it("refuses other pictures", () => {
    expect(photoProblem({ type: "image/gif", size: 1 })).toBe("type");
    expect(photoProblem({ type: "image/png", size: 3 * 1024 * 1024 })).toBe("size");
    expect(photoProblem({ type: "image/png", size: 1000 })).toBeNull();
  });

  it.each(
    profileSections.flatMap((s) => [
      [s, "en"],
      [s, "ar"],
    ]) as [(typeof profileSections)[number], "en" | "ar"][],
  )("shows %s (%s)", async (section, locale) => {
    const onError = show(<ProfilePage data={await getProfile()} section={section} />, locale);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(onError).not.toHaveBeenCalled();
  });

  it("refuses two different passwords", async () => {
    show(<ProfilePage data={await getProfile()} section="security" />);
    const type = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    type("Current password", "old one");
    type("New password", "long enough 1A");
    type("Confirm new password", "long enough 1B");
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByText("The two passwords are different")).toBeInTheDocument();
  });
});

describe("help", () => {
  const title = (id: keyof typeof en.Help.articles) => en.Help.articles[id];

  it("lists the common questions, a topic, or what matches", () => {
    expect(findArticles("", null, false, title)).toHaveLength(6);
    expect(findArticles("", null, true, title)).toHaveLength(9);
    expect(findArticles("", "voice", false, title)).toHaveLength(topicCount("voice"));
    expect(findArticles("port your", null, false, title).map((a) => a.id)).toEqual(["port-number"]);
  });

  it("filters the requests", () => {
    const list = supportRequestsAt(Date.now());
    const count = (tab: "open" | "waiting" | "resolved") =>
      list.filter((r) => inRequestTab(r, tab)).length;
    expect([count("open"), count("waiting"), count("resolved")]).toEqual([2, 1, 9]);
    expect(
      filterRequests(list, { tab: "all", q: "1048", category: null, priority: "high" }),
    ).toHaveLength(1);
  });

  it("checks the files", () => {
    expect(fileProblem({ name: "a.exe", size: 1 })).toBe("type");
    expect(fileProblem({ name: "a.WAV", size: 26 * 1024 * 1024 })).toBe("size");
    expect(fileProblem({ name: "a.png", size: 5 })).toBeNull();
  });

  it.each(["en", "ar"] as const)("shows every page (%s)", async (locale) => {
    const errors = [
      show(<HelpCenter />, locale),
      show(<HelpArticle />, locale),
      show(
        <ContactSupport by="Layla" email="l@x.example" numbers={await getSupportNumbers()} />,
        locale,
      ),
      await support("?request=SR-1048", locale),
    ];
    for (const onError of errors) expect(onError).not.toHaveBeenCalled();
  });

  it("needs a subject, a category and a text", async () => {
    show(<ContactSupport by="Layla" email="l@x.example" numbers={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Submit request" }));
    expect(await screen.findAllByText("Required")).toHaveLength(3);
    expect(push).not.toHaveBeenCalled();
  });

  it("answers a waiting request, which hands it back to 4DCall", async () => {
    await support("?request=SR-1048");
    const sheet = await screen.findByRole("dialog");
    fireEvent.change(within(sheet).getByLabelText("Write a reply…"), {
      target: { value: "Yes, all three in Sales." },
    });
    fireEvent.click(within(sheet).getByRole("button", { name: "Send reply" }));
    await waitFor(() =>
      expect(useSupportStore.getState().requests["SR-1048"]?.status).toBe("open"),
    );
    expect(within(sheet).getByText("Yes, all three in Sales.")).toBeInTheDocument();
    expect(within(sheet).queryByText(/is waiting for your answer/)).not.toBeInTheDocument();
  });

  it("closes a request that is resolved", async () => {
    await support("?request=SR-1046");
    fireEvent.click(await screen.findByRole("button", { name: "Mark as resolved" }));
    expect(await screen.findByText(/This request is over/)).toBeInTheDocument();
  });
});
