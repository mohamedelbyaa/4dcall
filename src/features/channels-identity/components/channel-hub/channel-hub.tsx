"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyLine } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { isLive, useConnections, withConnections } from "../../lib/connections-store";
import type { ChannelHubData, HubChannel } from "../../lib/types";
import { ChannelCard } from "../channel-card";
import { ConnectDialog } from "../connect-dialog";
import { NoAccess } from "@/components/shared/no-access";
import { SoonButton } from "@/components/shared/soon-button";
import { HubStats } from "./hub-stats";

/** 11.1 Channel hub (Figma 627:46144): headline numbers, connected channels, channels to add. */
export function ChannelHub({ data }: { data: ChannelHubData }) {
  const t = useTranslations("Channels");
  const connected = useConnections((s) => s.connected);
  const [connecting, setConnecting] = useState<HubChannel | null>(null);
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;

  const canManage = data.access === "manage";
  const channels = withConnections(data.channels, connected);
  const live = channels.filter(isLive);
  const available = channels.filter((c) => !isLive(c));
  const grid = "grid gap-x-4 gap-y-3 md:grid-cols-2 xl:grid-cols-3";
  const card = (c: HubChannel) => (
    <ChannelCard key={c.kind} channel={c} canManage={canManage} onConnect={setConnecting} />
  );

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title={t("hub.title")}
        subtitle={t("hub.subtitle")}
        actions={
          <>
            <SoonButton soonLabel={t("soon")} variant="outline" className="rounded-lg text-body-sm">
              {t("actions.analytics")}
            </SoonButton>
            {canManage && (
              <Button asChild data-tour="add-channel" className="rounded-lg text-body-sm">
                <Link href="/channels/add">{t("actions.add")}</Link>
              </Button>
            )}
          </>
        }
      />
      <div className="flex flex-col gap-4">
        <HubStats stats={data.stats} live={live.length} total={channels.length} />
        <SectionCard
          title={t("hub.connected")}
          subtitle={t("hub.connectedNote", {
            count: live.length,
            countText: formatNumber(live.length),
          })}
        >
          {live.length > 0 ? (
            <ul className={grid}>{live.map(card)}</ul>
          ) : (
            <EmptyLine>{t("hub.noneConnected")}</EmptyLine>
          )}
        </SectionCard>
        <SectionCard title={t("hub.available")} subtitle={t("hub.availableNote")}>
          {available.length > 0 ? (
            <ul className={grid}>{available.map(card)}</ul>
          ) : (
            <EmptyLine>{t("hub.allConnected")}</EmptyLine>
          )}
        </SectionCard>
      </div>
      <ConnectDialog
        channel={connecting}
        onClose={() => setConnecting(null)}
        onBack={() => setConnecting(null)}
      />
    </div>
  );
}
