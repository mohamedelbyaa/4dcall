"use client";

import {
  Background,
  BaseEdge,
  EdgeLabelRenderer,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getViewportForBounds,
  useReactFlow,
  useViewport,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { DismissableLayer } from "radix-ui/internal";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Add, Maximize4, Minus } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import type { FlowText } from "../../hooks/use-flow-text";
import type { Dragged } from "../../lib/flow-drag";
import { CARD, layoutFlow, namesExits } from "../../lib/flow-layout";
import type { NodeType } from "../../lib/flow-nodes";
import type { ExitGroup, FlowNode, Issue, Slot } from "../../lib/flows";
import { AddStepMenu } from "./add-step-menu";
import { floatingBar } from "./flow-toolbar";
import { NodeCard } from "./node-card";

interface CanvasProps {
  nodes: FlowNode[];
  text: FlowText;
  issues: Issue[];
  /** First number of the flow, on the card of the incoming call. */
  phone: string | null;
  selectedId: string;
  /** Is there a panel over the start of the canvas, and over the end? */
  libraryOpen: boolean;
  panelOpen: boolean;
  /** Changes when the canvas should move to the selected step. */
  focusKey: number;
  onSelect: (id: string, focus?: boolean) => void;
  /** A click on the empty canvas. */
  onClose: () => void;
  /** The menu of a + opens. */
  onMenu: () => void;
  canAdd: (type: NodeType, slot: Slot) => boolean;
  onAdd: (type: Exclude<NodeType, "start">, slot: Slot) => void;
  onDrop: (dragged: Dragged, slot: Slot) => void;
}

// React Flow gives its nodes and edges only their own data, so the rest comes through a context.
const Canvas = createContext<CanvasProps | null>(null);
function useCanvas() {
  const canvas = useContext(Canvas);
  if (!canvas) throw new Error("Used outside FlowCanvas");
  return canvas;
}

const STUB_SIZE = { width: 160, height: 1 };
const ZOOM = { min: 0.2, start: 1, max: 1.5 };
/** Width of a panel over the canvas, with the space around it. Not on small screens: there one stands below, and the other is only open for a moment. */
const PANEL = 324;
const panelsAreOver = () => window.matchMedia?.("(min-width: 64rem)").matches ?? true;

type CardData = Node<{ node: FlowNode }, "card">;
type ExitEdge = Edge<{ group: ExitGroup; open: boolean }, "exit">;

/** The flow, drawn top to bottom. The same in both languages; only the words inside turn. */
export function FlowCanvas(props: CanvasProps) {
  return (
    <Canvas value={props}>
      <ReactFlowProvider>
        <Board />
      </ReactFlowProvider>
    </Canvas>
  );
}

// Lines start and end at these. Nobody drags from them: exits are set in the panel.
const HandleIn = () => (
  <Handle id="in" type="target" position={Position.Top} className="invisible" />
);
const HandleOut = () => (
  <Handle id="out" type="source" position={Position.Bottom} className="invisible" />
);

const nodeTypes = { card: CardNode, stub: HandleIn };
const edgeTypes = { exit: ExitLine };

function Board() {
  const { nodes, text, selectedId, libraryOpen, panelOpen, focusKey, onClose } = useCanvas();
  const dir = useDirection();
  const { t } = text;
  const flow = useReactFlow();
  const box = useRef<HTMLDivElement>(null);
  // The canvas keeps mouse presses to itself, so a popover would not see a click here as outside it.
  const closesPopovers = DismissableLayer.useDismissableLayerSurface();
  const layout = useMemo(() => layoutFlow(nodes), [nodes]);

  const drawn = useMemo(() => {
    const top = {
      id: "in",
      type: "target" as const,
      position: Position.Top,
      y: 0,
      width: 1,
      height: 1,
    };
    const cards = layout.cards.map((c): CardData => ({
      id: c.node.id,
      type: "card",
      position: { x: c.x - CARD.width / 2, y: c.y },
      data: { node: c.node },
      ...CARD,
      handles: [
        { ...top, x: CARD.width / 2 },
        {
          ...top,
          id: "out",
          type: "source",
          position: Position.Bottom,
          x: CARD.width / 2,
          y: CARD.height,
        },
      ],
    }));
    const stubs = layout.stubs.map((s): Node => ({
      id: `${s.from}/${s.exits[0]}`,
      type: "stub",
      position: { x: s.x - STUB_SIZE.width / 2, y: s.y },
      data: {},
      ...STUB_SIZE,
      handles: [{ ...top, x: STUB_SIZE.width / 2 }],
    }));
    const lineId = (g: ExitGroup) => `${g.from}/${g.exits[0]}`;
    const line = (group: ExitGroup, open: boolean): ExitEdge => {
      const from = nodes.find((n) => n.id === group.from);
      return {
        id: lineId(group),
        type: "exit",
        source: group.from,
        sourceHandle: "out",
        target: open || !group.to ? lineId(group) : group.to,
        targetHandle: "in",
        ariaLabel: from && `${text.nodeName(from)} · ${text.exitNames(from, group.exits)}`,
        data: { group, open },
      };
    };
    return {
      nodes: [...cards, ...stubs],
      edges: [
        ...layout.links.map((l) => line(l, false)),
        ...layout.stubs.map((s) => line(s, true)),
      ],
    };
  }, [layout, nodes, text]);

  const selected = layout.cards.find((c) => c.node.id === selectedId);
  const at = selected && { id: selectedId, x: selected.x, y: selected.y };

  // An edit moves the cards around. Move the view with the selected one, so it stays under the eye.
  const last = useRef(at);
  useLayoutEffect(() => {
    const before = last.current;
    last.current = at;
    if (!at || before?.id !== at.id || (before.x === at.x && before.y === at.y)) return;
    const { x, y, zoom } = flow.getViewport();
    void flow.setViewport({
      x: x - (at.x - before.x) * zoom,
      y: y - (at.y - before.y) * zoom,
      zoom,
    });
  });

  /** The part of the canvas the panels leave free. */
  const free = () => {
    const { clientWidth = 0, clientHeight = 0 } = box.current ?? {};
    const over = panelsAreOver();
    const start = over && libraryOpen ? PANEL : 0;
    const end = over && panelOpen ? PANEL : 0;
    const [left, right] = dir === "rtl" ? [end, start] : [start, end];
    return { left, right: clientWidth - right, height: clientHeight };
  };
  const duration = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 300;

  // Go to the selected step when asked, and never leave it under a panel.
  const seen = useRef({ focusKey, selectedId, libraryOpen, panelOpen });
  useEffect(() => {
    const before = seen.current;
    seen.current = { focusKey, selectedId, libraryOpen, panelOpen };
    if (
      !at ||
      (before.focusKey === focusKey &&
        before.selectedId === selectedId &&
        before.libraryOpen === libraryOpen &&
        before.panelOpen === panelOpen)
    )
      return;
    const { left, right, height } = free();
    const view = flow.getViewport();
    if (before.focusKey !== focusKey) {
      const zoom = Math.max(view.zoom, 0.7);
      void flow.setViewport(
        {
          x: (left + right) / 2 - at.x * zoom,
          y: height / 2 - (at.y + CARD.height / 2) * zoom,
          zoom,
        },
        { duration: duration() },
      );
      return;
    }
    const half = (CARD.width / 2) * view.zoom + 12;
    const x = view.x + at.x * view.zoom;
    const seenAt = Math.max(left + half, Math.min(x, right - half));
    if (seenAt !== x)
      void flow.setViewport({ ...view, x: view.x + seenAt - x }, { duration: duration() });
  });

  // Not fitView: it waits for the next change of the nodes.
  const fit = () => {
    const { left, right, height } = free();
    const bounds = flow.getNodesBounds(drawn.nodes);
    const view = getViewportForBounds(bounds, right - left, height, ZOOM.min, 1, {
      x: "24px",
      top: "64px",
      bottom: "64px",
    });
    void flow.setViewport({ ...view, x: view.x + left }, { duration: duration() });
  };

  return (
    // Coordinates run left to right in both languages.
    <div
      ref={(el) => {
        box.current = el;
        closesPopovers(el);
      }}
      dir="ltr"
      className="relative size-full min-h-0"
    >
      <ReactFlow
        nodes={drawn.nodes}
        edges={drawn.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={() => {
          const start = layout.cards[0];
          if (!start) return;
          const { left, right } = free();
          // On a narrow canvas the first card starts below the toolbar.
          const y = right - left < 780 && !(libraryOpen && panelsAreOver()) ? 72 : 24;
          void flow.setViewport({ x: (left + right) / 2 - start.x, y, zoom: ZOOM.start });
        }}
        attributionPosition="bottom-center"
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        panOnScroll
        minZoom={ZOOM.min}
        maxZoom={ZOOM.max}
        deleteKeyCode={null}
        onPaneClick={onClose}
        // The card around it shows through, in both themes.
        className="bg-transparent! [--xy-attribution-background-color:transparent]"
        aria-label={t("canvas.label")}
      >
        {/* Its own background follows the device, not the theme picked in the app. */}
        <Background gap={20} size={2} color="var(--line)" bgColor="transparent" />
      </ReactFlow>
      <div dir={dir}>
        <ZoomBar text={text} onFit={fit} />
      </div>
    </div>
  );
}

function ZoomBar({ text: { t }, onFit }: { text: FlowText; onFit: () => void }) {
  const flow = useReactFlow();
  const { zoom } = useViewport();
  return (
    <div
      role="group"
      aria-label={t("canvas.zoom")}
      className={`${floatingBar} bottom-5 max-lg:start-3 lg:inset-x-0 lg:mx-auto lg:w-fit`}
    >
      <Button
        variant="quiet"
        size="icon-sm"
        aria-label={t("canvas.zoomIn")}
        onClick={() => flow.zoomIn()}
      >
        <Add />
      </Button>
      <bdi className="w-11 text-center text-mini tabular-nums">{Math.round(zoom * 100)}%</bdi>
      <Button
        variant="quiet"
        size="icon-sm"
        aria-label={t("canvas.zoomOut")}
        onClick={() => flow.zoomOut()}
      >
        <Minus />
      </Button>
      <Button variant="quiet" size="icon-sm" aria-label={t("canvas.fit")} onClick={onFit}>
        <Maximize4 />
      </Button>
    </div>
  );
}

function CardNode({ data: { node } }: NodeProps<CardData>) {
  const { text, issues, phone, selectedId, onSelect } = useCanvas();
  const own = issues.filter((i) => i.nodeId === node.id);
  return (
    <>
      <HandleIn />
      <NodeCard
        node={node}
        text={text}
        summary={node.type === "start" ? [phone ?? text.t("noNumbers")] : text.summary(node)}
        selected={node.id === selectedId}
        errors={own.filter((i) => i.level === "error").length}
        warnings={own.filter((i) => i.level === "warning").length}
        onSelect={() => onSelect(node.id)}
      />
      <HandleOut />
    </>
  );
}

/** The line of one exit: its name when there are several, a + to add a step, or where it jumps to. */
function ExitLine({ source, sourceX, sourceY, targetX, targetY, data }: EdgeProps<ExitEdge>) {
  const { nodes, text, onSelect, onMenu, canAdd, onAdd, onDrop } = useCanvas();
  const dir = useDirection();
  const from = nodes.find((n) => n.id === source);
  if (!from || !data) return null;

  const { group, open } = data;
  const slot = { from: source, exits: group.exits };
  const jump = open ? nodes.find((n) => n.id === group.to) : undefined;
  const named = namesExits(from);
  const exitName = text.exitNames(from, group.exits);
  const bar = sourceY + (named ? 18 : 12);
  // Open exits end at their +, jumps at their pill. Only a real step gets the arrow.
  const end = open ? sourceY + (named ? 40 : 20) : targetY;
  const pill =
    "max-w-[160px] truncate rounded-full border border-line bg-surface-raised px-2.5 py-0.5 text-mini text-text-muted";

  return (
    <>
      <BaseEdge
        path={`M ${sourceX} ${sourceY} V ${bar} H ${targetX} V ${end}`}
        className={cn("stroke-line-strong! stroke-2!", jump && "[stroke-dasharray:4_4]")}
      />
      {!open && (
        <path d={`M ${targetX - 5} ${targetY - 7} h 10 l -5 7 z`} className="fill-line-strong" />
      )}
      <EdgeLabelRenderer>
        <div
          dir={dir}
          className="nodrag nopan pointer-events-auto absolute flex -translate-x-1/2 flex-col items-center gap-1"
          style={{ left: targetX, top: sourceY + (named ? 30 : 14) }}
        >
          {named && <span className={pill}>{exitName}</span>}
          {jump ? (
            <button
              type="button"
              onClick={() => onSelect(jump.id, true)}
              className={cn(
                pill,
                "border-dashed outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50",
              )}
            >
              {text.t("canvas.jump", { name: text.nodeName(jump) })}
            </button>
          ) : (
            <AddStepMenu
              text={text}
              nodeName={text.nodeName(from)}
              exitName={exitName}
              canAdd={(type) => canAdd(type, slot)}
              onOpen={onMenu}
              onAdd={(type) => onAdd(type, slot)}
              onDrop={(dragged) => onDrop(dragged, slot)}
            />
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
