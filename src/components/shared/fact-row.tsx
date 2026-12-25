import type { ReactNode } from "react";

/** Label at the start, value at the end, a line under it. Place it inside a <dl>. */
export function FactRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-mini last:border-b-0">
      <dt className="shrink-0 text-text-muted">{label}</dt>
      <dd className="min-w-0 text-end font-medium break-words text-text-strong">{children}</dd>
    </div>
  );
}
