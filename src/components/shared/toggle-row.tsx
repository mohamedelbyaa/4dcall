"use client";

import { useId } from "react";
import { Switch } from "@/components/ui/switch";

/** Label, one line on what turning it on does, and the switch (Figma "Toggle row"). */
export function ToggleRow({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor={id} className="text-body-xxs font-medium text-text-strong">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-micro text-text-muted">
            {hint}
          </p>
        )}
      </div>
      <Switch
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </div>
  );
}
