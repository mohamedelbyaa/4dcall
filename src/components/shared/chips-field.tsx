"use client";

import { useId } from "react";
import { Add, CloseCircle } from "@/components/icons";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Several picks shown as removable chips, with a menu for the next one (Figma "Chip"). */
export function ChipsField({
  label,
  value,
  options,
  addLabel,
  removeLabel,
  error,
  onChange,
}: {
  label: string;
  value: string[];
  options: { value: string; label: string }[];
  addLabel: string;
  removeLabel: (name: string) => string;
  error?: string;
  onChange: (value: string[]) => void;
}) {
  const id = useId();
  const dir = useDirection();
  const rest = options.filter((o) => !value.includes(o.value));
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-1.5">
      <p id={id} className="text-body-xxs leading-[1.6]">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {options
          .filter((o) => value.includes(o.value))
          .map((o) => (
            <span
              key={o.value}
              className="flex h-8 items-center gap-1.5 rounded-full border border-line bg-page ps-3 pe-1.5 text-mini text-text-strong"
            >
              <bdi>{o.label}</bdi>
              <button
                type="button"
                aria-label={removeLabel(o.label)}
                className="rounded-full text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
                onClick={() => onChange(value.filter((v) => v !== o.value))}
              >
                <CloseCircle className="size-4" />
              </button>
            </span>
          ))}
        {rest.length > 0 && (
          // Always empty: a pick turns into a chip.
          <Select value="" onValueChange={(v) => v && onChange([...value, v])}>
            <SelectTrigger
              aria-label={addLabel}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-line` : undefined}
              className="h-8! rounded-full border-dashed bg-transparent text-mini dark:bg-transparent"
            >
              <Add className="size-4" />
              <SelectValue placeholder={addLabel} />
            </SelectTrigger>
            <SelectContent dir={dir} position="popper">
              {rest.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {error && (
        <p id={`${id}-line`} className="text-micro text-negative">
          {error}
        </p>
      )}
    </div>
  );
}
