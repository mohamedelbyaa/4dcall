"use client";

import { useId } from "react";
import { CloseCircle, More, Trash, Warning2 } from "@/components/icons";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import type { FlowText } from "../../hooks/use-flow-text";
import type { Phase } from "../../lib/flow-nodes";
import type { FlowNode, FlowRefs, Issue } from "../../lib/flows";
import type { PhoneNumber } from "../../lib/numbers";
import { NodeTile } from "./node-icon";
import { AdvancedFields, NodeExits, NodeFields, Section, type OnKeys } from "./node-settings";

/**
 * Over the end of the canvas, or below it on small screens. The space at the bottom keeps the end
 * of the panel clear of the call button.
 */
export const panelCard =
  "flex flex-col gap-4 rounded-[20px] border border-line bg-surface-raised p-4 pb-24 lg:absolute lg:inset-y-3 lg:end-3 lg:z-10 lg:w-[300px] lg:overflow-y-auto";

/** Settings of the selected step. */
export function NodePanel({
  node,
  nodes,
  phase,
  text,
  refs,
  issues,
  flowName,
  numbers,
  onFlowName,
  onChange,
  onConnect,
  onKeys,
  onRemove,
  onClose,
}: {
  node: FlowNode;
  nodes: FlowNode[];
  phase: Phase;
  text: FlowText;
  refs: FlowRefs;
  /** Of this step only. */
  issues: Issue[];
  flowName: string;
  /** The numbers that run this flow. */
  numbers: PhoneNumber[];
  onFlowName: (name: string) => void;
  /** `field` is what is being changed. */
  onChange: (patch: Partial<FlowNode>, field: string) => void;
  onConnect: (exit: string, to: string | null) => void;
  onKeys: OnKeys;
  onRemove: () => void;
  onClose: () => void;
}) {
  const { t, word, issueText } = text;
  const dir = useDirection();
  const numbersId = useId();
  const isStart = node.type === "start";
  const type = word(`types.${node.type}`);
  const setSetting = (key: string, value: string) =>
    onChange({ settings: { ...node.settings, [key]: value } }, key);
  return (
    <section aria-label={t("panel.title")} className={panelCard}>
      <div className="flex items-center gap-2.5">
        <NodeTile type={node.type} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-micro text-text-muted">{isStart ? t("panel.title") : type}</p>
          {isStart ? (
            <h2 className="truncate text-h9 leading-6 font-semibold">{type}</h2>
          ) : (
            // The name is the title of the panel, and is changed right there.
            <input
              aria-label={t("panel.name")}
              value={node.name}
              placeholder={type}
              maxLength={60}
              onChange={(e) => onChange({ name: e.target.value }, "name")}
              className="-ms-1.5 block w-full truncate rounded-md px-1.5 font-heading text-h9 leading-6 font-semibold text-text-strong outline-none placeholder:text-text-strong hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 dark:hover:bg-field dark:focus-visible:bg-field"
            />
          )}
        </div>
        {!isStart && (
          <DropdownMenu dir={dir}>
            <DropdownMenuTrigger asChild>
              <Button variant="quiet" size="icon-sm" aria-label={t("panel.more")}>
                <More />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem variant="destructive" onSelect={onRemove}>
                <Trash />
                {t("remove.open")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button variant="quiet" size="icon-sm" aria-label={t("panel.close")} onClick={onClose}>
          <CloseCircle />
        </Button>
      </div>

      {issues.length > 0 && (
        <ul
          aria-live="polite"
          aria-label={t("panel.checks")}
          className="flex flex-col gap-1.5 text-mini"
        >
          {issues.map((issue, i) => (
            <li
              key={i}
              className={cn(
                "flex gap-2",
                issue.level === "error"
                  ? "text-negative"
                  : issue.level === "warning"
                    ? "text-warning"
                    : "text-text-muted",
              )}
            >
              <Warning2 className="size-3.5 shrink-0" />
              <span>{issueText(issue, node)}</span>
            </li>
          ))}
        </ul>
      )}

      {isStart && (
        <FormField
          label={t("panel.flowName")}
          value={flowName}
          maxLength={60}
          error={flowName.trim() ? undefined : t("panel.nameRequired")}
          onChange={(e) => onFlowName(e.target.value)}
        />
      )}

      {isStart && (
        <Section id={numbersId} title={t("panel.numbers")}>
          {numbers.length > 0 ? (
            <ul className="flex flex-col gap-1 text-body-xxs tabular-nums">
              {numbers.map((n) => (
                <li key={n.id}>
                  <bdi>{formatPhone(n.phone)}</bdi>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body-xxs text-text-muted">{t("panel.noNumbers")}</p>
          )}
          <Link
            href="/channels/numbers"
            className="self-start rounded-sm text-body-xxs font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {t("panel.changeNumbers")}
          </Link>
        </Section>
      )}

      <NodeFields node={node} text={text} refs={refs} onChange={setSetting} />
      {node.type === "queue" && node.settings.queue && (
        <Link
          href={`/organization/queues/${node.settings.queue}`}
          className="self-start rounded-sm text-body-xxs font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {t("panel.openQueue")}
        </Link>
      )}
      <NodeExits
        node={node}
        nodes={nodes}
        phase={phase}
        text={text}
        onConnect={onConnect}
        onKeys={onKeys}
      />

      <AdvancedFields node={node} text={text} refs={refs} onChange={setSetting} />
      <p className="text-mini text-text-muted">{word(`hints.${node.type}`)}</p>
    </section>
  );
}
