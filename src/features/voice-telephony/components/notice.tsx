import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

/** One line above the numbers that explains a rule of the page (Figma "Heads up"). */
export function Notice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface px-3 py-2">
      <Badge variant="positive">{label}</Badge>
      <p className="text-mini text-text-default">{children}</p>
    </div>
  );
}
