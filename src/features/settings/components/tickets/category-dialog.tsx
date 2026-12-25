"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { sameName } from "../../lib/settings";
import { slaRules, type CategorySetting } from "../../lib/types";
import { ItemDialog } from "../item-dialog";

export function CategoryDialog({
  category,
  categories,
  teams,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  category: CategorySetting | null;
  categories: CategorySetting[];
  teams: string[];
  onDone: (category: CategorySetting) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.tickets");
  const s = useTranslations("Settings");
  const [draft, setDraft] = useState<CategorySetting>(
    category ?? { id: "", name: "", team: "", sla: "default", tickets: 0 },
  );
  const [checked, setChecked] = useState(false);
  const name = draft.name.trim();
  const taken = categories.some((c) => c.id !== draft.id && sameName(c.name, name));
  const errors = {
    name: !name ? s("required") : taken ? s("taken") : undefined,
    team: draft.team ? undefined : s("required"),
  };
  return (
    <ItemDialog
      title={category ? t("editOf", { name: category.name }) : t("add")}
      body={t("dialogBody")}
      onClose={onClose}
      // Tickets always need at least one category to pick.
      onDelete={category && categories.length > 1 ? () => onDelete(category.id) : undefined}
      onSubmit={() => {
        if (errors.name || errors.team) return setChecked(true);
        onDone({ ...draft, name, id: draft.id || crypto.randomUUID() });
      }}
    >
      <FormField
        label={t("category")}
        value={draft.name}
        maxLength={40}
        error={checked ? errors.name : undefined}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
      />
      <SelectField
        label={t("routesTo")}
        value={draft.team}
        placeholder={t("pickTeam")}
        options={teams.map((team) => ({ value: team, label: team }))}
        error={checked ? errors.team : undefined}
        onChange={(team) => setDraft({ ...draft, team })}
      />
      <SelectField
        label={t("slaRule")}
        value={draft.sla}
        options={slaRules.map((r) => ({ value: r, label: t(`rules.${r}`) }))}
        onChange={(sla) => setDraft({ ...draft, sla })}
      />
    </ItemDialog>
  );
}
