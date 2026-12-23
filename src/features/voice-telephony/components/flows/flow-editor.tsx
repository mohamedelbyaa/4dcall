"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ExportIcon, Hierarchy, Play, TickCircle, Warning2 } from "@/components/icons";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { BackButton } from "@/components/shared/back-button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { NoAccess } from "@/components/shared/no-access";
import { SoonButton } from "@/components/shared/soon-button";
import { badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Link } from "@/i18n/navigation";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { useFlowEdit } from "../../hooks/use-flow-edit";
import { useFlowListHref, useFlows } from "../../hooks/use-flow-list";
import { useFlowText } from "../../hooks/use-flow-text";
import { useOwnNumbers } from "../../hooks/use-number-list";
import type { Dragged } from "../../lib/flow-drag";
import type { NodeType } from "../../lib/flow-nodes";
import {
  canPlace,
  connect,
  createNode,
  flowStatusOf,
  hasErrors,
  insertNode,
  moveNode,
  nextVersion,
  patchNode,
  phasesOf,
  refsFor,
  removeNode,
  slotAfter,
  validateFlow,
  type Flow,
  type FlowNode,
  type FlowsData,
  type Slot,
} from "../../lib/flows";
import { useVoiceStore } from "../../lib/voice-store";
import { publishFlow, saveDraft } from "../../services/flows";
import { ChecksPanel } from "./checks-panel";
import { FlowCanvas } from "./flow-canvas";
import { FlowToolbar } from "./flow-toolbar";
import { NodeLibrary } from "./node-library";
import { NodePanel } from "./node-panel";

const action = "h-10 rounded-xl px-4";
const chip = "h-[30px] gap-1.5 px-3 text-mini [&>svg]:size-3.5";

type Panel = "library" | "settings" | "checks";
type Allowed = Exclude<FlowsData, { access: "none" }>;

/** The call-flow editor: the canvas, with the tools and the settings of the selected step over it. */
export function FlowEditor({ id, data }: { id: string; data: FlowsData }) {
  const t = useTranslations("Flows");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <FindFlow id={id} data={data} />;
}

function FindFlow({ id, data }: { id: string; data: Allowed }) {
  const t = useTranslations("Flows");
  const href = useFlowListHref();
  const flows = useFlows(data.flows);
  const flow = flows.find((f) => f.id === id);
  if (!flow)
    return (
      <EmptyState
        icon={Hierarchy}
        title={t("notFound.title")}
        description={t("notFound.body")}
        className="rounded-[32px] bg-surface py-24"
        action={
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={href}>{t("notFound.back")}</Link>
          </Button>
        }
      />
    );
  return <Editor key={id} flow={flow} flows={flows} data={data} />;
}

function Editor({ flow, flows, data }: { flow: Flow; flows: Flow[]; data: Allowed }) {
  const t = useTranslations("Flows");
  const common = useTranslations("Common");
  const { name, nodes, dirty, change, saved, undo, redo } = useFlowEdit(flow);
  const listHref = useFlowListHref();
  /** The step last worked on. It stays picked when its settings close: a new step goes after it. */
  const [picked, setPicked] = useState("start");
  // One panel at a time. At first the steps, where they don't hide the canvas.
  const wide = useMediaQuery("(min-width: 64rem)");
  const [opened, setPanel] = useState<Panel | null>();
  const wanted = opened === undefined ? (wide ? "library" : null) : opened;
  const libraryId = useId();
  const below = useRef<HTMLDivElement>(null);
  const checksButton = useRef<HTMLButtonElement>(null);
  const [focusKey, setFocusKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<"publish" | { remove: FlowNode; lost: number } | null>(null);

  const refs = useMemo(() => refsFor(flow.id, flows, data.refs), [flow.id, flows, data.refs]);
  const text = useFlowText(refs);
  const allNumbers = useOwnNumbers(data.numbers);
  const numbers = allNumbers.filter((n) => n.flowId === flow.id);
  const hasNumber = numbers.length > 0;
  const issues = useMemo(() => validateFlow(nodes, { refs, hasNumber }), [nodes, refs, hasNumber]);

  const selected = nodes.find((n) => n.id === picked);
  // An undo can take the picked step away. Then a new one goes first.
  const anchor = selected ?? nodes[0];
  const panel = wanted === "settings" && !selected ? null : wanted;
  const setNodes = (next: FlowNode[], field?: string) => change({ name, nodes: next }, field);
  /** Opens the settings of a step. */
  const select = (id: string, focus?: boolean) => {
    setPicked(id);
    setPanel("settings");
    if (focus) setFocusKey((k) => k + 1);
  };

  /** Another menu opens over the canvas. */
  const closeLibrary = () => {
    if (panel === "library") setPanel(null);
  };
  const close = useCallback(() => {
    // Don't lose the place on the page of someone on the keyboard.
    const back =
      panel === "settings"
        ? document.querySelector<HTMLElement>(`[data-id="${CSS.escape(picked)}"] button`)
        : panel === "library"
          ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(libraryId)}"]`)
          : checksButton.current;
    if (panel) back?.focus({ preventScroll: true });
    setPanel(null);
  }, [panel, picked, libraryId]);

  const add = (type: Exclude<NodeType, "start">, at: Slot) => {
    const node = createNode(type, `step-${crypto.randomUUID()}`);
    setNodes(insertNode(nodes, node, at));
    select(node.id, true);
  };
  const drop = (dragged: Dragged, at: Slot) => {
    if (dragged.kind === "add") {
      if (canPlace(nodes, dragged.type, at)) return add(dragged.type, at);
    } else {
      const node = nodes.find((n) => n.id === dragged.id);
      const moved = node && canPlace(nodes, node.type, at) && moveNode(nodes, node.id, at);
      if (moved) {
        setNodes(moved);
        return select(dragged.id, true);
      }
    }
    toast.custom(() => (
      <ActionToast title={t("editor.cantMove")} body={t("editor.cantMoveBody")} />
    ));
  };

  const remove = (node: FlowNode) => {
    const after = removeNode(nodes, node.id).nodes;
    const before = { name, nodes };
    const parent = nodes.find((n) => Object.values(n.next).includes(node.id));
    setNodes(after);
    setPicked(parent?.id ?? "start");
    setPanel(null);
    toast.custom((toastId) => (
      <ActionToast title={t("editor.removed", { name: text.nodeName(node) })}>
        <ToastButton
          onClick={() => {
            toast.dismiss(toastId);
            // Undo only this change: a later edit stays.
            if (useVoiceStore.getState().flowEdits[flow.id]?.nodes === after) {
              change(before);
              select(node.id, true);
            }
          }}
        >
          {t("editor.undo")}
        </ToastButton>
      </ActionToast>
    ));
  };
  const askRemove = (node: FlowNode) => {
    const { lost } = removeNode(nodes, node.id);
    if (lost.length) setDialog({ remove: node, lost: lost.length });
    else remove(node);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== "z") return;
      // Text fields and dialogs have an undo of their own, or none.
      const at = e.target instanceof Element ? e.target : null;
      if (at?.closest("input, textarea, [contenteditable=true], [role=dialog]")) return;
      e.preventDefault();
      (e.shiftKey ? redo : undo)?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      // A menu, list or dialog that is open takes the key first.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (e.target instanceof Element && e.target.closest("[role=dialog]")) return;
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, close]);

  // On a small screen these panels stand below the canvas: go there.
  useEffect(() => {
    if (wide || (panel !== "settings" && panel !== "checks")) return;
    below.current?.scrollIntoView?.({ block: "start" });
  }, [wide, panel, picked]);

  const refused = (reason: "nameTaken" | "invalid") => {
    toast.custom(() => (
      <ActionToast title={t(reason === "nameTaken" ? "add.nameTaken" : "editor.fixFirst")} />
    ));
    if (reason === "nameTaken") select("start");
    else setPanel("checks");
  };
  const save = async () => {
    setBusy(true);
    try {
      const result = await saveDraft(flow.id, { name, nodes });
      if (result.ok) saved();
      else refused(result.reason);
    } catch {
      toast.custom(() => <ActionToast title={common("failed")} />);
    } finally {
      setBusy(false);
    }
  };
  const publish = async () => {
    const version = nextVersion(flow);
    const result = await publishFlow(flow.id, { name, nodes });
    setDialog(null);
    if (!result.ok) return refused(result.reason);
    saved();
    toast.custom(() => (
      <ActionToast title={t("publish.done", { version })} body={t("publish.doneBody")} />
    ));
  };

  const count = (level: string) => issues.filter((i) => i.level === level).length;
  const [errors, warnings] = [count("error"), count("warning")];
  const result =
    [
      errors && t("editor.errors", { count: errors }),
      warnings && t("editor.warnings", { count: warnings }),
    ]
      .filter(Boolean)
      .join(" · ") || t("editor.ready");
  const noName = !name.trim();
  const upToDate = !dirty && flowStatusOf(flow) === "published";
  const cantPublish = hasErrors(issues) || noName || upToDate || busy;

  return (
    <div className="flex flex-col gap-3 lg:h-[calc(100dvh-var(--header-height)-1rem)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <BackButton
          href={listHref}
          label={t("notFound.back")}
          className="size-10 rounded-xl bg-surface"
        />
        <h1 className="truncate text-h7 font-semibold">
          <bdi>{name}</bdi>
        </h1>
        <p className={cn(badgeVariants({ variant: "neutral" }), chip, "bg-surface")}>
          {upToDate
            ? t("editor.live", { version: flow.published?.version ?? 1 })
            : t("editor.subtitle", { version: nextVersion(flow) })}
        </p>
        <button
          type="button"
          ref={checksButton}
          aria-pressed={panel === "checks"}
          aria-label={t("editor.checks", { result })}
          onClick={() => setPanel(panel === "checks" ? null : "checks")}
          className={cn(
            badgeVariants({ variant: errors ? "negative" : warnings ? "warning" : "positive" }),
            chip,
            "outline-none",
          )}
        >
          {errors || warnings ? <Warning2 /> : <TickCircle />}
          {result}
        </button>
        <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
          <p aria-live="polite" className="pe-2 text-mini text-text-muted">
            {busy ? common("saving") : dirty ? t("editor.unsaved") : t("editor.saved")}
          </p>
          <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
            <Play />
            {t("editor.test")}
          </SoonButton>
          {dirty && (
            <Button variant="outline" className={action} disabled={busy || noName} onClick={save}>
              {t("editor.save")}
            </Button>
          )}
          <span title={errors ? t("editor.fixFirst") : undefined}>
            <Button className={action} disabled={cantPublish} onClick={() => setDialog("publish")}>
              <ExportIcon />
              {t(upToDate ? "editor.published" : "editor.publish")}
            </Button>
          </span>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-3xl border border-line bg-surface max-lg:h-[65dvh] max-lg:flex-none">
          <FlowCanvas
            nodes={nodes}
            text={text}
            issues={issues}
            phone={numbers[0] ? formatPhone(numbers[0].phone) : null}
            selectedId={panel === "library" ? anchor.id : panel === "settings" ? picked : ""}
            libraryOpen={panel === "library"}
            panelOpen={panel === "settings" || panel === "checks"}
            focusKey={focusKey}
            onSelect={select}
            onClose={close}
            onMenu={closeLibrary}
            canAdd={(type, at) => canPlace(nodes, type, at)}
            onAdd={add}
            onDrop={drop}
          />
        </div>
        <FlowToolbar
          text={text}
          nodes={nodes}
          library={{
            id: libraryId,
            open: panel === "library",
            onToggle: () => setPanel(panel === "library" ? null : "library"),
          }}
          onFind={closeLibrary}
          onGoTo={(id) => select(id, true)}
          onUndo={undo}
          onRedo={redo}
        />
        {panel === "library" && (
          <NodeLibrary
            id={libraryId}
            text={text}
            afterName={text.nodeName(anchor)}
            canAdd={(type) => slotAfter(nodes, anchor, type) !== null}
            onAdd={(type) => {
              const slot = slotAfter(nodes, anchor, type);
              if (slot) return add(type, slot);
              toast.custom(() => (
                <ActionToast title={t("library.notHere")} body={t("library.notHereBody")} />
              ));
            }}
          />
        )}
        <div ref={below} className="scroll-mt-40 empty:hidden lg:contents">
          {panel === "checks" ? (
            <ChecksPanel
              issues={issues}
              nodes={nodes}
              text={text}
              onGoTo={(id) => select(id, true)}
              onClose={close}
            />
          ) : panel === "settings" && selected ? (
            <NodePanel
              key={selected.id}
              node={selected}
              nodes={nodes}
              phase={phasesOf(nodes).get(selected.id) ?? "live"}
              text={text}
              refs={refs}
              issues={issues.filter((i) => i.nodeId === selected.id)}
              flowName={name}
              numbers={numbers}
              onFlowName={(next) => change({ name: next, nodes }, "flow name")}
              onChange={(patch, field) =>
                setNodes(patchNode(nodes, selected.id, patch), `${selected.id} ${field}`)
              }
              onConnect={(exit, to) =>
                setNodes(connect(nodes, { from: selected.id, exits: [exit] }, to))
              }
              onKeys={(keys, { renamed, typing } = {}) => {
                // A key keeps its path when its digit changes.
                const next = renamed
                  ? Object.fromEntries(
                      Object.entries(selected.next).map(([exit, to]) => [
                        exit === renamed.from ? renamed.to : exit,
                        to,
                      ]),
                    )
                  : selected.next;
                setNodes(
                  patchNode(nodes, selected.id, { keys, next }),
                  typing && `${selected.id} key ${typing}`,
                );
              }}
              onRemove={() => askRemove(selected)}
              onClose={close}
            />
          ) : null}
        </div>
      </div>

      {dialog === "publish" && (
        <ConfirmDialog
          title={t("publish.title", { version: nextVersion(flow) })}
          body={t("publish.body")}
          cancelLabel={common("cancel")}
          submitLabel={t("editor.publish")}
          busyLabel={common("saving")}
          failedLabel={common("failed")}
          onConfirm={publish}
          onClose={() => setDialog(null)}
        >
          {(warnings > 0 || !hasNumber) && (
            <ul className="flex flex-col gap-2 text-body-xxs text-warning">
              {warnings > 0 && <li>{t("publish.warnings", { count: warnings })}</li>}
              {!hasNumber && <li>{t("publish.first")}</li>}
            </ul>
          )}
        </ConfirmDialog>
      )}
      {dialog && dialog !== "publish" && (
        <ConfirmDialog
          title={t("remove.title", { name: text.nodeName(dialog.remove) })}
          body={t("remove.body", { count: dialog.lost })}
          cancelLabel={common("cancel")}
          submitLabel={t("remove.open")}
          busyLabel={common("saving")}
          failedLabel={common("failed")}
          destructive
          onConfirm={async () => {
            setDialog(null);
            remove(dialog.remove);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
