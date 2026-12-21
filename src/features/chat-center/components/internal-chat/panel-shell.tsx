import type { ReactNode } from "react";

/** Floating card over the customer sidebar (Figma "Internal chat panel", 2121:59843): radius 32, border, soft shadow. */
export function PanelShell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="absolute inset-x-0 top-12 bottom-[88px] z-10 flex max-h-[879px] min-h-0 flex-col overflow-hidden rounded-[32px] border border-line bg-surface shadow-[0_4px_24px_rgba(15,23,41,0.08)]"
    >
      {children}
    </section>
  );
}
