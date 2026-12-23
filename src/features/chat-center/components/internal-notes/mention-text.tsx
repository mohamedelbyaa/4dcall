import { cn } from "@/lib/utils";
import { teammates } from "../../data/mock-data";
import { splitMentions } from "../../lib/mentions";

/**
 * Note or chat text with @mentions shown as chips (Figma status/info subtle + foreground).
 * "onBrand" = inside an indigo chat bubble, where the chip is a light overlay.
 */
export function MentionText({
  text,
  tone = "default",
  className,
}: {
  text: string;
  tone?: "default" | "onBrand";
  className?: string;
}) {
  return (
    <p dir="auto" className={cn("whitespace-pre-wrap", className)}>
      {splitMentions(text, teammates).map((s, i) =>
        s.type === "mention" ? (
          <span
            key={i}
            className={cn(
              "rounded-md px-1.5 py-px font-medium",
              tone === "onBrand"
                ? "bg-white/20 text-white"
                : "bg-teal-50 text-accent-text dark:bg-teal-950",
            )}
          >
            {s.value}
          </span>
        ) : (
          <span key={i}>{s.value}</span>
        ),
      )}
    </p>
  );
}
