import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { settingsSections, type OrgViewer } from "@/features/organization";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { SettingsPage } from "./components/settings-page";
import { settings } from "./data/mock-data";
import {
  daysBetween,
  hoursSummary,
  mergeTag,
  move,
  shiftsProblem,
  shortcutProblem,
  shortened,
  splitShift,
  variablesOf,
  visibleSections,
} from "./lib/settings";
import { noSettingsEdits, useSettingsStore } from "./lib/store";
import { getSettings } from "./services/get-settings";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const admin: OrgViewer = { id: "u-layla", name: "Layla Alharbi", role: "admin", team: "" };
const as = (role: OrgViewer["role"]): OrgViewer => ({ ...admin, role, team: "Care" });

const show = async (
  section: (typeof settingsSections)[number] | "overview",
  viewer = admin,
  locale: "en" | "ar" = "en",
) => {
  const data = await getSettings(viewer);
  const onError = vi.fn();
  const view = render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : ar}
      timeZone="Asia/Riyadh"
      onError={onError}
    >
      <SettingsPage data={data} section={section} />
    </NextIntlClientProvider>,
  );
  return { ...view, onError };
};

beforeEach(() => useSettingsStore.setState(noSettingsEdits, true));

describe("who may open what", () => {
  it("gives a supervisor the replies, and the tags only when the rule is on", () => {
    expect(visibleSections(as("owner"), settings.tags)).toEqual([...settingsSections]);
    expect(visibleSections(as("supervisor"), settings.tags)).toEqual(["tags", "replies"]);
    expect(visibleSections(as("supervisor"), { ...settings.tags, supervisors: false })).toEqual([
      "replies",
    ]);
    expect(visibleSections(as("agent"), settings.tags)).toEqual([]);
  });

  it("sends only those pages from the server", async () => {
    const data = await getSettings(as("supervisor"));
    if (data.access === "none") throw new Error("Expected some access");
    expect(Object.keys(data.settings)).toEqual(["tags", "replies"]);
    expect(Object.keys(data.saved).sort()).toEqual(["replies", "tags"]);
    expect(await getSettings(as("agent"))).toEqual({ access: "none" });
  });

  it("shows no access for a page the user may not open", async () => {
    await show("recording", as("supervisor"));
    expect(screen.getByText(en.Settings.noAccess.title)).toBeInTheDocument();
  });
});

describe("rules", () => {
  it("checks and splits shifts", () => {
    expect(shiftsProblem([{ from: "08:00", to: "17:00" }])).toBeNull();
    expect(shiftsProblem([{ from: "17:00", to: "08:00" }])).toBe("order");
    expect(shiftsProblem([{ from: "", to: "08:00" }])).toBe("order");
    const split = splitShift({ from: "08:00", to: "17:00" });
    expect(split).toEqual([
      { from: "08:00", to: "12:00" },
      { from: "13:00", to: "17:00" },
    ]);
    expect(shiftsProblem(split)).toBeNull();
    expect(
      shiftsProblem([
        { from: "08:00", to: "14:00" },
        { from: "13:00", to: "17:00" },
      ]),
    ).toBe("overlap");
    expect(splitShift({ from: "08:00", to: "10:00" })).toHaveLength(1);
  });

  it("sums up the week and counts holidays", () => {
    expect(hoursSummary(settings.hours.days)).toEqual({
      first: 0,
      last: 4,
      from: "08:00",
      to: "17:00",
    });
    expect(hoursSummary(settings.hours.days.map((d) => ({ ...d, open: false })))).toBeNull();
    expect(daysBetween("2027-03-09", "2027-03-12")).toBe(4);
  });

  it("merges a tag into another one", () => {
    const merged = mergeTag(settings.tags.items, "wrong", "new");
    expect(merged.some((t) => t.id === "wrong")).toBe(false);
    expect(merged.find((t) => t.id === "new")).toMatchObject({
      uses: 70,
      on: ["contacts", "calls"],
    });
    expect(mergeTag(settings.tags.items, "wrong", "missing")).toBe(settings.tags.items);
  });

  it("reads variables and checks shortcuts", () => {
    expect(variablesOf("Hi {first_name}, {eta} {first_name}")).toEqual(["first_name", "eta"]);
    const { items } = settings.replies;
    expect(shortcutProblem("greet", "new", items)).toBe("taken");
    expect(shortcutProblem("greet", "greet", items)).toBeNull();
    expect(shortcutProblem("two words", "new", items)).toBe("format");
  });

  it("moves a row and finds shorter retention", () => {
    expect(move(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(move(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    const { recording } = settings;
    const keep = { ...recording.keep, recordings: "6" as const, transcripts: "36" as const };
    expect(shortened(recording, { ...recording, keep })).toEqual(["recordings"]);
  });
});

describe("editing", () => {
  it("keeps a change as a draft until it is saved", async () => {
    await show("tickets");
    expect(screen.queryByText("Save changes")).toBeNull();
    const toggle = screen.getByRole("switch", { name: /Escalate on breach/ });
    fireEvent.click(toggle);
    expect(useSettingsStore.getState().settings.tickets).toBeUndefined();
    // Back to what it was: nothing to save.
    fireEvent.click(toggle);
    expect(screen.queryByText("Save changes")).toBeNull();
    fireEvent.click(toggle);
    fireEvent.click(screen.getByText("Save changes"));
    await waitFor(() => expect(useSettingsStore.getState().settings.tickets?.escalate).toBe(false));
    expect(useSettingsStore.getState().saved.tickets?.by).toBe("Layla Alharbi");
    expect(screen.queryByText("Save changes")).toBeNull();
  });

  it("does not save hours that end before they start", async () => {
    await show("hours");
    fireEvent.change(screen.getByLabelText("Sunday, shift 1: closes"), {
      target: { value: "07:00" },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Closing time must be after opening time");
    expect(screen.getByText("Save changes")).toBeDisabled();
  });

  it("asks before keeping data for less time", async () => {
    await show("recording");
    const data = await getSettings(admin);
    if (data.access === "none") throw new Error("Expected access");
    fireEvent.click(screen.getByRole("switch", { name: /Record calls/ }));
    const draft = useSettingsStore.getState().drafts.recording!;
    useSettingsStore.setState({
      drafts: { recording: { ...draft, keep: { ...draft.keep, recordings: "3" } } },
    });
    fireEvent.click(await screen.findByText("Save changes"));
    const dialog = await screen.findByRole("alertdialog").catch(() => screen.getByRole("dialog"));
    expect(dialog).toHaveTextContent("Call recordings");
    expect(useSettingsStore.getState().settings.recording).toBeUndefined();
    fireEvent.click(within(dialog).getByText("Save changes"));
    await waitFor(() =>
      expect(useSettingsStore.getState().settings.recording?.keep.recordings).toBe("3"),
    );
  });

  it("refuses a tag name that exists", async () => {
    await show("tags");
    fireEvent.click(screen.getByText(/New tag/));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Tag"), { target: { value: "vip" } });
    fireEvent.click(within(dialog).getByText("Done"));
    expect(within(dialog).getByText("This name is already used")).toBeInTheDocument();
  });
});

describe("texts", () => {
  it.each(["en", "ar"] as const)("has every message in %s", { timeout: 20_000 }, async (locale) => {
    for (const section of ["overview", ...settingsSections] as const) {
      const { onError, unmount } = await show(section, admin, locale);
      expect(onError.mock.calls).toEqual([]);
      unmount();
    }
  });
});
