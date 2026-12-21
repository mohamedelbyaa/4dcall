import { cn } from "@/lib/utils";

/** Callout inside the card: hold info, error, reconnecting, WhatsApp hint. */
export function Note({
  tone,
  children,
  className,
}: {
  tone: "hold" | "negative" | "info" | "muted";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "negative" ? "alert" : undefined}
      className={cn(
        "w-full rounded-[10px] border px-3 py-2.5 text-xs text-text-strong",
        tone === "hold" && "border-call-hold/50 bg-call-hold/10",
        tone === "negative" && "border-negative/50 bg-negative/10",
        tone === "info" && "border-call-info/50 bg-call-info/10",
        tone === "muted" && "border-transparent bg-page",
        className,
      )}
    >
      {children}
    </div>
  );
}
