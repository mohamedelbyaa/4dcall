"use client";

import { useState, type ReactNode } from "react";
import { EmptyLine } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import type { FlowText } from "../../hooks/use-flow-text";
import { isReady, nodeGroups, type LibraryType, type NodeType } from "../../lib/flow-nodes";
import { NodeTile } from "./node-icon";

export type Addable = Exclude<NodeType, "start">;

/** For the PopoverContent around a picker. */
export const pickerPopover =
  "flex max-h-[min(460px,var(--radix-popover-content-available-height))] w-[300px] flex-col gap-3 p-3";

/** The groups with the steps whose name or description has the words typed. */
export function searchSteps(text: FlowText, query: string) {
  const words = query.trim().toLowerCase();
  return nodeGroups
    .map(({ key, types }) => ({
      key,
      types: types.filter((type): type is LibraryType =>
        `${text.word(`types.${type}`)} ${text.word(`about.${type}`)}`.toLowerCase().includes(words),
      ),
    }))
    .filter((g) => g.types.length > 0);
}

/** The steps that fit in one place of the flow, in groups, with a search. */
export function StepPicker({
  text,
  subtitle,
  canAdd,
  onAdd,
}: {
  text: FlowText;
  /** Where the step will go. */
  subtitle: ReactNode;
  canAdd: (type: Addable) => boolean;
  onAdd: (type: Addable) => void;
}) {
  const { t, word } = text;
  const [query, setQuery] = useState("");
  const groups = searchSteps(text, query)
    .map((g) => ({ ...g, types: g.types.filter(isReady).filter(canAdd) }))
    .filter((g) => g.types.length > 0);

  return (
    <>
      <div className="px-1 pt-1">
        <h3 className="text-h9 font-semibold">{t("addStep.title")}</h3>
        <p className="truncate text-mini text-text-muted">{subtitle}</p>
      </div>
      <SearchInput
        label={t("addStep.search")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        containerClassName="shrink-0"
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.key} role="group" aria-label={t(`groups.${group.key}`)}>
            <p className="px-1 py-1.5 text-mini font-medium text-text-muted">
              {t(`groups.${group.key}`)}
            </p>
            {group.types.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onAdd(type)}
                className="flex w-full items-center gap-3 rounded-xl p-1 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <NodeTile type={type} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-xxs font-medium text-text-strong">
                    {word(`types.${type}`)}
                  </span>
                  <span className="block truncate text-mini text-text-muted">
                    {word(`about.${type}`)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}
        {groups.length === 0 && <EmptyLine>{t("addStep.empty")}</EmptyLine>}
      </div>
    </>
  );
}
