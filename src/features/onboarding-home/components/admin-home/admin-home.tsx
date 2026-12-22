import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { AdminHomeData } from "../../lib/types";
import { AdminActivityCard } from "./admin-activity-card";
import { AlertsCard } from "./alerts-card";
import { ChannelHealthCard } from "./channel-health-card";
import { KpiRow } from "./kpi-row";
import { PlanUsageCard } from "./plan-usage-card";
import { QueuesCard } from "./queues-card";
import { SetupCard } from "./setup-card";
import { TeamSeatsCard } from "./team-seats-card";

/**
 * 2.1 Admin home (Figma Demo "2.1 Admin home — hi-fi", MOD-12). Organization-wide
 * view: headline numbers, plan, setup, channels, audit activity, seats, queues, alerts.
 * Live-queue detail is left to Supervisor home (2.2) and Live & Monitor (8.x).
 */
export function AdminHome({
  data,
  orgName,
  now = new Date(),
}: {
  data: AdminHomeData;
  orgName: string;
  now?: Date;
}) {
  const t = useTranslations("Home.page");
  const locale = useLocale();
  const setupOpen = data.setup.some((s) => !s.done);
  const agentSeats = data.plan.meters.find((m) => m.key === "agentSeats");

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-[3px]">
          <h1 className="truncate text-h2 leading-tight font-normal">{orgName}</h1>
          <p className="text-mini text-text-muted">{t("subtitle", { timeZone: data.timeZone })}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="rounded-lg text-body-sm">
            <Link href="/organization">{t("invite")}</Link>
          </Button>
          <Button asChild className="rounded-lg text-body-sm">
            <Link href="/channels">{t("addChannel")}</Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <KpiRow kpis={data.kpis} />

        {/* Plan + setup share one white block, like the Figma "Row A". */}
        <div className="grid rounded-[40px] bg-surface lg:grid-cols-3">
          <PlanUsageCard
            plan={data.plan}
            timeZone={data.timeZone}
            className={setupOpen ? "lg:col-span-2" : "lg:col-span-3"}
          />
          {setupOpen && <SetupCard steps={data.setup} />}
        </div>

        <div className="grid gap-1.5 lg:grid-cols-3">
          <ChannelHealthCard channels={data.channels} />
          <AdminActivityCard
            activity={data.activity}
            now={now}
            timeZone={data.timeZone}
            locale={locale}
          />
          <TeamSeatsCard
            team={data.team}
            plan={data.plan.plan}
            seatsUsed={agentSeats?.used ?? 0}
          />
        </div>

        <div className="grid rounded-[40px] bg-surface lg:grid-cols-3">
          <QueuesCard queues={data.queues} className="lg:col-span-2" />
          <AlertsCard alerts={data.alerts} />
        </div>
      </div>
    </div>
  );
}
