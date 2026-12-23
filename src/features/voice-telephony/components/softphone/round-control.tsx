import type { ComponentProps } from "react";
import type { AppIcon } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const shell =
  "group flex w-[52px] flex-col items-center gap-[5px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function Face({
  icon: Icon,
  label,
  active = false,
  tone = "default",
}: {
  icon: AppIcon;
  label: string;
  active?: boolean;
  tone?: "default" | "hold";
}) {
  return (
    <>
      <span
        className={cn(
          "flex size-[38px] items-center justify-center rounded-full bg-page text-text-strong transition-colors group-hover:bg-surface-muted",
          active &&
            tone === "default" &&
            "bg-text-strong text-surface group-hover:bg-text-strong/90",
          active &&
            tone === "hold" &&
            "bg-call-hold text-call-accept-fg group-hover:bg-call-hold/90",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span
        className={cn(
          "text-micro font-medium text-text-muted",
          active && tone === "hold" && "text-call-hold",
          active && tone === "default" && "text-text-strong",
        )}
      >
        {label}
      </span>
    </>
  );
}

/** In-call control: 38px round button with a label under it (Mute, Hold, Keypad …). */
export function RoundControl({
  icon,
  label,
  active,
  tone,
  pressed,
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  icon: AppIcon;
  label: string;
  active?: boolean;
  /** "hold" turns the button amber while the call is on hold. */
  tone?: "default" | "hold";
  pressed?: boolean;
}) {
  return (
    <button type="button" aria-pressed={pressed} {...props} className={shell}>
      <Face icon={icon} label={label} active={active} tone={tone} />
    </button>
  );
}

/** Same look as RoundControl, but opens a page (Notes). */
export function RoundControlLink({
  icon,
  label,
  href,
}: {
  icon: AppIcon;
  label: string;
  href: string;
}) {
  return (
    <Link href={href} className={shell}>
      <Face icon={icon} label={label} />
    </Link>
  );
}
