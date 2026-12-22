"use client";

import { useId, type ReactNode } from "react";
import { useDirection } from "@/components/ui/direction";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Label and select, looking like FormField. */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  error,
}: {
  label: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  error?: string;
}) {
  const id = useId();
  const dir = useDirection();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-body-xxs leading-[1.6]">
        {label}
      </Label>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-line` : undefined}
          className="w-full rounded-lg bg-page dark:bg-page"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent dir={dir} position="popper">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p id={`${id}-line`} className="text-micro text-negative">
          {error}
        </p>
      )}
    </div>
  );
}
