"use client";

import { useTranslations } from "next-intl";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { Badge } from "@/components/ui/badge";
import {
  maxWaits,
  ringTimes,
  strategies,
  wrapUpTimes,
  type AudioFile,
  type QueueName,
  type QueueRules,
} from "../../lib/queues";
import { useDestinationOptions } from "./use-destination-name";

/** How the queue offers calls and chats. A Supervisor reads it; an admin changes it. */
export function RulesCard({
  rules,
  audio,
  queues,
  queueId,
  readOnly,
  disabled,
  onChange,
}: {
  rules: QueueRules;
  audio: AudioFile[];
  queues: QueueName[];
  queueId: string;
  readOnly: boolean;
  disabled: boolean;
  onChange: (patch: Partial<QueueRules>) => void;
}) {
  const t = useTranslations("Queues");
  const destinations = useDestinationOptions(queues, [queueId]);
  const seconds = (key: "ringTime" | "wrapUpTime" | "maxWait", values: readonly number[]) => (
    <SelectField
      label={t(`rules.${key}`)}
      disabled={readOnly || disabled}
      value={String(rules[key])}
      options={values.map((v) => ({ value: String(v), label: t("seconds", { count: v }) }))}
      onChange={(v) => onChange({ [key]: Number(v) })}
    />
  );
  const destination = (key: "overflow" | "ifNobodyOnline") => (
    <SelectField
      label={t(`rules.${key}`)}
      disabled={readOnly || disabled}
      value={rules[key]}
      options={destinations}
      onChange={(v) => onChange({ [key]: v })}
    />
  );
  return (
    <SectionCard
      title={t("rules.title")}
      subtitle={t("rules.subtitle")}
      action={readOnly && <Badge variant="neutral">{t("rules.adminOnly")}</Badge>}
    >
      <SelectField
        label={t("rules.strategy")}
        disabled={readOnly || disabled}
        value={rules.strategy}
        options={strategies.map((s) => ({ value: s, label: t(`strategies.${s}`) }))}
        onChange={(strategy) => onChange({ strategy })}
      />
      {seconds("ringTime", ringTimes)}
      {seconds("wrapUpTime", wrapUpTimes)}
      <SelectField
        label={t("rules.holdAudio")}
        disabled={readOnly || disabled}
        value={rules.holdAudio}
        options={audio.map((a) => ({ value: a.id, label: a.name }))}
        onChange={(holdAudio) => onChange({ holdAudio })}
      />
      {seconds("maxWait", maxWaits)}
      {destination("overflow")}
      {destination("ifNobodyOnline")}
    </SectionCard>
  );
}
