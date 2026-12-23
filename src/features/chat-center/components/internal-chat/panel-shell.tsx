"use client";

import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Add, Menu } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useInternal } from "../../lib/internal-store";

type Offset = { x: number; y: number };
type Size = { width: number; height: number };
type Drag = { startX: number; startY: number; from: Offset; rect: DOMRect };
/** Which edges a grip moves: -1 = left/top, 1 = right/bottom, 0 = none. */
type Dir = { x: -1 | 0 | 1; y: -1 | 0 | 1 };

const ShellContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** Keep at least this much space between the panel and the window edge. */
const EDGE = 8;
const KEY_STEP = 24;
const MIN_WIDTH = 300;
const MIN_HEIGHT = 360;

/**
 * Floating card over the customer sidebar (Figma "Internal chat panel", 2121:59843): radius 24, border, soft shadow.
 * The agent can drag it anywhere with the grip in its header (PanelControls)
 * and resize it from any edge or corner.
 */
export function PanelShell({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const offset = useInternal((s) => s.panelOffset);
  const size = useInternal((s) => s.panelSize);

  const style: CSSProperties = {};
  if (offset) style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  if (size) {
    style.width = size.width;
    style.height = size.height;
    style.right = "auto";
    style.bottom = "auto";
    style.maxHeight = "none";
  }

  return (
    <ShellContext.Provider value={ref}>
      <section
        ref={ref}
        aria-label={label}
        style={style}
        data-floating={offset || size ? "true" : undefined}
        className="group/panel absolute inset-x-0 top-12 bottom-[88px] z-30 flex max-h-[879px] min-h-0 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-line bg-surface shadow-[0_4px_24px_rgba(15,23,41,0.08)] group-data-[floating=true]/panel:shadow-[0_12px_40px_rgba(15,23,41,0.18)]">
          {children}
        </div>
        {/* Grips sit outside the rounded, clipped card so the corners stay grabbable. */}
        <ResizeGrips />
      </section>
    </ShellContext.Provider>
  );
}

/** Keeps the panel inside the window: the new offset is clamped so its box stays on screen. */
function clamp(rect: DOMRect, from: Offset, next: Offset): Offset {
  const baseLeft = rect.left - from.x;
  const baseTop = rect.top - from.y;
  const minX = EDGE - baseLeft;
  const maxX = window.innerWidth - EDGE - rect.width - baseLeft;
  const minY = EDGE - baseTop;
  const maxY = window.innerHeight - EDGE - rect.height - baseTop;
  return {
    x: Math.min(Math.max(next.x, minX), Math.max(minX, maxX)),
    y: Math.min(Math.max(next.y, minY), Math.max(minY, maxY)),
  };
}

/** Grip icon in the panel header: drag to move the panel, arrow keys move it, double-click puts it back. */
function PanelDragHandle() {
  const t = useTranslations("Chat.internal");
  const shell = useContext(ShellContext);
  const offset = useInternal((s) => s.panelOffset);
  const setOffset = useInternal((s) => s.setPanelOffset);
  const setSize = useInternal((s) => s.setPanelSize);
  const drag = useRef<Drag | null>(null);

  const current = () => offset ?? { x: 0, y: 0 };
  const reset = () => {
    setOffset(null);
    setSize(null);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const el = shell?.current;
    if (!el || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startY: e.clientY, from: current(), rect: el.getBoundingClientRect() };
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    setOffset(
      clamp(d.rect, d.from, { x: d.from.x + e.clientX - d.startX, y: d.from.y + e.clientY - d.startY }),
    );
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const el = shell?.current;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === "Escape" || e.key === "Home") {
      e.preventDefault();
      reset();
      return;
    }
    if (!el || !step) return;
    e.preventDefault();
    const from = current();
    setOffset(
      clamp(el.getBoundingClientRect(), from, {
        x: from.x + step[0] * KEY_STEP,
        y: from.y + step[1] * KEY_STEP,
      }),
    );
  };

  return (
    <button
      type="button"
      aria-label={t("movePanel")}
      title={t("movePanel")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
      className="flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/40 active:cursor-grabbing"
    >
      <Menu className="size-4" />
    </button>
  );
}

/** End of every panel header: the move grip and the close button. */
export function PanelControls() {
  const t = useTranslations("Chat.internal");
  const openPanel = useInternal((s) => s.openPanel);
  return (
    <div className="ms-auto flex items-center gap-2">
      <PanelDragHandle />
      <button
        type="button"
        aria-label={t("close")}
        onClick={() => openPanel(null)}
        className="rounded text-text-muted hover:text-text-strong"
      >
        <Add className="size-4 rotate-45" />
      </button>
    </div>
  );
}

/** Invisible grips on every edge and corner. Physical sides (left/right), since the pointer moves in screen space. */
const G = -4; // grips straddle the border: half outside, half inside
const GRIPS: { dir: Dir; style: CSSProperties; cursor: string }[] = [
  { dir: { x: 0, y: -1 }, style: { left: 16, right: 16, top: G, height: 8 }, cursor: "cursor-ns-resize" },
  { dir: { x: 0, y: 1 }, style: { left: 16, right: 16, bottom: G, height: 8 }, cursor: "cursor-ns-resize" },
  { dir: { x: -1, y: 0 }, style: { top: 16, bottom: 16, left: G, width: 8 }, cursor: "cursor-ew-resize" },
  { dir: { x: 1, y: 0 }, style: { top: 16, bottom: 16, right: G, width: 8 }, cursor: "cursor-ew-resize" },
  { dir: { x: -1, y: -1 }, style: { top: G, left: G, width: 20, height: 20 }, cursor: "cursor-nwse-resize" },
  { dir: { x: 1, y: -1 }, style: { top: G, right: G, width: 20, height: 20 }, cursor: "cursor-nesw-resize" },
  { dir: { x: -1, y: 1 }, style: { bottom: G, left: G, width: 20, height: 20 }, cursor: "cursor-nesw-resize" },
  { dir: { x: 1, y: 1 }, style: { bottom: G, right: G, width: 20, height: 20 }, cursor: "cursor-nwse-resize" },
];

function ResizeGrips() {
  const t = useTranslations("Chat.internal");
  const shell = useContext(ShellContext);
  const offset = useInternal((s) => s.panelOffset);
  const setOffset = useInternal((s) => s.setPanelOffset);
  const setSize = useInternal((s) => s.setPanelSize);
  const drag = useRef<(Drag & { dir: Dir }) | null>(null);

  const onPointerDown = (dir: Dir) => (e: PointerEvent<HTMLDivElement>) => {
    const el = shell?.current;
    if (!el || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      dir,
      startX: e.clientX,
      startY: e.clientY,
      from: offset ?? { x: 0, y: 0 },
      rect: el.getBoundingClientRect(),
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const { rect, dir, from } = d;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    // How far each edge may go before it leaves the window.
    const growLeft = rect.left - EDGE;
    const growRight = window.innerWidth - EDGE - rect.right;
    const growUp = rect.top - EDGE;
    const growDown = window.innerHeight - EDGE - rect.bottom;

    let width = rect.width;
    let height = rect.height;
    if (dir.x === 1) width = Math.min(rect.width + dx, rect.width + growRight);
    if (dir.x === -1) width = Math.min(rect.width - dx, rect.width + growLeft);
    if (dir.y === 1) height = Math.min(rect.height + dy, rect.height + growDown);
    if (dir.y === -1) height = Math.min(rect.height - dy, rect.height + growUp);

    const size: Size = {
      width: Math.round(Math.max(MIN_WIDTH, width)),
      height: Math.round(Math.max(MIN_HEIGHT, height)),
    };
    // Growing from the left or top edge moves the panel so the opposite edge stays put.
    setSize(size);
    setOffset({
      x: from.x + (dir.x === -1 ? rect.width - size.width : 0),
      y: from.y + (dir.y === -1 ? rect.height - size.height : 0),
    });
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return GRIPS.map(({ dir, style, cursor }) => (
    <div
      key={`${dir.x}${dir.y}`}
      aria-hidden
      title={t("resizePanel")}
      onPointerDown={onPointerDown(dir)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={style}
      className={cn("absolute z-10 touch-none", cursor)}
    />
  ));
}
