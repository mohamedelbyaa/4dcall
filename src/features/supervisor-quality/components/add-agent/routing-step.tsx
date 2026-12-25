"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Add, CloseCircle } from "@/components/icons";
import { ChipsField } from "@/components/shared/chips-field";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Queue } from "@/features/voice-telephony";
import { Link } from "@/i18n/navigation";
import {
  agentChannels,
  chatLimits,
  skillLevels,
  skillNames,
  type AgentDraft,
  type Routing,
  type SkillLevel,
} from "../../lib/types";
import { ChannelName } from "../agent-status";

/** Step 3 (Figma 628:63005): channels, queues, skills. */
export function RoutingStep({
  draft,
  problems,
  queues,
  extension,
  viewerName,
  now,
  onChange,
}: {
  draft: AgentDraft;
  problems: readonly string[];
  queues: Queue[];
  extension: string;
  viewerName: string;
  now: number;
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  const t = useTranslations("Agents.add.routing");
  const all = useTranslations("Agents");
  const { routing } = draft;
  const set = (patch: Partial<Routing>) => onChange({ routing: { ...routing, ...patch } });
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState<SkillLevel>("good");

  return (
    <>
      <p className="rounded-2xl bg-surface px-4 py-3 text-mini text-text-default">
        {t("intro", { name: draft.name.trim() })}{" "}
        <Link
          href="/automation/call-flows"
          className="font-medium text-accent-text hover:underline"
        >
          {t("seeHow")}
        </Link>
      </p>
      <SectionCard title={t("channels.title")} subtitle={t("channels.subtitle")}>
        <ul>
          {agentChannels.map((channel) => {
            const { on, limit } = routing.channels[channel];
            const change = (patch: { on?: boolean; limit?: number }) =>
              set({
                channels: { ...routing.channels, [channel]: { on, limit, ...patch } },
              });
            const name = all(`channels.${channel}`);
            return (
              <li
                key={channel}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0"
              >
                <span className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5 text-body-xxs font-medium text-text-strong">
                  <ChannelName channel={channel} />
                  <span className="ps-6 text-micro font-normal text-text-muted">
                    {!on
                      ? t("channels.off", { channel: name })
                      : channel === "voice"
                        ? t("channels.voice", { ext: extension })
                        : t("channels.on")}
                  </span>
                </span>
                {on && channel !== "voice" && (
                  <span className="flex items-center gap-2 text-mini text-text-muted">
                    <SelectField
                      label={
                        <span className="sr-only">{t("channels.limitOf", { channel: name })}</span>
                      }
                      value={String(limit)}
                      options={chatLimits.map((n) => ({
                        value: String(n),
                        label: t("channels.atOnce", { count: n }),
                      }))}
                      onChange={(v) => change({ limit: Number(v) })}
                    />
                  </span>
                )}
                <Switch
                  checked={on}
                  aria-label={all("routing.turn", { channel: name })}
                  onCheckedChange={(value) => change({ on: value })}
                />
              </li>
            );
          })}
        </ul>
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_180px]">
          <p className="text-mini text-text-muted">{t("channels.together")}</p>
          <SelectField
            label={t("channels.max")}
            value={String(routing.maxChats)}
            options={chatLimits.map((n) => ({
              value: String(n),
              label: t("channels.atOnce", { count: n }),
            }))}
            onChange={(v) => set({ maxChats: Number(v) })}
          />
        </div>
      </SectionCard>
      <SectionCard title={t("queues.title")} subtitle={t("queues.subtitle")}>
        <ChipsField
          label={t("queues.label")}
          value={draft.queueIds}
          options={queues.map((q) => ({ value: q.id, label: q.name }))}
          addLabel={all("routing.addQueue")}
          removeLabel={(name) => all("routing.removeQueue", { name })}
          error={problems.includes("queue") ? t("queues.required") : undefined}
          onChange={(queueIds) => onChange({ queueIds })}
        />
      </SectionCard>
      <SectionCard title={t("skills.title")} subtitle={t("skills.subtitle")}>
        {routing.skills.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {routing.skills.map((s) => {
              const name = all(`skillNames.${s.name}`);
              return (
                <li
                  key={s.name}
                  className="flex h-8 items-center gap-1.5 rounded-full border border-line bg-page ps-3 pe-1.5 text-mini text-text-strong"
                >
                  {name}
                  <span className="text-text-muted">{all(`levels.${s.level}`)}</span>
                  <button
                    type="button"
                    aria-label={t("skills.remove", { name })}
                    className="rounded-full text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
                    onClick={() => set({ skills: routing.skills.filter((x) => x !== s) })}
                  >
                    <CloseCircle className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <SelectField
            label={all("list.columns.skill")}
            value={skill}
            placeholder={all("bulk.pick")}
            options={skillNames
              .filter((name) => !routing.skills.some((s) => s.name === name))
              .map((name) => ({ value: name, label: all(`skillNames.${name}`) }))}
            onChange={setSkill}
          />
          <SelectField
            label={all("bulk.level")}
            value={level}
            options={skillLevels.map((v) => ({ value: v, label: all(`levels.${v}`) }))}
            onChange={setLevel}
          />
          <Button
            variant="outline"
            className="rounded-lg"
            disabled={!skill}
            onClick={() => {
              set({
                skills: [
                  ...routing.skills,
                  { name: skill, level, setBy: viewerName, since: new Date(now).toISOString() },
                ],
              });
              setSkill("");
            }}
          >
            <Add />
            {t("skills.add")}
          </Button>
        </div>
      </SectionCard>
      <SectionCard title={t("more.title")} subtitle={t("more.subtitle")}>
        <div>
          <ToggleRow
            label={all("routing.overflow.label")}
            hint={all("routing.overflow.hint")}
            checked={routing.overflow}
            onChange={(overflow) => set({ overflow })}
          />
          <ToggleRow
            label={all("routing.campaigns.label")}
            hint={all("routing.campaigns.hint")}
            checked={routing.campaigns}
            onChange={(campaigns) => set({ campaigns })}
          />
        </div>
      </SectionCard>
    </>
  );
}
