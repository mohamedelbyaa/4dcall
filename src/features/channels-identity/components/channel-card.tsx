"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { isLive } from "../lib/connections-store";
import type { ChannelStatus, HubChannel } from "../lib/types";
import { ChannelTile } from "./channel-icon";
import { SoonButton } from "@/components/shared/soon-button";

const badge = {
  healthy: "positive",
  expiring: "warning",
  notConnected: "neutral",
  later: "neutral",
} as const satisfies Record<ChannelStatus, string>;

const action = "rounded-lg px-2.5 text-body-sm";

/** One channel (Figma "Channel / …"): icon, name, one line, state, and its next step. */
export function ChannelCard({
  channel: c,
  canManage,
  onConnect,
}: {
  channel: HubChannel;
  canManage: boolean;
  onConnect: (channel: HubChannel) => void;
}) {
  const t = useTranslations("Channels");
  const live = isLive(c);
  return (
    <li
      className={cn(
        "flex min-w-0 flex-col gap-3.5 rounded-[20px] p-[18px]",
        c.status === "expiring"
          ? "bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-line"
          : "bg-surface-muted",
      )}
    >
      <div className="flex items-start gap-3">
        <ChannelTile kind={c.kind} tinted={live} />
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <h3 className={cn("truncate text-h9 font-semibold", !live && "text-text-muted")}>
            {t(`names.${c.kind}`)}
          </h3>
          <p className="text-micro text-text-muted">
            <ChannelLine channel={c} />
          </p>
        </div>
        <Badge variant={badge[c.status]}>{t(`status.${c.status}`)}</Badge>
      </div>
      {canManage && (
        <div className="mt-auto">
          {c.status === "later" ? (
            <SoonButton soonLabel={t("soon")} variant="ghost" size="sm" className={action}>
              {t("actions.readPlan")}
            </SoonButton>
          ) : c.kind === "voice" && live ? (
            <Button asChild variant="outline" size="sm" className={action}>
              <Link href="/channels/numbers">
                {t("actions.manage")} <span className="sr-only">{t(`names.${c.kind}`)}</span>
              </Link>
            </Button>
          ) : c.status === "healthy" ? (
            <SoonButton soonLabel={t("soon")} variant="outline" size="sm" className={action}>
              {t("actions.manage")}
            </SoonButton>
          ) : c.connectable ? (
            <Button
              variant={c.status === "expiring" ? "default" : "outline"}
              size="sm"
              className={action}
              onClick={() => onConnect(c)}
            >
              {t(c.status === "expiring" ? "actions.reconnect" : "actions.connect")}{" "}
              <span className="sr-only">{t(`names.${c.kind}`)}</span>
            </Button>
          ) : (
            <SoonButton soonLabel={t("soon")} variant="outline" size="sm" className={action}>
              {t("actions.connect")}
            </SoonButton>
          )}
        </div>
      )}
    </li>
  );
}

/** What the connected channel is doing, or what a missing one would add. */
function ChannelLine({ channel: { kind, detail } }: { channel: HubChannel }) {
  const t = useTranslations("Channels");
  if (!detail) return t(`about.${kind}`);
  const bdi = (chunks: React.ReactNode) => <bdi>{chunks}</bdi>;
  switch (detail.key) {
    case "voice":
      return t("details.voice", {
        numbers: detail.numbers,
        numbersText: formatNumber(detail.numbers),
        flows: detail.flows,
        flowsText: formatNumber(detail.flows),
        uptime: formatPercent(detail.uptime),
      });
    case "whatsapp":
      return t("details.whatsapp", {
        numbers: detail.numbers,
        numbersText: formatNumber(detail.numbers),
        templates: detail.templates,
        templatesText: formatNumber(detail.templates),
      });
    case "tokenExpires":
      return t.rich("details.tokenExpires", {
        handle: detail.handle,
        days: detail.days,
        daysText: formatNumber(detail.days),
        bdi,
      });
    case "connectedAs":
      return t.rich("details.connectedAs", { name: detail.name, bdi });
  }
}
