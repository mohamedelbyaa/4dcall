"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { useSection } from "../../hooks/use-section";
import type { CustomField, FieldSettings, LoadedSettings } from "../../lib/types";
import { AddButton, RowButton } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { FieldDialog } from "./field-dialog";

/** 14.10 Contact and data fields (Figma 628:66655). */
export function FieldsPage({ data, saved }: { data: LoadedSettings; saved: FieldSettings }) {
  const t = useTranslations("Settings.fields");
  const s = useTranslations("Settings");
  const page = useSection("fields", saved, data.viewer.name);
  const { items } = page.value;
  const [editing, setEditing] = useState<CustomField | "new" | null>(null);
  const text = "text-mini text-text-default";
  const yes = (on: boolean) =>
    on ? <Badge variant="positive">{t("yes")}</Badge> : <span aria-label={t("no")}>—</span>;

  const columns: Column<CustomField>[] = [
    {
      key: "name",
      header: t("field"),
      className: "text-mini font-medium text-text-strong",
      cell: (f) => <bdi>{f.name}</bdi>,
    },
    { key: "on", header: t("on"), className: text, cell: (f) => t(`targets.${f.on}`) },
    { key: "type", header: t("type"), className: text, cell: (f) => t(`types.${f.type}`) },
    {
      key: "options",
      header: t("options"),
      className: `${text} max-w-52`,
      cell: (f) => (
        <bdi className="block truncate" title={f.options.join(s("separator"))}>
          {(f.type === "select" ? f.options.join(s("separator")) : f.hint) || "—"}
        </bdi>
      ),
    },
    { key: "required", header: t("required"), className: text, cell: (f) => yes(f.required) },
    { key: "panel", header: t("inPanel"), className: text, cell: (f) => yes(f.inPanel) },
    {
      key: "edit",
      header: <span className="sr-only">{s("edit")}</span>,
      className: "text-end",
      cell: (f) => (
        <RowButton label={t("editOf", { name: f.name })} onClick={() => setEditing(f)}>
          {s("edit")}
        </RowButton>
      ),
    },
  ];

  return (
    <SettingsFrame data={data} section="fields" saving={page}>
      <SectionCard
        title={t("custom")}
        subtitle={t("count", { count: items.length })}
        action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
      >
        {items.length ? (
          <DataTable label={t("custom")} columns={columns} rows={items} rowKey={(f) => f.id} />
        ) : (
          <EmptyLine>{t("empty")}</EmptyLine>
        )}
      </SectionCard>
      <SectionCard title={t("builtIn")} subtitle={t("builtInNote")}>
        <p className="text-mini text-text-default">{t("builtInList")}</p>
      </SectionCard>
      {editing && (
        <FieldDialog
          field={editing === "new" ? null : editing}
          fields={items}
          onClose={() => setEditing(null)}
          onDone={(next) => {
            page.set({
              items:
                editing === "new"
                  ? [...items, next]
                  : items.map((f) => (f.id === next.id ? next : f)),
            });
            setEditing(null);
          }}
          onDelete={(id) => {
            page.set({ items: items.filter((f) => f.id !== id) });
            setEditing(null);
          }}
        />
      )}
    </SettingsFrame>
  );
}
