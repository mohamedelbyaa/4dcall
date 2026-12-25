import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Call, Instagram, Message, Messenger, Whatsapp, type AppIcon } from "@/components/icons";
import type { AgentChannel, AgentStatus } from "../lib/types";

const variant = {
  available: "positive",
  onCall: "outline",
  busy: "warning",
  break: "warning",
  away: "warning",
  offline: "neutral",
  invited: "neutral",
  deactivated: "negative",
} as const satisfies Record<AgentStatus, string>;

/** Status in words, with how long it has lasted when known. */
export function AgentStatusBadge({ status, time }: { status: AgentStatus; time?: string }) {
  const t = useTranslations("Agents.statuses");
  return (
    <Badge variant={variant[status]}>
      {t(status)}
      {time && (
        <>
          <span aria-hidden="true">·</span>
          <bdi className="tabular-nums">{time}</bdi>
        </>
      )}
    </Badge>
  );
}

const icons: Record<AgentChannel, AppIcon> = {
  voice: Call,
  whatsapp: Whatsapp,
  instagram: Instagram,
  messenger: Messenger,
  webchat: Message,
};

/** Icon and name of a channel. */
export function ChannelName({ channel }: { channel: AgentChannel }) {
  const t = useTranslations("Agents.channels");
  const Icon = icons[channel];
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{t(channel)}</span>
    </span>
  );
}
