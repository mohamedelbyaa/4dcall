"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Message } from "../../lib/types";

type DayMessage = Extract<Message, { kind: "day" }>;

/** "Today" / "Yesterday" / date chip between messages. */
export function DaySeparator({ message: m, first }: { message: DayMessage; first?: boolean }) {
  const t = useTranslations("Chat");
  return (
    <li className={cn("flex justify-center", !first && "pt-6")}>
      <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-text-muted shadow-[0_1px_3px_rgb(0_0_0/0.08)] dark:bg-surface-muted">
        {m.labelKey ? t(`thread.${m.labelKey}`) : m.label}
      </span>
    </li>
  );
}
