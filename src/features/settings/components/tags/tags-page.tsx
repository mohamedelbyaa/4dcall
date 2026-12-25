"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Swatch } from "@/components/shared/charts";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/format";
import { useSection } from "../../hooks/use-section";
import { mergeTag } from "../../lib/settings";
import type { LoadedSettings, TagItem, TagSettings } from "../../lib/types";
import { AddButton, RowButton } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { MergeDialog, TagDialog } from "./tag-dialogs";

/** 14.7 Tags (Figma 628:65754). */
export function TagsPage({ data, saved }: { data: LoadedSettings; saved: TagSettings }) {
  const t = useTranslations("Settings.tags");
  const s = useTranslations("Settings");
  const page = useSection("tags", saved, data.viewer.name);
  const { items } = page.value;
  const [editing, setEditing] = useState<TagItem | "new" | null>(null);
  const [merging, setMerging] = useState<TagItem | null>(null);
  const unused = items.filter((i) => i.uses === 0).length;
  const text = "text-mini text-text-default";

  const columns: Column<TagItem>[] = [
    {
      key: "tag",
      header: t("tag"),
      className: "text-mini font-medium text-text-strong",
      cell: (i) => (
        <span className="flex items-center gap-2">
          <Swatch color={i.color} />
          <bdi>{i.name}</bdi>
        </span>
      ),
    },
    {
      key: "on",
      header: t("usedOn"),
      className: text,
      cell: (i) => i.on.map((o) => t(`targets.${o}`)).join(s("separator")),
    },
    {
      key: "uses",
      header: t("uses"),
      className: text,
      cell: (i) => (i.uses ? formatNumber(i.uses) : <Badge variant="neutral">{t("unused")}</Badge>),
    },
    {
      key: "by",
      header: t("createdBy"),
      className: text,
      cell: (i) => <bdi>{i.createdBy}</bdi>,
    },
    {
      key: "edit",
      header: <span className="sr-only">{s("edit")}</span>,
      className: "text-end",
      cell: (i) => (
        <span className="flex justify-end gap-3">
          {i.uses === 0 && items.length > 1 && (
            <RowButton label={t("mergeOf", { name: i.name })} onClick={() => setMerging(i)}>
              {t("merge")}
            </RowButton>
          )}
          <RowButton label={t("editOf", { name: i.name })} onClick={() => setEditing(i)}>
            {s("edit")}
          </RowButton>
        </span>
      ),
    },
  ];

  return (
    <SettingsFrame data={data} section="tags" saving={page}>
      <SectionCard
        title={t("all")}
        subtitle={t("counts", { count: items.length, unused })}
        action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
      >
        {items.length ? (
          <DataTable label={t("all")} columns={columns} rows={items} rowKey={(i) => i.id} />
        ) : (
          <EmptyLine>{t("empty")}</EmptyLine>
        )}
      </SectionCard>
      {data.access === "manage" && (
        <SectionCard title={t("rules")} subtitle={t("rulesNote")}>
          <div className="flex flex-col">
            {(["supervisors", "agents"] as const).map((who) => (
              <ToggleRow
                key={who}
                label={t(who)}
                hint={t(`${who}Hint`)}
                checked={page.value[who]}
                onChange={(on) => page.set({ [who]: on })}
              />
            ))}
          </div>
        </SectionCard>
      )}
      {editing && (
        <TagDialog
          tag={editing === "new" ? null : editing}
          tags={items}
          by={data.viewer.name}
          onClose={() => setEditing(null)}
          onDone={(next) => {
            page.set({
              items:
                editing === "new"
                  ? [next, ...items]
                  : items.map((i) => (i.id === next.id ? next : i)),
            });
            setEditing(null);
          }}
          onDelete={(id) => {
            page.set({ items: items.filter((i) => i.id !== id) });
            setEditing(null);
          }}
        />
      )}
      {merging && (
        <MergeDialog
          tag={merging}
          tags={items}
          onClose={() => setMerging(null)}
          onDone={(into) => {
            page.set({ items: mergeTag(items, merging.id, into) });
            setMerging(null);
          }}
        />
      )}
    </SettingsFrame>
  );
}
