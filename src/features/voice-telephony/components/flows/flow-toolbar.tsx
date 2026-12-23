"use client";

import { useState } from "react";
import { Add, Back, SearchNormal1 } from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { FlowText } from "../../hooks/use-flow-text";
import type { FlowNode } from "../../lib/flows";
import { NodeTile } from "./node-icon";
import { pickerPopover } from "./step-picker";

/** The small floating bars on the canvas. */
export const floatingBar =
  "absolute z-10 flex items-center gap-0.5 rounded-[14px] border border-line bg-surface-raised p-1 shadow-[0_2px_8px_rgb(15_23_42/0.06)]";

/** The panel of steps, find a step, undo and redo. */
export function FlowToolbar({
  text,
  nodes,
  library,
  onFind,
  onGoTo,
  onUndo,
  onRedo,
}: {
  text: FlowText;
  nodes: FlowNode[];
  /** The panel "Add a step" opens and closes. */
  library: { id: string; open: boolean; onToggle: () => void };
  /** The menu to find a step opens. */
  onFind: () => void;
  onGoTo: (nodeId: string) => void;
  /** Undefined = nothing to undo. */
  onUndo?: () => void;
  onRedo?: () => void;
}) {
  const { t } = text;
  const dir = useDirection();
  const [finding, setFinding] = useState(false);
  return (
    <div role="toolbar" aria-label={t("canvas.tools")} className={`${floatingBar} start-3 top-3`}>
      <Button
        variant="strong"
        size="sm"
        className="rounded-[10px]"
        aria-expanded={library.open}
        aria-controls={library.id}
        onClick={library.onToggle}
      >
        <Add />
        {t("addStep.title")}
      </Button>
      <Popover
        open={finding}
        onOpenChange={(next) => {
          setFinding(next);
          if (next) onFind();
        }}
      >
        <PopoverTrigger asChild>
          <Button variant="quiet" size="icon-sm" aria-label={t("canvas.find")}>
            <SearchNormal1 />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          dir={dir}
          align="start"
          aria-label={t("canvas.find")}
          className={pickerPopover}
        >
          <FindStep
            text={text}
            nodes={nodes}
            onGoTo={(id) => {
              setFinding(false);
              onGoTo(id);
            }}
          />
        </PopoverContent>
      </Popover>
      <Button
        variant="quiet"
        size="icon-sm"
        aria-label={t("canvas.undo")}
        disabled={!onUndo}
        onClick={onUndo}
      >
        <Back />
      </Button>
      <Button
        variant="quiet"
        size="icon-sm"
        aria-label={t("canvas.redo")}
        disabled={!onRedo}
        onClick={onRedo}
      >
        <Back className="-scale-x-100" />
      </Button>
    </div>
  );
}

function FindStep({
  text,
  nodes,
  onGoTo,
}: {
  text: FlowText;
  nodes: FlowNode[];
  onGoTo: (nodeId: string) => void;
}) {
  const { t, word, nodeName } = text;
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = nodes.filter((n) =>
    `${nodeName(n)} ${word(`types.${n.type}`)}`.toLowerCase().includes(words),
  );
  return (
    <>
      <SearchInput
        label={t("canvas.find")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        containerClassName="shrink-0"
      />
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {found.map((node) => (
          <li key={node.id}>
            <button
              type="button"
              onClick={() => onGoTo(node.id)}
              className="flex w-full items-center gap-3 rounded-xl p-1 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <NodeTile type={node.type} />
              <span className="min-w-0">
                <span className="block truncate text-body-xxs font-medium text-text-strong">
                  <bdi>{nodeName(node)}</bdi>
                </span>
                <span className="block truncate text-mini text-text-muted">
                  {word(`types.${node.type}`)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {found.length === 0 && <EmptyLine>{t("addStep.empty")}</EmptyLine>}
    </>
  );
}
