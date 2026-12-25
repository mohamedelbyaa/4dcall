"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SelectField } from "@/components/shared/select-field";
import { deactivatePerson, updatePerson, type Role } from "@/features/organization";
import { addAgents } from "@/features/voice-telephony";
import { skillLevels, skillNames, type Agent, type SkillLevel } from "../../lib/types";
import { setSkill } from "../../services/agents";

export const bulkActions = ["queue", "skill", "team", "role", "suspend"] as const;
export type BulkAction = (typeof bulkActions)[number];

/** One change for all ticked agents. */
export function BulkDialog({
  action,
  agents,
  queues,
  teams,
  viewerName,
  onDone,
  onClose,
}: {
  action: BulkAction;
  agents: Agent[];
  queues: { id: string; name: string }[];
  teams: string[];
  viewerName: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("Agents.bulk");
  const list = useTranslations("Agents.list");
  const levels = useTranslations("Agents.levels");
  const skill = useTranslations("Agents.skillNames");
  const role = useTranslations("Organization.roles.names");
  const common = useTranslations("Common");
  const [value, setValue] = useState("");
  const [level, setLevel] = useState<SkillLevel>("good");
  const ids = agents.map((a) => a.id);

  const options = {
    queue: queues.map((q) => ({ value: q.id, label: q.name })),
    skill: skillNames.map((s) => ({ value: s, label: skill(s) })),
    team: teams.map((v) => ({ value: v, label: v })),
    role: (["agent", "supervisor", "admin"] as const).map((r) => ({ value: r, label: role(r) })),
    suspend: [],
  }[action];

  const run = async () => {
    // The API does this in one call; here every person is one write.
    if (action === "queue") await addAgents([value], ids);
    else if (action === "skill") await setSkill(ids, { name: value, level }, viewerName);
    else
      await Promise.all(
        agents.map(({ person }) =>
          action === "suspend"
            ? deactivatePerson(person.id)
            : action === "team"
              ? updatePerson(person.id, { role: person.role, team: value })
              : updatePerson(person.id, {
                  role: value as Role,
                  team: value === "admin" ? null : person.team,
                }),
        ),
      );
    onDone();
  };

  return (
    <ConfirmDialog
      destructive={action === "suspend"}
      title={t(`${action}.title`, { count: agents.length })}
      body={t(`${action}.body`)}
      cancelLabel={common("cancel")}
      submitLabel={t(`${action}.submit`)}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      submitDisabled={action !== "suspend" && !value}
      onClose={onClose}
      onConfirm={run}
    >
      {action !== "suspend" && (
        <SelectField
          label={list(`columns.${action}`)}
          value={value}
          placeholder={t("pick")}
          options={options}
          onChange={setValue}
        />
      )}
      {action === "skill" && (
        <SelectField
          label={t("level")}
          value={level}
          options={skillLevels.map((v) => ({ value: v, label: levels(v) }))}
          onChange={setLevel}
        />
      )}
    </ConfirmDialog>
  );
}
