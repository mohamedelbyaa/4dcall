import type { AppIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type StatTone = "positive" | "warning" | "negative" | "neutral";

const chip: Record<StatTone, string> = {
  positive: "bg-positive-bg text-positive",
  warning: "bg-warning-bg text-warning",
  negative: "bg-negative-bg text-negative",
  neutral: "bg-surface-muted text-text-muted",
};

// Good news uses the brand gradient, like the Figma KPI notes.
const noteClass: Record<StatTone, string> = {
  positive: "text-brand",
  warning: "text-warning",
  negative: "text-negative",
  neutral: "text-text-muted",
};

/** One headline number (Figma "KPI / …"): label, value, icon chip, and one line of context. Render inside a list. */
export function StatCard({
  label,
  value,
  note,
  tone,
  icon: Icon,
}: {
  label: string;
  /** Already formatted for display. */
  value: string;
  note: string;
  tone: StatTone;
  icon: AppIcon;
}) {
  return (
    <li className="flex min-w-0 flex-col gap-1.5 rounded-3xl bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="truncate font-heading text-mini leading-6 uppercase">{label}</p>
          <p className="font-heading text-h3 leading-none font-semibold text-text-strong">
            <bdi>{value}</bdi>
          </p>
        </div>
        <span className={cn("shrink-0 rounded-lg p-2", chip[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-auto truncate text-mini font-semibold" title={note}>
        <span className={noteClass[tone]}>{note}</span>
      </p>
    </li>
  );
}
