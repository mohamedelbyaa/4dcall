"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EmptyLine } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import type { FlowText } from "../../hooks/use-flow-text";
import { setDragged } from "../../lib/flow-drag";
import { isReady } from "../../lib/flow-nodes";
import { NodeIcon } from "./node-icon";
import { searchSteps, type Addable } from "./step-picker";

const row =
  "flex h-8 w-full items-center gap-2 rounded-lg px-3 text-start text-body-xxs outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

/**
 * Every kind of step, over the start of the canvas (Figma 2579:226235). A click adds one after the
 * selected step; or drag it onto a +.
 */
export function NodeLibrary({
  id,
  text,
  afterName,
  canAdd,
  onAdd,
}: {
  id: string;
  text: FlowText;
  /** Name of the step a click adds after. */
  afterName: string;
  canAdd: (type: Addable) => boolean;
  /** Also for a step that doesn't fit: then say why. */
  onAdd: (type: Addable) => void;
}) {
  const { t, word } = text;
  const common = useTranslations("Common");
  const [query, setQuery] = useState("");
  const groups = searchSteps(text, query);
  return (
    <section
      id={id}
      aria-label={t("library.title")}
      className="absolute start-3 top-16 z-10 flex h-[calc(65dvh-4.75rem)] w-[300px] max-w-[calc(100%-1.5rem)] flex-col gap-3 rounded-[20px] border border-line bg-surface-raised px-2.5 py-3 shadow-[0_1px_3px_rgb(0_0_0/0.04)] lg:bottom-3 lg:h-auto"
    >
      <div className="flex items-center justify-between gap-2 px-1.5">
        <div className="min-w-0">
          <h2 className="font-sans text-h9 leading-6 font-semibold">{t("library.title")}</h2>
          <p className="truncate text-mini text-text-muted">
            {t("library.after")} <bdi>{afterName}</bdi>
          </p>
        </div>
        <Badge variant="outline" className="border-line px-3 py-2 leading-4 font-semibold">
          {t("library.inbound")}
        </Badge>
      </div>
      <SearchInput
        label={t("library.search")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        containerClassName="shrink-0"
      />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.key} role="group" aria-label={t(`groups.${group.key}`)}>
            <h3 className="px-3 py-1.5 font-sans text-body-xs font-medium text-text-muted">
              {t(`groups.${group.key}`)}
            </h3>
            <ul className="mt-2 flex flex-col gap-2">
              {group.types.map((type) => {
                const name = word(`types.${type}`);
                if (!isReady(type))
                  return (
                    <li key={type} className={`${row} cursor-not-allowed text-text-muted`}>
                      <NodeIcon type={type} />
                      <span className="flex-1 truncate">{name}</span>
                      <span className="text-micro">{common("soon")}</span>
                    </li>
                  );
                const here = canAdd(type);
                return (
                  <li key={type}>
                    <button
                      type="button"
                      draggable
                      onDragStart={(e) => setDragged(e.dataTransfer, { kind: "add", type })}
                      onClick={() => onAdd(type)}
                      aria-disabled={!here}
                      aria-label={t("library.addAfter", { type: name, name: afterName })}
                      title={here ? word(`about.${type}`) : t("library.notHere")}
                      className={`${row} cursor-grab hover:bg-surface-muted aria-disabled:text-text-muted dark:hover:bg-field`}
                    >
                      <NodeIcon type={type} />
                      <span className="truncate">{name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {groups.length === 0 && <EmptyLine>{t("addStep.empty")}</EmptyLine>}
      </div>
    </section>
  );
}
