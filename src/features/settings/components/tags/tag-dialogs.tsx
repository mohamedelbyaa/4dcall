"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Swatch } from "@/components/shared/charts";
import { ChipsField } from "@/components/shared/chips-field";
import { FormField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { sameName } from "../../lib/settings";
import { tagColors, tagTargets, type TagItem, type TagTarget } from "../../lib/types";
import { ItemDialog } from "../item-dialog";

export function TagDialog({
  tag,
  tags,
  by,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  tag: TagItem | null;
  tags: TagItem[];
  /** Who creates a new one. */
  by: string;
  onDone: (tag: TagItem) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.tags");
  const s = useTranslations("Settings");
  const [draft, setDraft] = useState<TagItem>(
    tag ?? { id: "", name: "", color: 1, on: ["conversations"], uses: 0, createdBy: by },
  );
  const [checked, setChecked] = useState(false);
  const name = draft.name.trim();
  const taken = tags.some((i) => i.id !== draft.id && sameName(i.name, name));
  const errors = {
    name: !name ? s("required") : taken ? s("taken") : undefined,
    on: draft.on.length ? undefined : s("required"),
  };
  return (
    <ItemDialog
      title={tag ? t("editOf", { name: tag.name }) : t("add")}
      body={t(tag ? "editBody" : "addBody")}
      onClose={onClose}
      onDelete={tag ? () => onDelete(tag.id) : undefined}
      onSubmit={() => {
        if (errors.name || errors.on) return setChecked(true);
        onDone({ ...draft, name, id: draft.id || crypto.randomUUID() });
      }}
    >
      <FormField
        label={t("tag")}
        value={draft.name}
        maxLength={30}
        error={checked ? errors.name : undefined}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
      />
      <SelectField
        label={t("color")}
        value={String(draft.color)}
        options={tagColors.map((c) => ({
          value: String(c),
          label: t(`colors.${c}`),
          icon: <Swatch color={c} />,
        }))}
        onChange={(v) =>
          setDraft({ ...draft, color: tagColors.find((c) => String(c) === v) ?? draft.color })
        }
      />
      <ChipsField
        label={t("usedOn")}
        value={draft.on}
        options={tagTargets.map((o) => ({ value: o, label: t(`targets.${o}`) }))}
        addLabel={s("addMore")}
        removeLabel={(what) => s("remove", { name: what })}
        error={checked ? errors.on : undefined}
        onChange={(on) => setDraft({ ...draft, on: on as TagTarget[] })}
      />
    </ItemDialog>
  );
}

export function MergeDialog({
  tag,
  tags,
  onDone,
  onClose,
}: {
  tag: TagItem;
  tags: TagItem[];
  onDone: (into: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.tags");
  const s = useTranslations("Settings");
  const [into, setInto] = useState("");
  const [checked, setChecked] = useState(false);
  return (
    <ItemDialog
      title={t("mergeOf", { name: tag.name })}
      body={t("mergeBody")}
      onClose={onClose}
      onSubmit={() => (into ? onDone(into) : setChecked(true))}
    >
      <SelectField
        label={t("mergeInto")}
        value={into}
        placeholder={t("pickTag")}
        options={tags
          .filter((i) => i.id !== tag.id)
          .map((i) => ({ value: i.id, label: i.name, icon: <Swatch color={i.color} /> }))}
        error={checked && !into ? s("required") : undefined}
        onChange={setInto}
      />
    </ItemDialog>
  );
}
