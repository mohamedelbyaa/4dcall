import { MessageQuestion, type AppIcon } from "@/components/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
  hint,
}: {
  label: string;
  /** Already formatted for display. */
  value: string;
  note: string;
  tone: StatTone;
  icon: AppIcon;
  /** How the number is counted, behind a small button next to the label. */
  hint?: { label: string; text: string };
}) {
  return (
    <li className="flex min-w-0 flex-col gap-1.5 rounded-3xl bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex min-w-0 items-center gap-1">
            <p className="truncate font-heading text-mini leading-6 uppercase" title={label}>
              {label}
            </p>
            {hint && (
              <Tooltip>
                <TooltipTrigger
                  aria-label={hint.label}
                  className="shrink-0 rounded-full p-0.5 text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <MessageQuestion className="size-3.5" />
                </TooltipTrigger>
                <TooltipContent className="max-w-60">{hint.text}</TooltipContent>
              </Tooltip>
            )}
          </div>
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
