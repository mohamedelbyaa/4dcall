"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyLine } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { isLive, useConnections, withConnections } from "../../lib/connections-store";
import type { ChannelHubData, HubChannel } from "../../lib/types";
import { ChannelCard } from "../channel-card";
import { ConnectDialog } from "../connect-dialog";
import { NoAccess } from "@/components/shared/no-access";
import { SoonButton } from "@/components/shared/soon-button";

/** 11.4 Add a channel (Figma 627:46299): every channel that isn't connected yet. Admins only. */
export function AddChannel({ data }: { data: ChannelHubData }) {
  const t = useTranslations("Channels");
  const router = useRouter();
  const connected = useConnections((s) => s.connected);
  const [connecting, setConnecting] = useState<HubChannel | null>(null);
  if (data.access !== "manage")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;

  const available = withConnections(data.channels, connected).filter((c) => !isLive(c));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("add.title")}
        subtitle={t("add.subtitle")}
        actions={
          <>
            <Button asChild variant="ghost" className="rounded-lg text-body-sm">
              <Link href="/channels">{t("actions.cancel")}</Link>
            </Button>
            <SoonButton soonLabel={t("soon")} variant="outline" className="rounded-lg text-body-sm">
              {t("actions.saveDraft")}
            </SoonButton>
          </>
        }
      />
      <SectionCard title={t("add.pick")} subtitle={t("add.pickNote")} className="min-h-[501px]">
        {available.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {available.map((c) => (
              <ChannelCard key={c.kind} channel={c} canManage onConnect={setConnecting} />
            ))}
          </ul>
        ) : (
          <EmptyLine>{t("hub.allConnected")}</EmptyLine>
        )}
      </SectionCard>
      <ConnectDialog
        channel={connecting}
        onClose={() => setConnecting(null)}
        onBack={() => router.push("/channels")}
      />
    </div>
  );
}
