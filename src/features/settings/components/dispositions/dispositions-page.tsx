"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ArrowDown2, ArrowUp2 } from "@/components/icons";
import { DataTable, type Column } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { ToggleRow } from "@/components/shared/toggle-row";
import { useUnits } from "@/hooks/use-units";
import { formatNumber } from "@/lib/format";
import { useSection } from "../../hooks/use-section";
import { move, sameName } from "../../lib/settings";
import {
  afterCallSeconds,
  nextSteps,
  type Disposition,
  type DispositionSettings,
  type LoadedSettings,
} from "../../lib/types";
import { AddButton, ItemDialog, RowButton, SettingRow } from "../item-dialog";
import { Pick } from "../pick";
import { SettingsFrame } from "../settings-frame";

const arrow =
  "relative z-10 rounded-md p-0.5 text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-30";

/** 14.9 Call dispositions (Figma 628:66439). */
export function DispositionsPage({
  data,
  saved,
}: {
  data: LoadedSettings;
  saved: DispositionSettings;
}) {
  const t = useTranslations("Settings.dispositions");
  const s = useTranslations("Settings");
  const units = useUnits();
  const page = useSection("dispositions", saved, data.viewer.name);
  const { codes, maxSeconds } = page.value;
  const [editing, setEditing] = useState<Disposition | "new" | null>(null);
  const text = "text-mini text-text-default";

  const columns: Column<Disposition>[] = [
    {
      key: "order",
      header: <span className="sr-only">{t("order")}</span>,
      className: "w-16",
      cell: (c) => {
        const at = codes.indexOf(c);
        return (
          <span className="flex">
            <button
              type="button"
              className={arrow}
              disabled={at === 0}
              aria-label={t("moveUp", { name: c.name })}
              onClick={() => page.set({ codes: move(codes, at, -1) })}
            >
              <ArrowUp2 className="size-4" />
            </button>
            <button
              type="button"
              className={arrow}
              disabled={at === codes.length - 1}
              aria-label={t("moveDown", { name: c.name })}
              onClick={() => page.set({ codes: move(codes, at, 1) })}
            >
              <ArrowDown2 className="size-4" />
            </button>
          </span>
        );
      },
    },
    {
      key: "name",
      header: t("code"),
      className: "text-mini font-medium text-text-strong",
      cell: (c) => <bdi>{c.name}</bdi>,
    },
    { key: "means", header: t("means"), className: text, cell: (c) => <bdi>{c.means}</bdi> },
    { key: "next", header: t("next"), className: text, cell: (c) => t(`steps.${c.next}`) },
    {
      key: "calls",
      header: t("calls"),
      className: `${text} text-end`,
      cell: (c) => formatNumber(c.calls),
    },
    {
      key: "edit",
      header: <span className="sr-only">{s("edit")}</span>,
      className: "text-end",
      cell: (c) => (
        <RowButton label={t("editOf", { name: c.name })} onClick={() => setEditing(c)}>
          {s("edit")}
        </RowButton>
      ),
    },
  ];

  return (
    <SettingsFrame data={data} section="dispositions" saving={page}>
      <SectionCard
        title={t("codes")}
        subtitle={t("count", { count: codes.length })}
        action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
      >
        <DataTable label={t("codes")} columns={columns} rows={codes} rowKey={(c) => c.id} />
      </SectionCard>
      <SectionCard title={t("after")}>
        <div className="flex flex-col">
          {(["required", "suggest"] as const).map((key) => (
            <ToggleRow
              key={key}
              label={t(key)}
              hint={t(`${key}Hint`)}
              checked={page.value[key]}
              onChange={(on) => page.set({ [key]: on })}
            />
          ))}
          <SettingRow label={t("max")} hint={t("maxHint")}>
            <Pick
              label={t("max")}
              value={maxSeconds}
              options={afterCallSeconds.map((v) => ({ value: v, label: units.seconds(Number(v)) }))}
              onChange={(v) => page.set({ maxSeconds: v })}
            />
          </SettingRow>
        </div>
      </SectionCard>
      {editing && (
        <CodeDialog
          code={editing === "new" ? null : editing}
          codes={codes}
          onClose={() => setEditing(null)}
          onDone={(next) => {
            page.set({
              codes:
                editing === "new"
                  ? [...codes, next]
                  : codes.map((c) => (c.id === next.id ? next : c)),
            });
            setEditing(null);
          }}
          onDelete={(id) => {
            page.set({ codes: codes.filter((c) => c.id !== id) });
            setEditing(null);
          }}
        />
      )}
    </SettingsFrame>
  );
}

function CodeDialog({
  code,
  codes,
  onDone,
  onDelete,
  onClose,
}: {
  /** Null = a new one. */
  code: Disposition | null;
  codes: Disposition[];
  onDone: (code: Disposition) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings.dispositions");
  const s = useTranslations("Settings");
  const [draft, setDraft] = useState<Disposition>(
    code ?? { id: "", name: "", means: "", next: "none", calls: 0 },
  );
  const [checked, setChecked] = useState(false);
  const name = draft.name.trim();
  const taken = codes.some((c) => c.id !== draft.id && sameName(c.name, name));
  const error = !name ? s("required") : taken ? s("taken") : undefined;
  return (
    <ItemDialog
      title={code ? t("editOf", { name: code.name }) : t("add")}
      body={t("dialogBody")}
      onClose={onClose}
      // The agent always needs at least one code to pick.
      onDelete={code && codes.length > 1 ? () => onDelete(code.id) : undefined}
      onSubmit={() => {
        if (error) return setChecked(true);
        onDone({
          ...draft,
          name,
          means: draft.means.trim(),
          id: draft.id || crypto.randomUUID(),
        });
      }}
    >
      <FormField
        label={t("code")}
        value={draft.name}
        maxLength={40}
        error={checked ? error : undefined}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
      />
      <FormField
        label={t("means")}
        value={draft.means}
        maxLength={80}
        onChange={(e) => setDraft({ ...draft, means: e.target.value })}
      />
      <SelectField
        label={t("next")}
        value={draft.next}
        options={nextSteps.map((v) => ({ value: v, label: t(`steps.${v}`) }))}
        onChange={(next) => setDraft({ ...draft, next })}
      />
    </ItemDialog>
  );
}
