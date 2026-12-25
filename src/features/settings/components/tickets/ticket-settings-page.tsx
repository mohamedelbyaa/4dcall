"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import type { Priority, TicketStatus } from "@/features/tickets";
import { priorities, ticketStatuses } from "@/features/tickets";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSection } from "../../hooks/use-section";
import type { CategorySetting, LoadedSettings, TicketSettings } from "../../lib/types";
import { AddButton, RowButton, SettingRow } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { CategoryDialog } from "./category-dialog";

const clock = {
  new: "neutral",
  open: "neutral",
  inProgress: "neutral",
  waiting: "warning",
  resolved: "positive",
  closed: "neutral",
} as const satisfies Record<TicketStatus, string>;
const dot = {
  urgent: "bg-negative",
  high: "bg-warning",
  normal: "bg-positive",
  low: "bg-text-muted",
} as const satisfies Record<Priority, string>;

const strong = "text-mini font-medium text-text-strong";
const text = "text-mini text-text-default";

/** 14.5 Ticket settings (Figma 628:65263). Statuses and priorities are a fixed set. */
export function TicketSettingsPage({
  data,
  saved,
}: {
  data: LoadedSettings;
  saved: TicketSettings;
}) {
  const t = useTranslations("Settings.tickets");
  const tickets = useTranslations("Tickets");
  const page = useSection("tickets", saved, data.viewer.name);
  const { categories } = page.value;
  const [editing, setEditing] = useState<CategorySetting | "new" | null>(null);
  const close = () => setEditing(null);

  const columns: Column<CategorySetting>[] = [
    { key: "name", header: t("category"), className: strong, cell: (c) => <bdi>{c.name}</bdi> },
    { key: "team", header: t("routesTo"), className: text, cell: (c) => <bdi>{c.team}</bdi> },
    { key: "sla", header: t("slaRule"), className: text, cell: (c) => t(`rules.${c.sla}`) },
    {
      key: "count",
      header: t("count"),
      className: `${text} text-end`,
      cell: (c) => formatNumber(c.tickets),
    },
    {
      key: "edit",
      header: <span className="sr-only">{t("edit")}</span>,
      className: "text-end",
      cell: (c) => (
        <RowButton label={t("editOf", { name: c.name })} onClick={() => setEditing(c)}>
          {t("edit")}
        </RowButton>
      ),
    },
  ];

  return (
    <SettingsFrame data={data} section="tickets" saving={page}>
      <div className="grid items-start gap-3 xl:grid-cols-2">
        <SectionCard title={t("statuses")} subtitle={t("statusesNote")}>
          <DataTable
            label={t("statuses")}
            rows={[...ticketStatuses]}
            rowKey={(s) => s}
            columns={[
              {
                key: "status",
                header: t("status"),
                className: strong,
                cell: (s) => tickets(`status.${s}`),
              },
              {
                key: "clock",
                header: t("clock"),
                cell: (s) => <Badge variant={clock[s]}>{t(`clocks.${s}`)}</Badge>,
              },
            ]}
          />
        </SectionCard>
        <SectionCard title={t("priorities")} subtitle={t("prioritiesNote")}>
          <DataTable
            label={t("priorities")}
            rows={[...priorities]}
            rowKey={(p) => p}
            columns={[
              {
                key: "priority",
                header: t("priority"),
                className: strong,
                cell: (p) => (
                  <span className="flex items-center gap-2">
                    <span className={cn("size-2 rounded-full", dot[p])} aria-hidden="true" />
                    {tickets(`priority.${p}`)}
                  </span>
                ),
              },
              {
                key: "sla",
                header: t("target"),
                className: text,
                cell: (p) => t(`targets.${p}`),
              },
            ]}
          />
        </SectionCard>
      </div>
      <SectionCard
        title={t("categories")}
        subtitle={t("categoriesNote")}
        action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
      >
        <DataTable
          label={t("categories")}
          columns={columns}
          rows={categories}
          rowKey={(c) => c.id}
        />
      </SectionCard>
      <SectionCard title={t("assignment")}>
        <div className="flex flex-col">
          <SettingRow label={t("newTickets")} hint={t("newTicketsHint")}>
            <Badge variant="neutral">{t("roundRobin")}</Badge>
          </SettingRow>
          {(["escalate", "reopen", "autoClose"] as const).map((key) => (
            <ToggleRow
              key={key}
              label={t(key)}
              hint={t(`${key}Hint`)}
              checked={page.value[key]}
              onChange={(on) => page.set({ [key]: on })}
            />
          ))}
        </div>
      </SectionCard>
      {editing && (
        <CategoryDialog
          category={editing === "new" ? null : editing}
          categories={categories}
          teams={data.teams}
          onClose={close}
          onDone={(next) => {
            page.set({
              categories:
                editing === "new"
                  ? [...categories, next]
                  : categories.map((c) => (c.id === next.id ? next : c)),
            });
            close();
          }}
          onDelete={(id) => {
            page.set({ categories: categories.filter((c) => c.id !== id) });
            close();
          }}
        />
      )}
    </SettingsFrame>
  );
}
