"use client";

import { useTranslations } from "next-intl";
import { Sms } from "@/components/icons";
import { FactRow } from "@/components/shared/fact-row";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import { workplaces, type AgentDraft } from "../../lib/types";

const areas = ["conversations", "tickets", "contacts", "reports", "live", "settings"] as const;

/** Step 2 (Figma 628:62827): what the role may do, and how they get in. */
export function AccessStep({
  draft,
  onChange,
}: {
  draft: AgentDraft;
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  const t = useTranslations("Agents.add.access");
  const role = useTranslations("Organization.roles.names");
  return (
    <>
      <SectionCard
        title={t("can.title", { name: draft.name.trim() })}
        subtitle={t("can.subtitle", { role: role(draft.role) })}
      >
        <dl>
          {areas.map((area) => {
            const value = t(`can.${draft.role}.${area}`);
            return (
              <FactRow key={area} label={t(`can.areas.${area}`)}>
                <Badge variant={value === t("can.no") ? "neutral" : "positive"}>{value}</Badge>
              </FactRow>
            );
          })}
        </dl>
      </SectionCard>
      <SectionCard title={t("signIn.title")} subtitle={t("signIn.subtitle")}>
        <p className="flex items-start gap-3 text-mini text-text-default">
          <Sms className="size-5 shrink-0 text-text-muted" />
          <span>
            {t.rich("signIn.email", {
              email: draft.email.trim(),
              b: (chunks) => <bdi className="font-medium text-text-strong">{chunks}</bdi>,
            })}
          </span>
        </p>
      </SectionCard>
      <SectionCard title={t("where.title")} subtitle={t("where.subtitle")}>
        <div>
          {workplaces.map((place) => (
            <ToggleRow
              key={place}
              label={t(`where.${place}.label`)}
              hint={t(`where.${place}.hint`)}
              checked={draft.workplaces.includes(place)}
              onChange={(on) =>
                onChange({
                  workplaces: on
                    ? [...draft.workplaces, place]
                    : draft.workplaces.filter((w) => w !== place),
                })
              }
            />
          ))}
        </div>
      </SectionCard>
    </>
  );
}
