import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/layout/app-toaster";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AutomationTabs } from "@/features/ai-automation";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { FlowEditor } from "./components/flows/flow-editor";
import { FlowsPage } from "./components/flows/flows-page";
import { useFlowText } from "./hooks/use-flow-text";
import { fieldsOf, createNode, exitsOf, refsFor, type FlowsData } from "./lib/flows";
import { nodeDefs, nodeGroups, type NodeType } from "./lib/flow-nodes";
import { noVoiceEdits, useVoiceStore } from "./lib/voice-store";
import { publishFlow } from "./services/flows";
import { getFlows } from "./services/get-flows";

const push = vi.hoisted(() => vi.fn());
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push }),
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
/** A plain click: the canvas's own mouse handling (d3) needs a real browser. */
const pick = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name, pressed: false }));
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const panel = () => within(screen.getByRole("region", { name: "Node properties" }));
const tool = (name: string) => within(screen.getByRole("toolbar")).getByRole("button", { name });
const tabs = <AutomationTabs active="callFlows" />;

let data: Exclude<FlowsData, { access: "none" }>;
beforeAll(async () => {
  // What Radix and React Flow need and jsdom doesn't have.
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.DOMMatrixReadOnly ??= class {
    m22 = 1;
  } as unknown as typeof DOMMatrixReadOnly;
  // A wide screen. jsdom answers "no" to every query.
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: query.includes("min-width"),
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
  const loaded = await getFlows();
  if (loaded.access !== "none") data = loaded;
});
beforeEach(() => {
  push.mockClear();
  useVoiceStore.setState(noVoiceEdits);
});
afterEach(cleanup);

describe("call flows list", () => {
  it("renders every state in both languages with no missing message", () => {
    for (const locale of ["ar", "en"]) {
      for (const [view, search] of [
        [data, ""],
        [data, "?q=zzz"],
        [{ ...data, flows: [] }, ""],
        [{ access: "none" }, ""],
      ] as [FlowsData, string][]) {
        show(<FlowsPage data={view} tabs={tabs} />, { locale, search });
        cleanup();
      }
    }
  });

  it("shows nothing to change without access", () => {
    show(<FlowsPage data={{ access: "none" }} tabs={tabs} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("You don't have access to call flows")).toBeInTheDocument();
  });

  it("adds a flow and opens it, but not with a name in use", async () => {
    show(<FlowsPage data={data} tabs={tabs} />);
    await user.click(button("New call flow"));
    await user.click(button("Create flow"));
    expect(screen.getByText("Enter a name.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Name"), "sales");
    await user.click(button("Create flow"));
    expect(
      await screen.findByText("A call flow with this name already exists."),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText("Name"), " night");
    await user.click(button("Create flow"));
    await waitFor(() => expect(push).toHaveBeenCalledOnce(), { timeout: 3000 });
    expect(push.mock.calls[0][0]).toMatch(/^\/automation\/call-flows\/flow-/);
    expect(screen.getByText("sales night")).toBeInTheDocument();
  });
});

describe("flow editor", () => {
  it("has words in both languages for every step, setting, option and exit", () => {
    function Words() {
      const { word, exitName, optionName, fieldName } = useFlowText(refsFor("", [], data.refs));
      const types = Object.keys(nodeDefs) as NodeType[];
      return (
        <ul>
          {nodeGroups.map((g) => (
            <li key={g.key}>
              {word(`groups.${g.key}`)}
              {g.types.map((x) => word(`types.${x}`) + word(`about.${x}`))}
            </li>
          ))}
          {types.map((type) => {
            const node = createNode(type, type);
            const all = [
              word(`hints.${type}`),
              ...nodeDefs[type].exits.map((e) => exitName(node, e)),
              ...exitsOf(node).map((e) => exitName(node, e)),
              ...nodeDefs[type].fields.flatMap((f) => [
                fieldName(f.key),
                ...(f.options ?? []).map((o) => optionName(f, o)),
              ]),
            ];
            return <li key={type}>{all.join()}</li>;
          })}
        </ul>
      );
    }
    for (const locale of ["ar", "en"]) {
      show(<Words />, { locale });
      cleanup();
    }
  });

  it("opens the settings of every step in both languages", () => {
    const flow = data.flows[0];
    for (const locale of ["ar", "en"]) {
      show(<FlowEditor id={flow.id} data={data} />, { locale });
      for (const node of flow.draft.slice(1)) {
        pick(node.name);
        expect(screen.getByDisplayValue(node.name)).toBeInTheDocument();
        expect(fieldsOf(node).length).toBeGreaterThan(0);
        const advanced = screen.queryByRole("button", {
          name: locale === "en" ? "Advanced settings" : "إعدادات متقدمة",
        });
        if (advanced) fireEvent.click(advanced);
      }
      cleanup();
    }
  }, 20_000);

  it("says when the flow is missing or not allowed", () => {
    show(<FlowEditor id="nope" data={data} />);
    expect(screen.getByRole("link", { name: "Back to call flows" })).toHaveAttribute(
      "href",
      "/automation",
    );
    cleanup();
    show(<FlowEditor id="fl-main" data={{ access: "none" }} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("stops publishing while there is an error, and leads to it", async () => {
    show(<FlowEditor id="fl-sales" data={data} />);
    expect(button("Publish")).toBeDisabled();
    await user.click(button("Check the flow: 1 error"));
    const checks = within(screen.getByRole("region", { name: "Check before publish" }));
    expect(checks.getByText(/^Key .3 Partners. goes nowhere\.$/)).toBeInTheDocument();
    await user.click(checks.getByRole("button", { name: "Go to step" }));
    expect(panel().getByRole("combobox", { name: /3 Partners/ })).toHaveTextContent("Choose");
    await user.click(panel().getByRole("button", { name: "Remove key 3" }));
    expect(button("Publish")).toBeEnabled();
    // Back to what is live: nothing to publish once it is saved.
    await user.click(button("Save draft"));
    await waitFor(() => expect(button("Published")).toBeDisabled(), { timeout: 3000 });
  });

  it("adds a step from a line, saves the draft, and publishes the next version", async () => {
    show(<FlowEditor id="fl-riyadh" data={data} />);
    expect(button("Published")).toBeDisabled();
    await user.click(button("Add a step after Incoming call: Next"));
    const menu = within(screen.getByRole("dialog", { name: "Add a step" }));
    // A step that ends the call doesn't fit before others.
    expect(menu.queryByRole("button", { name: /End call/ })).toBeNull();
    await user.click(menu.getByRole("button", { name: /Audio message/ }));
    expect(panel().getByText("Text is missing.")).toBeInTheDocument();
    expect(button("Publish")).toBeDisabled();
    await user.type(panel().getByLabelText("Text"), "Welcome");
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();

    await user.click(button("Publish"));
    const ask = within(screen.getByRole("dialog"));
    expect(ask.getByText("Publish v4?")).toBeInTheDocument();
    await user.click(ask.getByRole("button", { name: "Publish" }));
    expect(await screen.findByText("v4 is live", {}, { timeout: 3000 })).toBeInTheDocument();
    const saved = useVoiceStore.getState().flows["fl-riyadh"];
    expect(saved.published?.version).toBe(4);
    expect(saved.published?.nodes).toHaveLength(4);
    expect(useVoiceStore.getState().flowEdits).toEqual({});
  });

  it("deletes a step and brings it back", async () => {
    show(<FlowEditor id="fl-riyadh" data={data} />);
    pick("Riyadh team");
    await user.click(button("Step actions"));
    await user.click(screen.getByRole("menuitem", { name: "Delete step" }));
    expect(screen.queryByRole("button", { name: "Riyadh team" })).toBeNull();
    await screen.findByText("Riyadh team removed");
    // The one in the message, not the one in the toolbar.
    await user.click(screen.getAllByRole("button", { name: "Undo" }).at(-1)!);
    expect(button("Riyadh team")).toBeInTheDocument();
    expect(useVoiceStore.getState().flowEdits).toEqual({});
  });

  it("asks before deleting a step whose other paths go with it", async () => {
    show(<FlowEditor id="fl-main" data={data} />);
    pick("Check working hours");
    await user.click(button("Step actions"));
    await user.click(screen.getByRole("menuitem", { name: "Delete step" }));
    const ask = within(screen.getByRole("dialog"));
    expect(ask.getByText("Delete Check working hours?")).toBeInTheDocument();
    await user.click(ask.getByRole("button", { name: "Delete step" }));
    expect(screen.queryByRole("button", { name: "Closed message" })).toBeNull();
    expect(button("Welcome menu")).toBeInTheDocument();
  });

  it("keeps unsaved changes when the page is left and opened again", async () => {
    show(<FlowEditor id="fl-riyadh" data={data} />);
    fireEvent.click(button("+966 11 234 5678"));
    await user.type(panel().getByLabelText("Flow name"), " 2");
    cleanup();
    show(<FlowEditor id="fl-riyadh" data={data} />);
    expect(screen.getByRole("heading", { name: "Riyadh branch 2" })).toBeInTheDocument();
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
  });

  it("never hides a setting that can be missing", () => {
    for (const def of Object.values(nodeDefs))
      for (const f of def.fields) if (f.advanced) expect(f.initial, f.key).toBeTruthy();
  });

  it("undoes and redoes, taking a typed name as one change", async () => {
    show(<FlowEditor id="fl-riyadh" data={data} />);
    expect(tool("Undo")).toBeDisabled();
    await user.click(button("Audio message: add after Incoming call"));
    await user.type(panel().getByLabelText("Node name"), "Hello");
    expect(button("Hello")).toBeInTheDocument();
    await user.click(tool("Undo"));
    expect(screen.queryByRole("button", { name: "Hello" })).toBeNull();
    await user.click(tool("Undo"));
    expect(useVoiceStore.getState().flowEdits).toEqual({});
    expect(tool("Undo")).toBeDisabled();
    await user.click(tool("Redo"));
    await user.click(tool("Redo"));
    expect(button("Hello")).toBeInTheDocument();
    expect(tool("Redo")).toBeDisabled();
    // Outside a text field the keys work too.
    fireEvent.keyDown(document.body, { key: "z", metaKey: true });
    expect(screen.queryByRole("button", { name: "Hello" })).toBeNull();
  });

  it("opens one panel at a time", async () => {
    show(<FlowEditor id="fl-main" data={data} />);
    const open = () =>
      ["Nodes", "Node properties", "Check before publish"].filter((name) =>
        screen.queryByRole("region", { name }),
      );
    expect(open()).toEqual(["Nodes"]);
    pick("Welcome menu");
    expect(open()).toEqual(["Node properties"]);
    await user.click(tool("Add a step"));
    expect(open()).toEqual(["Nodes"]);
    // The step stays picked, so it is clear where a new one goes.
    expect(screen.getByRole("button", { name: "Welcome menu", pressed: true })).toBeInTheDocument();
    await user.click(button(/^Check the flow/));
    expect(open()).toEqual(["Check before publish"]);
    await user.keyboard("{Escape}");
    expect(open()).toEqual([]);
    await user.click(tool("Add a step"));
    await user.click(tool("Find a step"));
    expect(open()).toEqual([]);
    // The menu takes the key first.
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(button("Welcome menu"));
    await user.keyboard("{Escape}");
    expect(open()).toEqual([]);
    expect(button("Welcome menu")).toHaveFocus();
  });

  it("opens and closes the list of steps", async () => {
    show(<FlowEditor id="fl-riyadh" data={data} />);
    const list = () => screen.queryByRole("region", { name: "Nodes" });
    expect(list()).toBeInTheDocument();
    await user.click(tool("Add a step"));
    expect(list()).toBeNull();
    await user.click(tool("Add a step"));
    await user.type(within(list()!).getByRole("searchbox"), "voicem");
    expect(within(list()!).getAllByRole("button")).toHaveLength(1);
  });

  it("finds a step, and closes its settings", async () => {
    show(<FlowEditor id="fl-main" data={data} />);
    await user.click(button("Find a step"));
    const find = within(screen.getByRole("dialog", { name: "Find a step" }));
    await user.type(find.getByRole("searchbox"), "welcome m");
    await user.click(find.getByRole("button", { name: /Welcome menu/ }));
    expect(panel().getByDisplayValue("Welcome menu")).toBeInTheDocument();
    await user.click(button("Close properties"));
    expect(screen.queryByRole("region", { name: "Node properties" })).toBeNull();
  });

  it("checks again when publishing, whatever the screen allowed", async () => {
    const { name, draft } = data.flows.find((f) => f.id === "fl-sales")!;
    expect(await publishFlow("fl-sales", { name, nodes: draft })).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});
