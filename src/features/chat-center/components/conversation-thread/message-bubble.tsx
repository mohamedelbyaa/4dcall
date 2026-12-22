import { ChannelIcon } from "@/components/icons/channel-icon";
import { cn } from "@/lib/utils";
import type { Message } from "../../lib/types";
import { MessageMeta } from "./message-meta";

type TextMessage = Extract<Message, { kind: "in" | "out" }>;

/** Text message. Incoming = bordered with the channel icon, outgoing = neutral surface (owner, 21 Dec 2026: no brand colour on bubbles). */
export function MessageBubble({ message: m }: { message: TextMessage }) {
  const out = m.kind === "out";
  return (
    <li className={cn("flex items-start gap-2.5 pt-4", out && "justify-end")}>
      {!out && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong">
          <ChannelIcon view={m.channel} className="size-[18px]" />
        </span>
      )}
      <div className={cn("flex max-w-[448px] flex-col gap-1", out && "items-end")}>
        <p
          dir="auto"
          className={cn(
            "p-4 text-[13px]",
            out
              ? "rounded-2xl rounded-se-sm border border-line bg-surface-muted text-text-strong"
              : "rounded-2xl rounded-ss-sm border border-line bg-surface-raised text-text-strong dark:border-transparent",
          )}
        >
          {m.text}
        </p>
        <MessageMeta channel={m.channel} time={m.time} />
      </div>
    </li>
  );
}
