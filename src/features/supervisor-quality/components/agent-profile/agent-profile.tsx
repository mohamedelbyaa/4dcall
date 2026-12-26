"use client";

import { useTranslations } from "next-intl";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { Chart2, Headphone, MessageText, Profile2User } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { NoAccess } from "@/components/shared/no-access";
import { PageTabs } from "@/components/shared/page-tabs";
import { SoonButton } from "@/components/shared/soon-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { useAgents, useAgentsHref } from "../../hooks/use-agents";
import { isUnrouted, isWorking } from "../../lib/agents";
import type { AgentData } from "../../lib/types";
import { AgentStatusBadge } from "../agent-status";
import { ActivityTab } from "./activity-tab";
import { ChannelsTab } from "./channels-tab";
import { OverviewTab } from "./overview-tab";
import { PerformanceTab } from "./performance-tab";
import { ScheduleTab } from "./schedule-tab";

const tabKeys = ["overview", "performance", "channels", "schedule", "activity"] as const;
const action = "h-10 rounded-xl px-4";

type Loaded = Exclude<AgentData, { access: "none" }>;

/** 17.3 Agent profile (Figma 628:63438 – 628:64520). The open tab lives in the URL. */
export function AgentProfile({ data }: { data: AgentData }) {
  const t = useTranslations("Agents");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Profile data={data} />;
}

function Profile({ data }: { data: Loaded }) {
  const t = useTranslations("Agents.profile");
  const all = useTranslations("Agents");
  const common = useTranslations("Common");
  const listHref = useAgentsHref();
  const [tab] = useQueryState("tab", parseAsStringLiteral(tabKeys).withDefault("overview"));
  const { agents, queues } = useAgents(data);
  const agent = agents.find((a) => a.id === data.id);

  if (!agent)
    return (
      <EmptyState
        icon={Profile2User}
        title={t("notFound.title")}
        description={t("notFound.body")}
        className="rounded-[32px] bg-surface py-24"
        action={
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={listHref}>{t("notFound.back")}</Link>
          </Button>
        }
      />
    );

  const { person, details, status } = agent;
  const { report } = data;
  const expert = details.routing.skills.filter((s) => s.level === "expert");
  const facts = [
    details.jobTitle,
    person.team,
    t("ext", { ext: details.ext }),
    person.email,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      <div className="mb-3 flex flex-wrap items-center gap-4 rounded-[32px] bg-surface p-5">
        <InitialsAvatar size="lg" initials={initialsOf(person.name)} className="text-accent-text" />
        <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1.5">
          <h1 className="text-h2 leading-tight font-normal sm:text-h1">
            <bdi>{person.name}</bdi>
          </h1>
          <p className="text-mini text-text-muted">
            {facts.map((fact, i) => (
              <span key={fact}>
                {i > 0 && " · "}
                <bdi>{fact}</bdi>
              </span>
            ))}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <AgentStatusBadge
              status={status}
              time={isWorking(status) ? formatDuration(details.statusFor) : undefined}
            />
            {isUnrouted(agent) && <Badge variant="negative">{all("list.needsRouting")}</Badge>}
            {expert.map((s) => (
              <Badge key={s.name} variant="neutral">
                {t("expert", { skill: all(`skillNames.${s.name}`) })}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
            <MessageText />
            {t("message")}
          </SoonButton>
          {status === "onCall" ? (
            <Button asChild variant="outline" className={action}>
              <Link href={`/live/calls?call=call-${agent.id}`}>
                <Headphone />
                {t("openCall")}
              </Link>
            </Button>
          ) : (
            <span title={t("notOnCall")} className="inline-flex cursor-not-allowed">
              <Button variant="outline" className={action} disabled>
                <Headphone />
                {t("openCall")} <span className="sr-only">({t("notOnCall")})</span>
              </Button>
            </span>
          )}
        </div>
      </div>
      <PageTabs
        label={t("tabs.label")}
        soonLabel={common("soon")}
        active={tab}
        tabs={tabKeys.map((key) => ({
          key,
          label: t(`tabs.${key}`),
          href: `/agents/${agent.id}${key === "overview" ? "" : `?tab=${key}`}`,
        }))}
      />
      {tab === "channels" ? (
        <ChannelsTab
          agent={agent}
          queues={queues}
          viewer={data.viewer}
          manage={data.access === "manage"}
          timeZone={data.timeZone}
        />
      ) : !report ? (
        <EmptyState
          icon={Chart2}
          title={t("noReport.title")}
          description={t("noReport.body")}
          className="rounded-[32px] bg-surface py-24"
        />
      ) : tab === "performance" ? (
        <PerformanceTab agent={agent} report={report} now={data.now} timeZone={data.timeZone} />
      ) : tab === "schedule" ? (
        <ScheduleTab report={report} now={data.now} timeZone={data.timeZone} />
      ) : tab === "activity" ? (
        <ActivityTab agent={agent} report={report} now={data.now} timeZone={data.timeZone} />
      ) : (
        <OverviewTab report={report} timeZone={data.timeZone} />
      )}
    </div>
  );
}
