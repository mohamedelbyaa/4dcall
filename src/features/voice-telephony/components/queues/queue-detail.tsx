"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Activity, Call, Chart2, Headphone, Profile2User } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { EmptyState } from "@/components/shared/empty-state";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SoonButton } from "@/components/shared/soon-button";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { useQueueListHref, useQueues } from "../../hooks/use-queue-list";
import {
  isOnline,
  memberRows,
  type Queue,
  type QueueDetailData,
  type QueueName,
} from "../../lib/queues";
import { useVoiceStore } from "../../lib/voice-store";
import { updateQueues } from "../../services/queues";
import { MembersCard } from "./members-card";
import { RulesCard } from "./rules-card";

const action = "h-10 rounded-xl px-4";

type Allowed = Exclude<QueueDetailData, { access: "none" }>;

/** One queue (Figma 627:52675): live numbers, who is in it, and how it offers calls. */
export function QueueDetail({ data }: { data: QueueDetailData }) {
  const t = useTranslations("Queues");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <FindQueue data={data} />;
}

function FindQueue({ data }: { data: Allowed }) {
  const t = useTranslations("Queues");
  const href = useQueueListHref();
  const names = useQueues(data.names);
  const saved = useVoiceStore((s) => s.queues[data.id]);
  // A queue added in this session is only in the browser until there is an API.
  const addedHere = !data.names.some((q) => q.id === data.id);
  const queue = data.queue || addedHere ? (saved ?? data.queue) : null;
  if (!queue)
    return (
      <EmptyState
        icon={Headphone}
        title={t("notFound.title")}
        description={t("notFound.body")}
        className="rounded-[32px] bg-surface py-24"
        action={
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={href}>{t("notFound.back")}</Link>
          </Button>
        }
      />
    );
  return <QueueEditor queue={queue} names={names} data={data} />;
}

function QueueEditor({ queue, names, data }: { queue: Queue; names: QueueName[]; data: Allowed }) {
  const t = useTranslations("Queues");
  const common = useTranslations("Common");
  const canManage = data.access === "manage";
  const [members, setMembers] = useState(queue.members);
  const [rules, setRules] = useState(queue.rules);
  const [saving, setSaving] = useState(false);

  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const dirty = !same(members, queue.members) || !same(rules, queue.rules);
  const rows = memberRows(members, data.agents);
  // The numbers on top describe the queue as saved, not the draft.
  const savedRows = memberRows(queue.members, data.agents);
  const { live } = queue;

  const save = async () => {
    setSaving(true);
    try {
      await updateQueues([queue.id], { members, ...(canManage && { rules }) });
      toast.custom(() => <ActionToast title={t("detail.saved")} body={t("detail.savedBody")} />);
    } catch {
      toast.custom(() => <ActionToast title={common("failed")} />);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={queue.name}
        subtitle={t("detail.subtitle", {
          team: queue.team,
          count: savedRows.length,
          channels: queue.channels.map((c) => t(`channels.${c}`)).join(t("separator")),
          hours: `\u2066${queue.hours.open}–${queue.hours.close}\u2069`,
        })}
        actions={
          <>
            {queue.paused && <Badge variant="neutral">{t("statuses.paused")}</Badge>}
            {canManage && (
              <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
                {t("detail.test")}
              </SoonButton>
            )}
            {dirty && (
              <Button
                variant="outline"
                className={action}
                disabled={saving}
                onClick={() => {
                  setMembers(queue.members);
                  setRules(queue.rules);
                }}
              >
                {t("detail.discard")}
              </Button>
            )}
            <Button className={action} disabled={!dirty || saving} onClick={save}>
              {saving ? common("saving") : t("detail.save")}
            </Button>
          </>
        }
      />
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-5" aria-label={t("stats.label")}>
        <StatCard
          label={t("stats.waiting")}
          value={formatNumber(live.waiting)}
          note={
            live.longestWait
              ? t("stats.longestWait", { time: formatDuration(live.longestWait) })
              : t("stats.noWait")
          }
          tone="neutral"
          icon={Activity}
        />
        <StatCard
          label={t("stats.online")}
          value={formatNumber(savedRows.filter((m) => isOnline(m.agent)).length)}
          note={t("stats.onlineNote", { count: savedRows.length })}
          tone="neutral"
          icon={Profile2User}
        />
        <StatCard
          label={t("stats.serviceLevel")}
          value={live.serviceLevel === null ? "—" : formatPercent(live.serviceLevel)}
          note={t("stats.target", { value: formatPercent(live.serviceTarget) })}
          tone={
            live.serviceLevel === null
              ? "neutral"
              : live.serviceLevel >= live.serviceTarget
                ? "positive"
                : "warning"
          }
          icon={Chart2}
        />
        <StatCard
          label={t("stats.abandon")}
          value={live.abandonRate === null ? "—" : formatPercent(live.abandonRate)}
          note={t("stats.abandonNote")}
          tone="neutral"
          icon={Call}
        />
        <StatCard
          label={t("stats.avgWait")}
          value={live.avgWait === null ? "—" : formatDuration(live.avgWait)}
          note={t("stats.avgWaitNote")}
          tone="neutral"
          icon={Headphone}
        />
      </ul>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <MembersCard rows={rows} agents={data.agents} disabled={saving} onChange={setMembers} />
        <RulesCard
          rules={rules}
          audio={data.audio}
          queues={names}
          queueId={queue.id}
          readOnly={!canManage}
          disabled={saving}
          onChange={(patch) => setRules((r) => ({ ...r, ...patch }))}
        />
      </div>
    </div>
  );
}
