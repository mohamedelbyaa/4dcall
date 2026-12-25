import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Rows divided by hairlines (Figma "hair"). */
export function DividedList({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn("flex flex-col divide-y divide-line", className)}>{children}</ul>;
}
