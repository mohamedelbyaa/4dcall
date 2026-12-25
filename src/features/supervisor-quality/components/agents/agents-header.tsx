"use client";

import { useTranslations } from "next-intl";
import { Add, ExportIcon } from "@/components/icons";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { seatsUsed, type Person } from "@/features/organization";
import { Link } from "@/i18n/navigation";
import { agentStats } from "../../lib/agents";
import type { Agent, AgentsContext } from "../../lib/types";

const action = "h-10 rounded-xl px-4";

/** Title, counts and actions, the same on every Agents tab. No `onExport` = nothing to export. */
export function AgentsHeader({
  data,
  agents,
  people,
  onExport,
}: {
  data: AgentsContext;
  agents: Agent[];
  people: Person[];
  onExport?: () => void;
}) {
  const t = useTranslations("Agents");
  const manage = data.access === "manage";
  const stats = agentStats(agents);
  return (
    <PageHeader
      title={t("title")}
      subtitle={t(manage ? "list.subtitle" : "list.subtitleTeam", {
        count: stats.total,
        online: stats.online,
        used: seatsUsed(people),
        seats: data.seats,
        team: data.viewer.team ?? "",
      })}
      actions={
        manage && (
          <>
            <Button variant="outline" className={action} disabled={!onExport} onClick={onExport}>
              <ExportIcon />
              {t("list.export")}
            </Button>
            <Button asChild className={action}>
              <Link href="/agents/new">
                <Add />
                {t("list.add")}
              </Link>
            </Button>
          </>
        )
      }
    />
  );
}
