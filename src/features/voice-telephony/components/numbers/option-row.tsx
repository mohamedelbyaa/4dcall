import { useId, type ReactNode } from "react";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

/** One choice of a RadioGroup as a full-width row: title, a line under it, and something at the end. */
export function OptionRow({
  value,
  title,
  body,
  end,
  disabled,
}: {
  value: string;
  title: ReactNode;
  body?: string;
  end?: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-line px-4 py-3 has-data-[state=checked]:border-accent-text",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-surface-muted",
      )}
    >
      <RadioGroupItem id={id} value={value} disabled={disabled} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body-sm font-medium text-text-strong">{title}</span>
        {body && <span className="text-mini text-text-muted">{body}</span>}
      </span>
      {end && <span className="shrink-0 text-mini text-text-muted">{end}</span>}
    </label>
  );
}
