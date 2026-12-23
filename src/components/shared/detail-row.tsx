import type { ReactNode } from "react";
import type { AppIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Icon, label and value line of the customer sidebar. Place it inside a <dl>. */
export function DetailRow({
  icon: Icon,
  label,
  value,
  wide = false,
}: {
  icon: AppIcon;
  label: string;
  value: ReactNode;
  /** Wider label column (Requirements section). */
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid items-center pt-4",
        wide
          ? "grid-cols-[16px_136px_1fr] gap-x-2 ps-2"
          : "grid-cols-[16px_72px_1fr] gap-x-3 ps-2.5",
      )}
    >
      <Icon className={cn("size-4", wide ? "text-text-subtle" : "text-text-muted")} />
      <dt className="truncate text-[13px] leading-[1.6] text-text-muted">{label}</dt>
      <dd className="truncate text-[13px] leading-[1.6] font-medium text-text-strong">
        {value ? <bdi>{value}</bdi> : "—"}
      </dd>
    </div>
  );
}
