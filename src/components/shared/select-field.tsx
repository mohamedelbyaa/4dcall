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
import { cn } from "@/lib/utils";

/** Label and select, looking like FormField. */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  error,
  disabled,
  placeholder,
  className,
}: {
  label: ReactNode;
  value: T;
  options: { value: T; label: string; icon?: ReactNode }[];
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
  /** Shown while `value` is "" (nothing picked yet). */
  placeholder?: string;
  /** For the closed select. */
  className?: string;
}) {
  const id = useId();
  const dir = useDirection();
  const picked = options.find((o) => o.value === value);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-body-xxs leading-[1.6]">
        {label}
      </Label>
      <Select value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-line` : undefined}
          className={cn("w-full rounded-lg bg-page dark:bg-page", className)}
        >
          {/* The label itself, so it is there before the page hydrates. */}
          <SelectValue placeholder={placeholder}>
            {picked?.icon}
            {picked?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent dir={dir} position="popper">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.icon}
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
