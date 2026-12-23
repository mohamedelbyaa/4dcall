import { cn } from "@/lib/utils";

/**
 * Red round counter for unread messages and missed calls. Renders nothing at zero.
 * Pass `label` ("3 unread") for screen readers; leave it out when the parent already says it.
 */
export function CountBadge({
  count,
  label,
  size = "sm",
  max = 99,
  className,
}: {
  count: number;
  label?: string;
  /** sm = 18px (inside cards and buttons), md = 20px (conversation list). */
  size?: "sm" | "md";
  /** Above this the badge shows "99+". */
  max?: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-unread px-1 text-micro text-white tabular-nums",
        size === "md" ? "h-5 min-w-5 font-semibold" : "h-[18px] min-w-[18px] font-medium",
        className,
      )}
    >
      <bdi>{count > max ? `${max}+` : count}</bdi>
    </span>
  );
}
