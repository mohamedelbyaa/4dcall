import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { AuditPage } from "./components/audit/audit-page";
import { OrganizationTabs } from "./components/organization-tabs";
import { OrgProfilePage } from "./components/profile/profile-page";
import { RolesPage } from "./components/roles/roles-page";
import { TeamsPage } from "./components/teams/teams-page";
import { UsersPage } from "./components/users/users-page";
import { viewer } from "./data/mock-data";
import { filterAudit } from "./lib/audit";
import { filterPeople, groupTeams, seatsUsed } from "./lib/people";
import { areaAccessOf, areaGroups, pageAccessOf, workPages } from "./lib/permissions";
import { noOrgEdits, useOrgStore } from "./lib/store";
import { auditAreas, roles, type OrgViewer } from "./lib/types";
import {
  getAuditLog,
  getOrgProfile,
  getPeople,
  getRoles,
  getTeams,
} from "./services/get-organization";
import { updatePerson } from "./services/organization";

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

type Open<T> = Exclude<T, { access: "none" }>;
async function load<T extends { access: string }>(get: Promise<T>) {
  const data = await get;
  if (data.access === "none") throw new Error("no access");
  return data as Open<T>;
}

const user = userEvent.setup();
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const dialog = () => within(screen.getByRole("dialog"));
const closed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
const supervisor: OrgViewer = {
  id: "omar-q",
  name: "Omar Alqahtani",
  role: "supervisor",
  team: "Care",
};
const agent: OrgViewer = { ...supervisor, id: "ag-nora", role: "agent" };

let profile: Open<Awaited<ReturnType<typeof getOrgProfile>>>;
let people: Open<Awaited<ReturnType<typeof getPeople>>>;
let teams: Open<Awaited<ReturnType<typeof getTeams>>>;
let rolesData: Open<Awaited<ReturnType<typeof getRoles>>>;
let audit: Open<Awaited<ReturnType<typeof getAuditLog>>>;

beforeAll(async () => {
  // What Radix menus and selects need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  profile = await load(getOrgProfile());
  people = await load(getPeople());
  teams = await load(getTeams());
  rolesData = await load(getRoles());
  audit = await load(getAuditLog());
});
beforeEach(() => useOrgStore.setState(noOrgEdits));
afterEach(cleanup);

describe("access", () => {
  it("gives a supervisor their own team only, and an agent nothing", async () => {
    const own = await load(getPeople(supervisor));
    expect(own.access).toBe("view");
    expect(new Set(own.people.map((p) => p.team))).toEqual(new Set(["Care"]));
    const ownTeams = await load(getTeams(supervisor));
    expect(ownTeams.teams.map((t) => t.name)).toEqual(["Care"]);
    expect(ownTeams.queues.every((q) => q.team === "Care")).toBe(true);
    for (const get of [getOrgProfile, getRoles, getAuditLog])
      expect(await get(supervisor)).toEqual({ access: "none" });
    for (const get of [getOrgProfile, getPeople, getTeams, getRoles, getAuditLog])
      expect(await get(agent)).toEqual({ access: "none" });
  });

  it("refuses to change the owner or the person's own account", async () => {
    await expect(updatePerson(viewer.id, { role: "agent", team: "Care" })).rejects.toThrow();
  });
});

describe("logic", () => {
  it("counts a seat for every agent who is active or invited", () => {
    const agents = people.people.filter((p) => p.role === "agent" && p.status !== "deactivated");
    expect(seatsUsed(people.people)).toBe(agents.length);
  });

  it("finds people by name or email, and by filters together", () => {
    const all = { q: "", role: null, team: null, status: null };
    expect(filterPeople(people.people, { ...all, q: "LAYLA" })).toHaveLength(1);
    const invited = filterPeople(people.people, { ...all, status: "invited", team: "Care" });
    expect(invited.map((p) => p.name)).toEqual(["Lama Al-Rashid"]);
  });

  it("puts every team in its department once", () => {
    const groups = groupTeams(teams, teams.now, { q: "", department: null });
    expect(groups.flatMap((g) => g.teams)).toHaveLength(teams.teams.length);
  });

  it("filters the audit log by person, area and period", () => {
    const all = { q: "", who: null, area: null, period: "all" as const };
    const found = (f: object) =>
      filterAudit(audit.entries, { ...all, ...f }, audit.now, (e) => e.action);
    expect(found({})).toHaveLength(audit.entries.length);
    expect(found({ period: "7" }).length).toBeLessThan(audit.entries.length);
    expect(found({ area: "roles" }).every((e) => e.area === "roles")).toBe(true);
  });

  it("never gives a role more than the one above it", () => {
    for (const area of Object.values(areaGroups).flat()) {
      expect(areaAccessOf("agent", area).remove && !areaAccessOf("owner", area).remove).toBeFalsy();
      expect(areaAccessOf("owner", area).view).toBe(true);
    }
    expect(areaAccessOf("admin", "billing").change).toBeFalsy();
    for (const page of Object.values(workPages).flat())
      for (const role of roles) expect(pageAccessOf(role, page)).toBeDefined();
  });
});

describe("pages", () => {
  it("render every state in both languages with no missing message", () => {
    for (const locale of ["ar", "en"]) {
      const none = { access: "none" } as const;
      const pages: [React.ReactNode, string?][] = [
        [<OrgProfilePage key="1" data={profile} tabs={<OrganizationTabs active="profile" />} />],
        [<OrgProfilePage key="2" data={none} tabs={null} />],
        [<UsersPage key="3" data={people} tabs={null} />],
        [<UsersPage key="4" data={people} tabs={null} />, "?q=zzz"],
        [<UsersPage key="5" data={{ ...people, people: [] }} tabs={null} />],
        [<UsersPage key="6" data={{ ...people, access: "view" }} tabs={null} />],
        [<UsersPage key="7" data={none} tabs={null} />],
        [<TeamsPage key="8" data={teams} tabs={null} />],
        [<TeamsPage key="9" data={teams} tabs={null} />, "?q=zzz"],
        [
          <TeamsPage
            key="10"
            data={{ ...teams, access: "view", teams: [], departments: [] }}
            tabs={null}
          />,
        ],
        [<TeamsPage key="11" data={none} tabs={null} />],
        ...roles.flatMap((role): [React.ReactNode, string][] => [
          [<RolesPage key={role} data={rolesData} tabs={null} />, `?role=${role}`],
          [<RolesPage key={`${role}p`} data={rolesData} tabs={null} />, `?role=${role}&view=pages`],
        ]),
        [<RolesPage key="12" data={none} tabs={null} />],
        ...audit.entries.map((e): [React.ReactNode, string] => [
          <AuditPage key={e.id} data={audit} tabs={null} />,
          `?period=all&entry=${e.id}`,
        ]),
        [<AuditPage key="13" data={audit} tabs={null} />, "?q=zzz"],
        [<AuditPage key="14" data={{ ...audit, entries: [] }} tabs={null} />],
        [<AuditPage key="15" data={none} tabs={null} />],
      ];
      for (const [ui, search] of pages) {
        show(ui, { locale, search });
        cleanup();
      }
    }
    // Renders about 60 whole pages.
  }, 30_000);

  it("has a word for every audit area", () => {
    for (const area of auditAreas) expect(en.Organization.audit.areas[area]).toBeTruthy();
  });
});

describe("users", () => {
  it("invites someone, refuses a used email, and logs it", async () => {
    show(<UsersPage data={people} tabs={null} />);
    await user.click(button("Invite user"));
    await user.click(dialog().getByRole("button", { name: "Send invite" }));
    expect(dialog().getByText("Enter a name.")).toBeInTheDocument();
    await user.type(dialog().getByLabelText("Full name"), "Test Person");
    await user.type(dialog().getByLabelText("Work email"), people.people[0].email);
    await user.click(dialog().getByRole("button", { name: "Send invite" }));
    expect(await dialog().findByText("Someone already uses this email.")).toBeInTheDocument();
    await user.clear(dialog().getByLabelText("Work email"));
    await user.type(dialog().getByLabelText("Work email"), "test.person@northstar.sa");
    await user.click(dialog().getByRole("button", { name: "Send invite" }));
    await closed();
    expect(useOrgStore.getState().audit[0]).toMatchObject({
      action: "userInvited",
      target: "Test Person",
    });
  });

  it("deactivates after a confirmation and can restore", async () => {
    show(<UsersPage data={people} tabs={null} />, { search: "?q=nora" });
    await user.click(button("Edit Nora Alshehri"));
    await user.click(dialog().getByRole("button", { name: "Deactivate" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Deactivate Nora Alshehri?");
    await user.click(dialog().getByRole("button", { name: "Deactivate" }));
    await closed();
    await user.click(await screen.findByRole("button", { name: "Restore Nora Alshehri" }));
    expect(
      await screen.findByRole("button", { name: "Edit Nora Alshehri" }, { timeout: 3000 }),
    ).toBeInTheDocument();
  });

  it("offers no action on the owner", () => {
    show(<UsersPage data={people} tabs={null} />, { search: "?q=layla" });
    expect(screen.queryByRole("button", { name: /Edit Layla/ })).toBeNull();
  });
});

describe("teams", () => {
  it("renames a team and its members follow", async () => {
    show(<TeamsPage data={teams} tabs={null} />);
    await user.click(button("Open Billing"));
    const name = dialog().getByLabelText("Team name");
    await user.clear(name);
    await user.type(name, "Care");
    await user.click(dialog().getByRole("button", { name: "Save" }));
    expect(await dialog().findByText("Another team has this name.")).toBeInTheDocument();
    await user.clear(name);
    await user.type(name, "Accounts");
    await user.click(dialog().getByRole("button", { name: "Save" }));
    await closed();
    const saved = Object.values(useOrgStore.getState().people);
    expect(saved.length).toBeGreaterThan(0);
    expect(saved.every((p) => p.team === "Accounts")).toBe(true);
  });
});

describe("organization profile", () => {
  it("only deletes when the name is typed, and can be undone", async () => {
    show(<OrgProfilePage data={profile} tabs={null} />);
    await user.click(button("Delete"));
    const confirm = dialog().getByRole("button", { name: "Delete organization" });
    expect(confirm).toBeDisabled();
    await user.type(dialog().getByRole("textbox"), "Northstar Services");
    await user.click(confirm);
    await closed();
    await user.click(button("Keep organization"));
    await waitFor(() => expect(button("Delete")).toBeInTheDocument(), { timeout: 3000 });
  });

  it("transfers ownership and takes the owner's actions away", async () => {
    useOrgStore.setState({
      people: Object.fromEntries(
        profile.people
          .filter((p) => p.role === "owner" || p.role === "admin")
          .map((p) => [p.id, { ...p, role: p.role === "owner" ? "admin" : "owner" }]),
      ),
    });
    show(<OrgProfilePage data={profile} tabs={null} />);
    expect(screen.queryByRole("button", { name: "Transfer ownership" })).toBeNull();
    expect(screen.queryByText("Danger zone")).toBeNull();
  });

  it("checks and saves the details", async () => {
    show(<OrgProfilePage data={profile} tabs={null} />);
    await user.click(button("Edit details"));
    const email = dialog().getByLabelText("Support email");
    await user.clear(email);
    await user.type(email, "nope");
    await user.click(dialog().getByRole("button", { name: "Save changes" }));
    expect(dialog().getByText("Enter an email like name@example.com.")).toBeInTheDocument();
    await user.clear(email);
    await user.type(email, "help@northstar.sa");
    await user.click(dialog().getByRole("button", { name: "Save changes" }));
    await closed();
    expect(useOrgStore.getState().profile?.supportEmail).toBe("help@northstar.sa");
  });
});
