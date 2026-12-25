import { cn } from "@/lib/utils";
import { chartColor } from "./chart-parts";

const STEPS = [14, 34, 55, 77, 100];

/**
 * Numbers in a grid: one hue, darker (lighter on dark cards) = more. A real table, so screen
 * readers get every value; hovering a cell shows it. Columns run left to right in Arabic when
 * they are hours (`time`), like the other charts.
 */
export function Heatmap({
  label,
  rows,
  columns,
  values,
  format,
  tone = "good",
  time,
  showValues,
  legend,
}: {
  label: string;
  rows: string[];
  columns: string[];
  /** By row, then column. Null = not possible or not measured. */
  values: (number | null)[][];
  format: (n: number) => string;
  tone?: "good" | "bad";
  time?: boolean;
  /** Writes the number in the cell: for small grids. */
  showValues?: boolean;
  legend: { less: string; more: string };
}) {
  const known = values.flat().filter((v) => v !== null);
  const low = Math.min(...known);
  const high = Math.max(...known);
  const stepOf = (v: number) =>
    high === low
      ? 0
      : Math.min(STEPS.length - 1, Math.floor(((v - low) / (high - low)) * STEPS.length));
  const fill = (step: number) =>
    `color-mix(in oklab, ${chartColor[tone === "bad" ? "negative" : 1]} ${STEPS[step]}%, var(--surface))`;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="overflow-x-auto" dir={time ? "ltr" : undefined}>
        <table className="w-full min-w-96 table-fixed border-separate border-spacing-0.5 text-micro">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              <td className="w-24" />
              {columns.map((c) => (
                <th key={c} scope="col" className="truncate pb-1 font-normal text-text-muted">
                  <bdi>{c}</bdi>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, y) => (
              <tr key={row}>
                <th
                  scope="row"
                  title={row}
                  className="truncate pe-2 text-start font-normal text-text-muted"
                >
                  <bdi>{row}</bdi>
                </th>
                {columns.map((column, x) => {
                  const value = values[y][x];
                  const text = value === null ? "—" : format(value);
                  return (
                    <td
                      key={column}
                      title={value === null ? undefined : `${row} · ${column}: ${text}`}
                      className={cn(
                        "h-6 rounded-[4px] text-center",
                        value === null && "bg-surface-muted text-text-muted",
                        value !== null && "text-text-strong",
                        value !== null && stepOf(value) >= 3 && "dark:text-slate-950",
                      )}
                      style={value === null ? undefined : { background: fill(stepOf(value)) }}
                    >
                      <bdi className={cn(!showValues && "sr-only")}>{text}</bdi>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-hidden="true" className="flex items-center gap-1.5 text-micro text-text-muted">
        {legend.less}
        {STEPS.map((_, i) => (
          <span key={i} className="h-2 w-4 rounded-[2px]" style={{ background: fill(i) }} />
        ))}
        {legend.more}
      </p>
    </div>
  );
}
