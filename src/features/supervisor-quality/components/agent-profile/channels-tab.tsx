"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Add } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { DataTable } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { canEditPerson, type OrgViewer } from "@/features/organization";
import type { Queue } from "@/features/voice-telephony";
import { useUnits } from "@/hooks/use-units";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { queuesOn } from "../../lib/agents";
import {
  acceptTimes,
  agentChannels,
  answerTimes,
  chatLimits,
  missedActions,
  offlineActions,
  type Agent,
  type AgentChannel,
  type Routing,
  type Skill,
} from "../../lib/types";
import { updateRouting } from "../../services/agents";
import { ChannelName } from "../agent-status";
import { ChannelDialog } from "./channel-dialog";
import { SkillDialog } from "./skill-dialog";

const levelBadge = {
  native: "positive",
  expert: "positive",
  good: "neutral",
  basic: "warning",
} as const;

/** What reaches the agent, and how much at once. A Supervisor sees it; an Admin changes it. */
export function ChannelsTab({
  agent,
  queues,
  viewer,
  manage,
  timeZone,
}: {
  agent: Agent;
  queues: Queue[];
  viewer: OrgViewer;
  manage: boolean;
  timeZone: string;
}) {
  const t = useTranslations("Agents.routing");
  const all = useTranslations("Agents");
  const channelName = useTranslations("Agents.channels");
  const common = useTranslations("Common");
  const locale = useLocale();
  const units = useUnits();
  const [editing, setEditing] = useState<AgentChannel | "skill" | null>(null);
  const [busy, setBusy] = useState(false);
  const { routing, ext } = agent.details;
  const canEdit = manage && canEditPerson(viewer, agent.person);
  const locked = !canEdit || busy;

  const change = async (patch: Partial<Routing>) => {
    setBusy(true);
    try {
      await updateRouting(agent.id, patch);
      toast.custom(() => <ActionToast title={t("saved")} body={agent.person.name} />);
    } catch {
      toast.custom(() => <ActionToast title={common("failed")} />);
    } finally {
      setBusy(false);
    }
  };
  const turn = (channel: AgentChannel, on: boolean) =>
    change({
      channels: { ...routing.channels, [channel]: { ...routing.channels[channel], on } },
    });
  const text = "text-mini text-text-default";

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title={t("title")} subtitle={t("subtitle")}>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {agentChannels.map((channel) => {
            const { on, limit } = routing.channels[channel];
            const own = queuesOn(agent, channel);
            return (
              <li
                key={channel}
                className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line p-4"
              >
                <div className="flex items-center justify-between gap-2 text-body-xxs font-medium text-text-strong">
                  <ChannelName channel={channel} />
                  <Switch
                    checked={on}
                    disabled={locked}
                    aria-label={t("turn", { channel: channelName(channel) })}
                    onCheckedChange={(value) => turn(channel, value)}
                  />
                </div>
                <p className="text-micro text-text-muted">
                  {!on
                    ? t("off")
                    : channel === "voice"
                      ? t("rings", { ext, time: units.seconds(routing.noAnswer) })
                      : t("receives")}
                </p>
                <p className="flex items-baseline justify-between text-mini text-text-muted">
                  {t("atOnce")}
                  <span className="font-medium text-text-strong">{on ? limit : "—"}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {own.length === 0 ? (
                    <span className="text-micro text-text-muted">{t("inNoQueue")}</span>
                  ) : (
                    own.map((q) => (
                      <Badge key={q.id} variant="neutral">
                        <bdi>{q.name}</bdi>
                      </Badge>
                    ))
                  )}
                </div>
                {canEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-auto rounded-lg"
                    disabled={busy}
                    aria-label={t(on ? "editOf" : "turnOnOf", { channel: channelName(channel) })}
                    onClick={() => (on ? setEditing(channel) : turn(channel, true))}
                  >
                    {t(on ? "edit" : "turnOn")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-end gap-4 rounded-2xl bg-page p-4">
          <p className="min-w-0 flex-1 basis-72 text-mini text-text-default">
            {t("together", { count: routing.maxChats })}{" "}
            <Link
              href="/organization/queues"
              className="font-medium text-accent-text hover:underline"
            >
              {t("openQueues")}
            </Link>
          </p>
          <div className="w-44">
            <SelectField
              label={t("max")}
              value={String(routing.maxChats)}
              disabled={locked}
              className="bg-surface"
              options={chatLimits.map((n) => ({ value: String(n), label: String(n) }))}
              onChange={(v) => change({ maxChats: Number(v) })}
            />
          </div>
        </div>
      </SectionCard>
      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard
          title={t("skills.title")}
          subtitle={t("skills.subtitle")}
          action={
            canEdit && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() => setEditing("skill")}
              >
                <Add />
                {t("skills.add")}
              </Button>
            )
          }
        >
          {routing.skills.length === 0 ? (
            <EmptyLine>{t("skills.empty")}</EmptyLine>
          ) : (
            <DataTable<Skill>
              label={t("skills.title")}
              rows={routing.skills}
              rowKey={(s) => s.name}
              columns={[
                {
                  key: "name",
                  header: t("skills.name"),
                  className: "text-mini font-medium text-text-strong",
                  cell: (s) => all(`skillNames.${s.name}`),
                },
                {
                  key: "level",
                  header: t("skills.level"),
                  cell: (s) => (
                    <Badge variant={levelBadge[s.level]}>{all(`levels.${s.level}`)}</Badge>
                  ),
                },
                {
                  key: "by",
                  header: t("skills.by"),
                  className: text,
                  cell: (s) => <bdi>{s.setBy ?? t("skills.system")}</bdi>,
                },
                {
                  key: "since",
                  header: t("skills.since"),
                  className: text,
                  cell: (s) => formatDate(s.since, locale, timeZone),
                },
              ]}
            />
          )}
        </SectionCard>
        <SectionCard title={t("away.title")} subtitle={t("away.subtitle")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t("away.autoAccept")}
              value={String(routing.autoAccept)}
              disabled={locked}
              options={acceptTimes.map((n) => ({
                value: String(n),
                label: n ? t("away.after", { time: units.seconds(n) }) : t("away.never"),
              }))}
              onChange={(v) => change({ autoAccept: Number(v) })}
            />
            <SelectField
              label={t("away.noAnswer")}
              value={String(routing.noAnswer)}
              disabled={locked}
              options={answerTimes.map((n) => ({
                value: String(n),
                label: t("away.after", { time: units.seconds(n) }),
              }))}
              onChange={(v) => change({ noAnswer: Number(v) })}
            />
            <SelectField
              label={t("away.onMissed")}
              value={routing.onMissed}
              disabled={locked}
              options={missedActions.map((v) => ({ value: v, label: t(`away.actions.${v}`) }))}
              onChange={(onMissed) => change({ onMissed })}
            />
            <SelectField
              label={t("away.ifOffline")}
              value={routing.ifOffline}
              disabled={locked}
              options={offlineActions.map((v) => ({ value: v, label: t(`away.actions.${v}`) }))}
              onChange={(ifOffline) => change({ ifOffline })}
            />
          </div>
          <div>
            <ToggleRow
              label={t("overflow.label")}
              hint={t("overflow.hint")}
              checked={routing.overflow}
              disabled={locked}
              onChange={(overflow) => change({ overflow })}
            />
            <ToggleRow
              label={t("campaigns.label")}
              hint={t("campaigns.hint")}
              checked={routing.campaigns}
              disabled={locked}
              onChange={(campaigns) => change({ campaigns })}
            />
          </div>
        </SectionCard>
      </div>
      {editing === "skill" && (
        <SkillDialog agent={agent} viewerName={viewer.name} onClose={() => setEditing(null)} />
      )}
      {editing && editing !== "skill" && (
        <ChannelDialog
          agent={agent}
          channel={editing}
          queues={queues.filter((q) => (q.channels as string[]).includes(editing))}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
