import { chartColor, Swatch, type ChartColor } from "./chart-parts";

export interface SplitPart {
  key: string;
  label: string;
  value: number;
  display: string;
  color: ChartColor;
}

/** One bar cut into its parts, with every part named and counted under it. */
export function SplitBar({ parts }: { parts: SplitPart[] }) {
  const shown = parts.filter((p) => p.value > 0);
  return (
    <div className="flex flex-col gap-4">
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {shown.map((p) => (
          <span
            key={p.key}
            title={`${p.label} ${p.display}`}
            className="min-w-1 basis-0"
            style={{ flexGrow: p.value, background: chartColor[p.color] }}
          />
        ))}
      </div>
      <dl>
        {parts.map((p) => (
          <div
            key={p.key}
            className="flex items-center justify-between gap-3 border-b border-line py-2 text-mini last:border-b-0"
          >
            <dt className="flex items-center gap-2 text-text-muted">
              <Swatch color={p.color} />
              {p.label}
            </dt>
            <dd className="font-medium text-text-strong">
              <bdi>{p.display}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
