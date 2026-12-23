"use client";

import { ArrowRight2, CloseCircle, TickCircle } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FlowText } from "../../hooks/use-flow-text";
import type { FlowNode, Issue } from "../../lib/flows";
import { panelCard } from "./node-panel";

const levels = [
  { level: "error", count: "editor.errors", badge: "negative", dot: "bg-negative" },
  { level: "warning", count: "editor.warnings", badge: "warning", dot: "bg-warning" },
  { level: "info", count: "editor.infos", badge: "neutral", dot: "bg-text-subtle" },
] as const;

/** Everything to fix, step by step (Figma 2047:30463). The checks run again on every change. */
export function ChecksPanel({
  issues,
  nodes,
  text,
  onGoTo,
  onClose,
}: {
  issues: Issue[];
  nodes: FlowNode[];
  text: FlowText;
  onGoTo: (nodeId: string) => void;
  onClose: () => void;
}) {
  const { t, nodeName, issueText } = text;
  const groups = levels
    .map((l) => ({ ...l, issues: issues.filter((i) => i.level === l.level) }))
    .filter((g) => g.issues.length > 0);
  return (
    <section aria-label={t("checks.title")} className={panelCard}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-micro font-semibold text-text-muted uppercase">
            {t("checks.eyebrow")}
          </p>
          <h2 className="text-h9 font-semibold">{t("checks.title")}</h2>
        </div>
        <Button variant="quiet" size="icon" aria-label={t("checks.close")} onClick={onClose}>
          <CloseCircle />
        </Button>
      </div>
      {groups.length === 0 && (
        <p className="flex gap-2 text-mini text-text-muted">
          <TickCircle className="size-4 shrink-0 text-positive" />
          {t("checks.clear")}
        </p>
      )}
      <div className="flex flex-wrap gap-1.5 empty:hidden">
        {groups.map((g) => (
          <Badge key={g.level} variant={g.badge}>
            {t(g.count, { count: g.issues.length })}
          </Badge>
        ))}
      </div>
      {groups.map((g) => (
        <div
          key={g.level}
          role="group"
          aria-label={t(`checks.${g.level}`)}
          className="flex flex-col gap-2"
        >
          <h3 className="font-sans text-micro font-semibold text-text-muted uppercase">
            {t(`checks.${g.level}`)}
          </h3>
          {g.issues.map((issue, i) => {
            const node = nodes.find((n) => n.id === issue.nodeId);
            if (!node) return null;
            return (
              <div key={i} className="flex gap-2.5 rounded-xl border border-line p-3">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${g.dot}`} />
                <div className="flex min-w-0 flex-col items-start gap-1">
                  <p className="text-body-xs leading-5 font-medium text-text-strong">
                    <bdi>{nodeName(node)}</bdi>
                  </p>
                  <p className="text-mini leading-relaxed text-text-muted">
                    {issueText(issue, node)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onGoTo(node.id)}
                    className="flex items-center gap-1 rounded-sm text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {t("checks.goTo")}
                    <ArrowRight2 className="size-3 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
