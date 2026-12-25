"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SelectField } from "@/components/shared/select-field";
import { skillLevels, skillNames, type Agent, type SkillLevel } from "../../lib/types";
import { setSkill } from "../../services/agents";

export function SkillDialog({
  agent,
  viewerName,
  onClose,
}: {
  agent: Agent;
  viewerName: string;
  onClose: () => void;
}) {
  const t = useTranslations("Agents");
  const common = useTranslations("Common");
  const [name, setName] = useState("");
  const [level, setLevel] = useState<SkillLevel>("good");
  return (
    <ConfirmDialog
      title={t("routing.skills.add")}
      body={t("bulk.skill.body")}
      cancelLabel={common("cancel")}
      submitLabel={t("bulk.skill.submit")}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      submitDisabled={!name}
      onClose={onClose}
      onConfirm={async () => {
        await setSkill([agent.id], { name, level }, viewerName);
        onClose();
        toast.custom(() => <ActionToast title={t("routing.saved")} body={agent.person.name} />);
      }}
    >
      <SelectField
        label={t("list.columns.skill")}
        value={name}
        placeholder={t("bulk.pick")}
        options={skillNames.map((s) => ({ value: s, label: t(`skillNames.${s}`) }))}
        onChange={setName}
      />
      <SelectField
        label={t("bulk.level")}
        value={level}
        options={skillLevels.map((v) => ({ value: v, label: t(`levels.${v}`) }))}
        onChange={setLevel}
      />
    </ConfirmDialog>
  );
}
