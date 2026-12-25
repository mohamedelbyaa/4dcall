"use client";

import { useId, type ReactNode } from "react";
import { useDirection } from "@/components/ui/direction";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export interface RadioCard<T extends string> {
  value: T;
  title: ReactNode;
  description: ReactNode;
}

/** One answer out of a few, each a card with a line of explanation (Figma 2359:263138, "Add agent"). */
export function RadioCards<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  /** Name of the question, for screen readers. */
  label: string;
  value: T;
  options: RadioCard<T>[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  const dir = useDirection();
  return (
    <RadioGroup
      dir={dir}
      aria-label={label}
      value={value}
      onValueChange={(v) => onChange(v as T)}
      className="gap-2"
    >
      {options.map((o) => (
        <label
          key={o.value}
          htmlFor={`${id}-${o.value}`}
          className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 has-data-[state=checked]:border-accent-text"
        >
          <RadioGroupItem id={`${id}-${o.value}`} value={o.value} className="mt-0.5" />
          <span className="flex flex-col gap-0.5">
            <span className="text-body-xxs font-medium text-text-strong">{o.title}</span>
            <span className="text-micro text-text-muted">{o.description}</span>
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}
