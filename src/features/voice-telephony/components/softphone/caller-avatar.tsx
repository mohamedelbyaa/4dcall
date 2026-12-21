import { cn } from "@/lib/utils";

type Ring = "neutral" | "accept" | "brand" | "hold";

/**
 * 56px caller avatar: gradient initials inside a tinted ring.
 * Ring colour follows the call: green while ringing, blue while talking, amber on hold.
 */
export function CallerAvatar({
  initials,
  ring = "neutral",
  badge,
}: {
  initials: string;
  ring?: Ring;
  /** Small pill over the bottom of the avatar, e.g. "VIP". */
  badge?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center rounded-full",
        ring === "neutral" && "bg-line",
        ring === "accept" && "bg-call-accept/20",
        ring === "brand" && "bg-link/20",
        ring === "hold" && "bg-call-hold/25",
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-brand text-body-sm font-semibold text-slate-950">
        {initials}
      </div>
      {badge && (
        <span className="absolute start-0.5 top-[41px] flex h-[15px] w-[52px] items-center justify-center rounded-full bg-call-hold text-micro font-medium text-call-accept-fg">
          {badge}
        </span>
      )}
    </div>
  );
}

/** 56px icon tile for system states (voicemail, failed, reconnecting, leave). */
export function StateIcon({
  tone,
  children,
}: {
  tone: "negative" | "hold";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-full",
        tone === "negative" && "bg-negative/15 text-negative",
        tone === "hold" && "bg-call-hold/15 text-call-hold",
      )}
    >
      {children}
    </div>
  );
}

/** 32px initials circle for list rows (recent, contacts, transfer targets). */
export function RowAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-page font-heading text-micro font-semibold text-text-strong",
        className,
      )}
    >
      {initials}
    </span>
  );
}
