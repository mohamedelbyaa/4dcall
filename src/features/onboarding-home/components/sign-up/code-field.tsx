"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { CODE_LENGTH, codeDigits } from "../../lib/auth";

/** Six boxes, three and three. One real input lies over them, so paste and SMS autofill work. */
export function CodeField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (code: string) => void;
  error?: string;
}) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const current = Math.min(value.length, CODE_LENGTH - 1);
  return (
    <div className="flex flex-col gap-2">
      <div dir="ltr" className="relative flex w-fit items-center gap-2">
        {[0, 3].map((start) => (
          <div key={start} aria-hidden="true" className="flex items-center gap-2">
            {start > 0 && <span className="text-text-muted">–</span>}
            <span className="flex overflow-hidden rounded-xl border border-line-strong bg-page">
              {[0, 1, 2].map((offset) => {
                const i = start + offset;
                return (
                  <span
                    key={i}
                    className={cn(
                      "flex h-11 w-11 items-center justify-center text-body-lg tabular-nums not-first:border-s not-first:border-line-strong",
                      focused && i === current && "inset-ring-2 inset-ring-ring",
                    )}
                  >
                    {value[i]}
                  </span>
                );
              })}
            </span>
          </div>
        ))}
        <input
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={value}
          onChange={(e) => onChange(codeDigits(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 cursor-text opacity-0"
        />
      </div>
      {error && (
        <p id={id} role="alert" className="text-micro text-negative">
          {error}
        </p>
      )}
    </div>
  );
}
