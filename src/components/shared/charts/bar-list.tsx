import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { chartColor, type ChartColor } from "./chart-parts";

export interface BarRow {
  key: string;
  label: ReactNode;
  value: number;
  /** The value as text. */
  display: string;
  color?: ChartColor;
}

/** Horizontal bars with a name and a number each (Figma "Today by channel"). */
export function BarList({
  rows,
  max,
  labelClassName,
}: {
  rows: BarRow[];
  /** Value of a full bar. Missing = the largest row. */
  max?: number;
  labelClassName?: string;
}) {
  const full = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.key} className="flex items-center gap-3 text-mini">
          <span
            className={cn("flex w-28 shrink-0 items-center gap-2 text-text-muted", labelClassName)}
          >
            {r.label}
          </span>
          <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${Math.min(100, (r.value / full) * 100)}%`,
                background: chartColor[r.color ?? 1],
              }}
            />
          </span>
          <bdi className="min-w-9 text-end font-medium text-text-strong">{r.display}</bdi>
        </li>
      ))}
    </ul>
  );
}
