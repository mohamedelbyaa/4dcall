"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { ToggleRow } from "@/components/shared/toggle-row";
import { sameName } from "../../lib/settings";
import { fieldTargets, fieldTypes, type CustomField } from "../../lib/types";
import { ItemDialog } from "../item-dialog";

export function FieldDialog({
  field,
  fields,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  field: CustomField | null;
  fields: CustomField[];
  onDone: (field: CustomField) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.fields");
  const s = useTranslations("Settings");
  const [draft, setDraft] = useState<CustomField>(
    field ?? {
      id: "",
      name: "",
      on: "contact",
      type: "text",
      options: [],
      hint: "",
      required: false,
      inPanel: true,
    },
  );
  // One option per line, as typed.
  const [lines, setLines] = useState(draft.options.join("\n"));
  const [checked, setChecked] = useState(false);
  const set = (patch: Partial<CustomField>) => setDraft((d) => ({ ...d, ...patch }));
  const name = draft.name.trim();
  const options = [
    ...new Set(
      lines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    ),
  ];
  const taken = fields.some(
    (f) => f.id !== draft.id && f.on === draft.on && sameName(f.name, name),
  );
  const errors = {
    name: !name ? s("required") : taken ? s("taken") : undefined,
    options: draft.type === "select" && options.length < 2 ? t("twoOptions") : undefined,
  };
  return (
    <ItemDialog
      title={field ? t("editOf", { name: field.name }) : t("add")}
      body={t(field ? "editBody" : "addBody")}
      onClose={onClose}
      onDelete={field ? () => onDelete(field.id) : undefined}
      onSubmit={() => {
        if (errors.name || errors.options) return setChecked(true);
        onDone({
          ...draft,
          id: draft.id || crypto.randomUUID(),
          name,
          hint: draft.type === "select" ? "" : draft.hint.trim(),
          options: draft.type === "select" ? options : [],
        });
      }}
    >
      <FormField
        label={t("field")}
        value={draft.name}
        maxLength={40}
        error={checked ? errors.name : undefined}
        onChange={(e) => set({ name: e.target.value })}
      />
      {/* What is already stored would not fit another record or type. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={t("on")}
          value={draft.on}
          disabled={field !== null}
          options={fieldTargets.map((v) => ({ value: v, label: t(`targets.${v}`) }))}
          onChange={(on) => set({ on })}
        />
        <SelectField
          label={t("type")}
          value={draft.type}
          disabled={field !== null}
          options={fieldTypes.map((v) => ({ value: v, label: t(`types.${v}`) }))}
          onChange={(type) => set({ type })}
        />
      </div>
      {draft.type === "select" ? (
        <TextareaField
          label={t("options")}
          hint={t("optionsHint")}
          value={lines}
          error={checked ? errors.options : undefined}
          onChange={(e) => setLines(e.target.value)}
        />
      ) : (
        <FormField
          label={t("hint")}
          hint={t("hintHint")}
          value={draft.hint}
          maxLength={40}
          onChange={(e) => set({ hint: e.target.value })}
        />
      )}
      <div className="flex flex-col">
        <ToggleRow
          label={t("required")}
          hint={t("requiredHint")}
          checked={draft.required}
          onChange={(required) => set({ required })}
        />
        <ToggleRow
          label={t("inPanel")}
          hint={t("inPanelHint")}
          checked={draft.inPanel}
          onChange={(inPanel) => set({ inPanel })}
        />
      </div>
    </ItemDialog>
  );
}
