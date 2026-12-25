"use client";

import { useTranslations } from "next-intl";
import { FactRow } from "@/components/shared/fact-row";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import type { Queue } from "@/features/voice-telephony";
import { agentChannels, workplaces, type AgentDraft } from "../../lib/types";
import type { Step } from "./add-agent-page";

const next = ["link", "seat", "queues", "profile"] as const;

/** Step 4 (Figma 628:63248): everything once more before the invite goes out. */
export function ReviewStep({
  draft,
  queues,
  extension,
  onEdit,
}: {
  draft: AgentDraft;
  queues: Queue[];
  extension: string;
  onEdit: (step: Step) => void;
}) {
  const t = useTranslations("Agents.add");
  const all = useTranslations("Agents");
  const role = useTranslations("Organization.roles.names");
  const { routing } = draft;
  const edit = (step: Step) => (
    <Button
      variant="quiet"
      size="sm"
      className="text-accent-text"
      aria-label={t("review.editOf", { step: t(`steps.${step}`) })}
      onClick={() => onEdit(step)}
    >
      {t("review.edit")}
    </Button>
  );
  const list = (items: string[]) => (items.length ? items.join(all("separator")) : "—");
  return (
    <>
      <SectionCard
        title={t("steps.details")}
        subtitle={t("review.subtitle")}
        action={edit("details")}
      >
        <dl>
          <FactRow label={t("details.name")}>
            <bdi>{draft.name}</bdi>
          </FactRow>
          <FactRow label={t("details.email")}>
            <bdi>{draft.email}</bdi>
          </FactRow>
          {draft.mobile && (
            <FactRow label={t("details.mobile")}>
              <bdi dir="ltr">{draft.mobile}</bdi>
            </FactRow>
          )}
          <FactRow label={all("list.columns.role")}>{role(draft.role)}</FactRow>
          {draft.role !== "admin" && (
            <FactRow label={t("details.team")}>
              <bdi>{draft.team}</bdi>
            </FactRow>
          )}
        </dl>
      </SectionCard>
      <SectionCard title={t("steps.access")} action={edit("access")}>
        <dl>
          <FactRow label={t("access.where.title")}>
            {list(
              workplaces
                .filter((w) => draft.workplaces.includes(w))
                .map((w) => t(`access.where.${w}.label`)),
            )}
          </FactRow>
        </dl>
      </SectionCard>
      {draft.role === "agent" && (
        <SectionCard title={t("steps.routing")} action={edit("routing")}>
          <dl>
            <FactRow label={t("rail.extension")}>{extension}</FactRow>
            <FactRow label={t("rail.channels")}>
              {list(
                agentChannels
                  .filter((c) => routing.channels[c].on)
                  .map((c) => all(`channels.${c}`)),
              )}
            </FactRow>
            <FactRow label={t("rail.queues")}>
              <bdi>
                {list(queues.filter((q) => draft.queueIds.includes(q.id)).map((q) => q.name))}
              </bdi>
            </FactRow>
            <FactRow label={t("rail.skills")}>
              {list(
                routing.skills.map(
                  (s) => `${all(`skillNames.${s.name}`)} (${all(`levels.${s.level}`)})`,
                ),
              )}
            </FactRow>
          </dl>
        </SectionCard>
      )}
      <SectionCard title={t("review.next.title")}>
        <ol className="flex flex-col gap-3">
          {next
            .filter((key) => draft.role === "agent" || key === "link")
            .map((key, i) => (
              <li key={key} className="flex items-start gap-3 text-mini text-text-default">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-micro font-medium text-text-strong">
                  {i + 1}
                </span>
                {t(`review.next.${key}`)}
              </li>
            ))}
        </ol>
      </SectionCard>
    </>
  );
}
