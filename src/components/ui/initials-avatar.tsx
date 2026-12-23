import { cn } from "@/lib/utils";

const sizeClass = {
  sm: "size-8 text-xs",
  md: "size-9 text-xs",
  lg: "size-16 text-lg",
} as const;

/** Round avatar with a person's initials. Colours and odd sizes go through `className`. */
export function InitialsAvatar({
  initials,
  size = "md",
  className,
}: {
  initials: string;
  size?: keyof typeof sizeClass;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-surface-muted font-semibold text-avatar-text",
        sizeClass[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
