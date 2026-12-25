import { cn } from "@/lib/utils";

/**
 * Series colors, in this fixed order. They come from the project tokens and were checked for color
 * blindness on both card colors. `context` (grey) is for "other", "offline" or a comparison.
 */
export const chartColor = {
  1: "var(--chart-2)",
  2: "var(--call-info)",
  3: "var(--chart-3)",
  4: "var(--chart-4)",
  context: "var(--chart-5)",
  negative: "var(--negative)",
} as const;
export type ChartColor = keyof typeof chartColor;

export interface Series {
  key: string;
  label: string;
  color: ChartColor;
}

export function Swatch({ color, className }: { color: ChartColor; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-2 shrink-0 rounded-full", className)}
      style={{ background: chartColor[color] }}
    />
  );
}

/** Names of the series. Needed from two series up. */
export function ChartLegend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-micro text-text-muted">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <Swatch color={s.color} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

export interface ChartPoint {
  label: string;
  /** One value per series, by its key. Null = not measured. */
  values: Record<string, number | null>;
}

/** The same numbers as a table, for screen readers. */
export function ChartTable({
  label,
  series,
  points,
  format,
}: {
  label: string;
  series: Series[];
  points: ChartPoint[];
  format: (n: number) => string;
}) {
  return (
    <table className="sr-only">
      <caption>{label}</caption>
      <thead>
        <tr>
          <td />
          {series.map((s) => (
            <th key={s.key} scope="col">
              {s.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {points.map((p) => (
          <tr key={p.label}>
            <th scope="row">{p.label}</th>
            {series.map((s) => (
              <td key={s.key}>{p.values[s.key] == null ? "—" : format(p.values[s.key]!)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** What Recharts passes to a custom tooltip, as far as we read it. */
export interface TipProps {
  active?: boolean;
  label?: string | number;
  payload?: readonly { dataKey?: unknown; value?: unknown }[];
}

export function ChartTip({
  active,
  label,
  payload,
  series,
  format,
}: TipProps & { series: Series[]; format: (n: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-line bg-popover px-3 py-2 text-micro shadow-md">
      <p className="text-text-muted">{label}</p>
      {series.map((s) => {
        const value = payload.find((p) => p.dataKey === s.key)?.value;
        return typeof value === "number" ? (
          <p key={s.key} className="flex items-center gap-1.5">
            <Swatch color={s.color} />
            <span className="text-text-muted">{s.label}</span>
            <bdi className="ms-auto ps-3 font-medium text-text-strong">{format(value)}</bdi>
          </p>
        ) : null;
      })}
    </div>
  );
}

export const axisProps = {
  axisLine: false,
  tickLine: false,
  tick: { fill: "var(--text-muted)", fontSize: 11 },
} as const;
