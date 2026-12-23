import {
  Call,
  Instagram,
  Message,
  MessageText,
  Messenger,
  Send2,
  Sms,
  Whatsapp,
  type AppIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import type { ChannelKind } from "../lib/types";

const icons: Record<ChannelKind, AppIcon> = {
  voice: Call,
  whatsapp: Whatsapp,
  instagram: Instagram,
  messenger: Messenger,
  email: Sms,
  livechat: Message,
  sms: MessageText,
  telegram: Send2,
};

const tint: Partial<Record<ChannelKind, string>> = {
  whatsapp: "bg-positive-bg text-positive",
  instagram: "bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
};

/** The channel's icon on a 40px tile. */
export function ChannelTile({ kind, tinted }: { kind: ChannelKind; tinted?: boolean }) {
  const Icon = icons[kind];
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-text-strong",
        tinted && tint[kind],
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
