"use client";

import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import type { FlowText } from "../../hooks/use-flow-text";
import { setDragged } from "../../lib/flow-drag";
import type { FlowNode } from "../../lib/flows";
import { NodeTile } from "./node-icon";

/** One step on the canvas: its kind, and its name or else what it is set to do. */
export function NodeCard({
  node,
  text,
  summary,
  selected,
  errors,
  warnings,
  onSelect,
}: {
  node: FlowNode;
  text: FlowText;
  summary: string[];
  selected: boolean;
  errors: number;
  warnings: number;
  onSelect: () => void;
}) {
  const { t, word } = text;
  const dir = useDirection();
  const type = word(`types.${node.type}`);
  const about = summary.join(" · ");
  return (
    <div
      dir={dir}
      className={cn(
        "group pointer-events-auto relative flex size-full items-center gap-2.5 rounded-[18px] border bg-surface-raised px-3 shadow-[0_1px_3px_rgb(15_23_42/0.06)]",
        errors ? "border-negative-line" : warnings ? "border-warning" : "border-line",
        selected && "ring-4",
        selected &&
          (errors
            ? "border-negative ring-negative/10"
            : "border-accent-text ring-accent-text/10 outline-1 outline-accent-text"),
      )}
    >
      <NodeTile type={node.type} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-micro text-text-muted">
          {type}
          {errors + warnings > 0 && (
            <span className={errors ? "text-negative" : "text-warning"}>
              {" · "}
              {errors
                ? t("editor.errors", { count: errors })
                : t("editor.warnings", { count: warnings })}
            </span>
          )}
        </span>
        {/* The button covers the card. */}
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          title={about || undefined}
          className="block max-w-full truncate text-start text-body-xs leading-5 font-semibold text-text-strong outline-none after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          <bdi>{node.name.trim() || about || type}</bdi>
        </button>
      </span>
      {node.type !== "start" && (
        <span
          draggable
          onDragStart={(e) => setDragged(e.dataTransfer, { kind: "move", id: node.id })}
          title={t("canvas.drag")}
          className="nodrag nopan relative z-10 -me-1 grid cursor-grab grid-cols-2 gap-[3px] p-1.5 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="size-[3px] rounded-full bg-line-strong" />
          ))}
        </span>
      )}
    </div>
  );
}
