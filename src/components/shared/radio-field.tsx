"use client";

import { useId } from "react";
import { useDirection } from "@/components/ui/direction";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/** A question with one answer (Figma "When they call", "Which contacts"). */
export function RadioField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  const dir = useDirection();
  return (
    <div className="flex flex-col gap-2.5">
      <p id={id} className="text-body-xxs font-medium">
        {label}
      </p>
      <RadioGroup
        dir={dir}
        aria-labelledby={id}
        value={value}
        onValueChange={(v) => onChange(v as T)}
      >
        {options.map((o) => (
          <div key={o.value} className="flex items-center gap-2.5">
            <RadioGroupItem id={`${id}-${o.value}`} value={o.value} />
            <Label htmlFor={`${id}-${o.value}`} className="text-sm leading-[1.6] font-normal">
              {o.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
