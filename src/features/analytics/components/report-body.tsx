"use client";

import { useTranslations } from "next-intl";
import { BarList, Heatmap, SplitBar, TimeChart, type ChartColor } from "@/components/shared/charts";
import { EmptyLine } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Progress } from "@/components/ui/progress";
import { initialsOf } from "@/lib/initials";
import { formatNumber, formatPercent } from "@/lib/format";
import { share } from "../lib/numbers";
import type { Body, Name } from "../lib/types";
import { useReportWords } from "../hooks/use-report-words";
import { ReportTable } from "./report-table";

const order: ChartColor[] = [1, 2, 3, 4, "context"];
/** Things that keep one color on every page. */
const own: Record<string, ChartColor> = {
  voice: 1,
  whatsapp: 2,
  webchat: 3,
  instagram: 4,
  email: "context",
  positive: 1,
  neutral: "context",
  negative: "negative",
  noIdentifier: "context",
};
const colorOf = (name: Name, i: number) =>
  (typeof name === "string" ? own[name] : undefined) ?? order[i % order.length];

const barColor = { good: 1, context: "context", bad: "negative" } as const;

/** Draws one card's content from its data. */
export function ReportBody({
  body,
  label,
  compact,
}: {
  body: Body;
  label: string;
  /** Next to something else in the same card. */
  compact?: boolean;
}) {
  const t = useTranslations("Analytics");
  const words = useReportWords();
  const text = (name: Name) => (
    <bdi className="truncate" title={words.name(name)}>
      {words.name(name)}
    </bdi>
  );

  switch (body.type) {
    case "chart":
      return (
        <TimeChart
          kind={body.kind}
          label={label}
          series={body.series.map((s) => ({ ...s, label: words.name(s.key) }))}
          points={body.points.map((p) => ({ label: words.name(p.name), values: p.values }))}
          format={(n) => words.value(n, body.unit)}
          stacked={body.stacked}
          className={compact ? "h-28" : undefined}
          domain={body.domain}
          target={
            body.target === undefined
              ? undefined
              : {
                  value: body.target,
                  label: t("target", { target: words.value(body.target, body.unit) }),
                }
          }
        />
      );
    case "bars":
      return body.rows.length ? (
        <BarList
          max={body.max}
          labelClassName="w-36 max-w-[42%]"
          rows={body.rows.map((r) => ({
            key: words.name(r.name),
            label: text(r.name),
            value: r.value,
            display: words.value(r.value, body.unit),
            color: barColor[r.tone ?? "good"],
          }))}
        />
      ) : (
        <EmptyLine>{t("noRows")}</EmptyLine>
      );
    case "split": {
      const total = body.rows.reduce((sum, r) => sum + r.value, 0);
      return (
        <SplitBar
          parts={body.rows.map((r, i) => ({
            key: words.name(r.name),
            label: words.name(r.name),
            value: r.value,
            display:
              body.unit === "count" && total > 0
                ? `${formatNumber(r.value)} · ${formatPercent(share(r.value, total)!)}`
                : words.value(r.value, body.unit),
            color: colorOf(r.name, i),
          }))}
        />
      );
    }
    case "heat": {
      const matrix = body.columns.every((c) => typeof c === "string");
      return (
        <Heatmap
          label={label}
          rows={body.rows.map(words.name)}
          columns={body.columns.map(words.name)}
          values={body.values}
          format={(n) => words.value(n, body.unit)}
          tone={body.tone}
          time={!matrix}
          showValues={matrix}
          legend={{ less: t("less"), more: t("more") }}
        />
      );
    }
    case "goal":
      return (
        <div className="flex flex-col gap-4">
          <p className="flex items-baseline gap-2">
            <bdi className="font-heading text-h3 leading-none font-semibold">
              {formatPercent(body.value)}
            </bdi>
            <span className="text-mini text-text-muted">
              {t("target", { target: formatPercent(body.target) })}
            </span>
          </p>
          <ul className="flex flex-col gap-3">
            {body.rows.map((r) => (
              <li key={words.name(r.name)} className="flex flex-col gap-1.5">
                <span className="flex justify-between gap-3 text-mini">
                  {text(r.name)}
                  <bdi className="font-medium">{formatPercent(r.value)}</bdi>
                </span>
                <Progress value={r.value} aria-label={words.name(r.name)} />
              </li>
            ))}
          </ul>
        </div>
      );
    case "table":
      return <ReportTable body={body} label={label} />;
    case "ranking": {
      const [first, ...rest] = body.rows;
      if (!first) return <EmptyLine>{t("noRows")}</EmptyLine>;
      return (
        <ol className="flex flex-col gap-3">
          <li className="flex items-center gap-3">
            <InitialsAvatar initials={initialsOf(first.person.name)} className="text-accent-text" />
            <span className="flex min-w-0 flex-col">
              {text(first)}
              <bdi className="font-heading text-h6 leading-tight font-semibold">
                {words.value(first.value, body.unit)}
              </bdi>
            </span>
          </li>
          {rest.map((r, i) => (
            <li key={r.person.id} className="flex items-center gap-2.5 text-mini">
              <span aria-hidden="true" className="w-3 text-text-muted">
                {i + 2}
              </span>
              <InitialsAvatar
                initials={initialsOf(r.person.name)}
                size="sm"
                className="text-accent-text"
              />
              <span className="flex min-w-0 flex-1">{text(r)}</span>
              <bdi className="font-medium">{words.value(r.value, body.unit)}</bdi>
            </li>
          ))}
        </ol>
      );
    }
    case "stages": {
      const start = body.rows[0]?.value ?? 0;
      return (
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          {body.rows.map((r, i) => {
            const part = share(r.value, start) ?? 0;
            return (
              <li key={r.name} className="flex flex-col gap-2 max-sm:flex-row max-sm:items-center">
                <span
                  aria-hidden="true"
                  className="flex h-28 items-end max-sm:h-auto max-sm:w-24 max-sm:shrink-0"
                >
                  <span
                    className="block h-(--part) w-full rounded-xl bg-(--chart-2) max-sm:h-6 max-sm:w-(--part)"
                    style={{ "--part": `${part}%` } as React.CSSProperties}
                  />
                </span>
                <span className="flex flex-col">
                  <bdi className="font-heading text-h6 leading-tight font-semibold">
                    {formatNumber(r.value)}
                  </bdi>
                  <span className="text-mini">{words.name(r.name)}</span>
                  <span className="text-micro text-text-muted">
                    {i === 0
                      ? t("stageStart")
                      : t("stageOfNew", { share: formatPercent(Math.round(part)) })}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      );
    }
    case "insights":
      return (
        <ul className="flex flex-col gap-2">
          {body.keys.map((key) => (
            <li key={key} className="flex flex-col gap-1 rounded-2xl bg-page p-4">
              <p className="text-mini font-semibold">{t(`insights.${key}.title`)}</p>
              <p className="text-mini text-text-muted">{t(`insights.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      );
    case "stack":
      return (
        <div className="flex min-w-0 flex-col gap-5">
          {body.parts.map((part, i) => (
            <ReportBody key={i} body={part} label={label} compact />
          ))}
          {body.note && <p className="text-micro text-text-muted">{t(`cardNotes.${body.note}`)}</p>}
        </div>
      );
  }
}
