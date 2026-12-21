import type { ComponentProps } from "react";
import { Add, Call, type AppIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type Tone = "accept" | "end" | "quiet";

/** 44px round call buttons (answer / decline / hang up) and small 28–30px quiet buttons (close, call row). */
export function RoundIconButton({
  tone,
  size = 44,
  icon: Icon = Call,
  iconClassName,
  className,
  ...props
}: ComponentProps<"button"> & {
  tone: Tone;
  size?: 28 | 30 | 44;
  icon?: AppIcon;
  iconClassName?: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        size === 44 && "size-11",
        size === 30 && "size-[30px]",
        size === 28 && "size-7",
        tone === "accept" && "bg-call-accept text-call-accept-fg hover:bg-call-accept/90",
        tone === "end" && "bg-call-end text-white hover:bg-call-end/90",
        tone === "quiet" && "bg-page text-text-strong hover:bg-surface-muted",
        className,
      )}
      {...props}
    >
      <Icon
        className={cn(
          size === 44 ? "size-[18px]" : size === 30 ? "size-[13px]" : "size-3",
          iconClassName,
        )}
      />
    </button>
  );
}

/** Red hang-up / decline button: the phone icon turned down (Figma rotates it 135°). */
export function EndCallButton(props: ComponentProps<"button">) {
  return <RoundIconButton tone="end" iconClassName="rotate-[135deg]" {...props} />;
}

/** Small round × in the card header. */
export function CloseButton(props: ComponentProps<"button">) {
  return (
    <RoundIconButton
      tone="quiet"
      size={28}
      icon={Add}
      iconClassName="rotate-45 size-3.5"
      {...props}
    />
  );
}
