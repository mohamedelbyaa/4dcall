"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  axisProps,
  chartColor,
  ChartLegend,
  ChartTable,
  ChartTip,
  type ChartPoint,
  type Series,
} from "./chart-parts";

const never = () => () => {};
const radius = 4;

/**
 * Values over time as columns or lines, with a tooltip, a legend (two series or more) and a table
 * for screen readers. Time runs left to right in Arabic too (docs/13).
 */
export function TimeChart({
  kind,
  label,
  series,
  points,
  format = formatNumber,
  stacked,
  domain,
  target,
  className,
}: {
  kind: "columns" | "lines";
  /** What the chart shows, for screen readers. */
  label: string;
  series: Series[];
  points: ChartPoint[];
  format?: (n: number) => string;
  /** Columns on top of each other instead of side by side. */
  stacked?: boolean;
  /** Range of the value axis. Lines only: columns always start at zero. */
  domain?: [number, number];
  target?: { value: number; label: string };
  className?: string;
}) {
  // Recharts measures the page, so the server draws only the table.
  const mounted = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const data = points.map((p) => ({ label: p.label, ...p.values }));
  const shared = { data, margin: { top: 12, right: 8, bottom: 0, left: 0 } };
  const guides = (
    <>
      <CartesianGrid vertical={false} stroke="var(--line)" />
      <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={12} />
      <YAxis
        {...axisProps}
        width={44}
        tickCount={5}
        tickFormatter={format}
        domain={kind === "lines" && domain ? domain : [0, "auto"]}
      />
      <Tooltip
        cursor={
          kind === "columns" ? { fill: "var(--surface-muted)" } : { stroke: "var(--line-strong)" }
        }
        isAnimationActive={false}
        content={(props) => <ChartTip {...props} series={series} format={format} />}
      />
      {target && (
        <ReferenceLine
          y={target.value}
          stroke="var(--text-muted)"
          strokeWidth={1.5}
          strokeDasharray="6 4"
          label={{
            value: target.label,
            position: "insideTopRight",
            fill: "var(--text-muted)",
            fontSize: 11,
          }}
        />
      )}
    </>
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      {series.length > 1 && <ChartLegend series={series} />}
      <div dir="ltr" aria-hidden="true" className={cn("h-52 min-w-0", className)}>
        {mounted && (
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 1, height: 1 }}
          >
            {kind === "columns" ? (
              <BarChart {...shared} barGap={2} accessibilityLayer={false}>
                {guides}
                {series.map((s, i) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    stackId={stacked ? "all" : undefined}
                    fill={chartColor[s.color]}
                    stroke={stacked ? "var(--surface)" : undefined}
                    strokeWidth={stacked ? 2 : 0}
                    maxBarSize={24}
                    radius={!stacked || i === series.length - 1 ? [radius, radius, 0, 0] : 0}
                    isAnimationActive={false}
                  />
                ))}
              </BarChart>
            ) : (
              <LineChart {...shared} accessibilityLayer={false}>
                {guides}
                {series.map((s) => (
                  <Line
                    key={s.key}
                    dataKey={s.key}
                    stroke={chartColor[s.color]}
                    strokeWidth={2}
                    strokeLinecap="round"
                    dot={
                      points.length <= 12 && {
                        r: 4,
                        fill: chartColor[s.color],
                        stroke: "var(--surface)",
                        strokeWidth: 2,
                      }
                    }
                    activeDot={{ r: 5, stroke: "var(--surface)", strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
      <ChartTable label={label} series={series} points={points} format={format} />
    </div>
  );
}
