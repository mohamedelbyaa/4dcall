"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { formatNumber } from "@/lib/format";
import { useSection } from "../../hooks/use-section";
import { variablesOf } from "../../lib/settings";
import type { LoadedSettings, QuickReply, ReplySettings } from "../../lib/types";
import { AddButton, RowButton } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { ReplyDialog } from "./reply-dialog";

/** Filled in by 4DCall. Anything else is typed by the agent before sending. */
const known = ["first_name", "agent_name", "order_id"] as const;

/** 14.8 Quick replies (Figma 628:66228). */
export function RepliesPage({ data, saved }: { data: LoadedSettings; saved: ReplySettings }) {
  const t = useTranslations("Settings.replies");
  const s = useTranslations("Settings");
  const page = useSection("replies", saved, data.viewer.name);
  const { items } = page.value;
  const [picked, setPicked] = useState("track");
  const [editing, setEditing] = useState<QuickReply | "new" | null>(null);
  const open = items.find((r) => r.id === picked) ?? items[0];
  const text = "text-mini text-text-default";

  const channels = (r: QuickReply) =>
    r.channels.length
      ? r.channels.map((c) => t(`channels.${c}`)).join(s("separator"))
      : t("allChannels");
  const columns: Column<QuickReply>[] = [
    {
      key: "shortcut",
      header: t("shortcut"),
      cell: (r) => (
        <button
          type="button"
          aria-pressed={open?.id === r.id}
          className="text-mini text-accent-text outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
          onClick={() => setPicked(r.id)}
        >
          <bdi dir="ltr">/{r.shortcut}</bdi>
        </button>
      ),
    },
    {
      key: "title",
      header: t("title"),
      className: "text-mini font-medium text-text-strong",
      cell: (r) => <bdi>{r.title}</bdi>,
    },
    { key: "lang", header: t("lang"), className: text, cell: (r) => t(`langs.${r.lang}`) },
    { key: "channel", header: t("channel"), className: text, cell: channels },
    {
      key: "uses",
      header: t("uses"),
      className: `${text} text-end`,
      cell: (r) => formatNumber(r.uses),
    },
    {
      key: "edit",
      header: <span className="sr-only">{s("edit")}</span>,
      className: "text-end",
      cell: (r) => (
        <RowButton label={t("editOf", { name: `/${r.shortcut}` })} onClick={() => setEditing(r)}>
          {s("edit")}
        </RowButton>
      ),
    },
  ];

  return (
    <SettingsFrame data={data} section="replies" saving={page}>
      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
        <SectionCard
          title={t("list")}
          subtitle={t("count", { count: items.length })}
          action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
        >
          {items.length ? (
            <DataTable label={t("list")} columns={columns} rows={items} rowKey={(r) => r.id} />
          ) : (
            <EmptyLine>{t("empty")}</EmptyLine>
          )}
        </SectionCard>
        {open && (
          <SectionCard title={t("preview", { shortcut: `/${open.shortcut}` })}>
            <p
              dir={open.lang === "ar" ? "rtl" : "ltr"}
              className="rounded-2xl bg-positive-bg p-3 text-mini leading-relaxed whitespace-pre-line text-text-strong"
            >
              {open.text.split(/(\{[a-z_]+\})/).map((part, i) =>
                i % 2 ? (
                  <bdi key={i} dir="ltr" className="text-accent-text">
                    {part}
                  </bdi>
                ) : (
                  part
                ),
              )}
            </p>
            {variablesOf(open.text).length > 0 && (
              <dl className="flex flex-col gap-2 text-micro">
                {variablesOf(open.text).map((name) => (
                  <div key={name} className="flex flex-wrap gap-x-2">
                    <dt>
                      <bdi dir="ltr" className="text-accent-text">{`{${name}}`}</bdi>
                    </dt>
                    <dd className="text-text-muted">
                      {t(`variables.${known.find((k) => k === name) ?? "other"}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {(open.channels.length === 0 || open.channels.includes("whatsapp")) && (
              <p className="text-micro text-warning">{t("whatsapp")}</p>
            )}
          </SectionCard>
        )}
      </div>
      {editing && (
        <ReplyDialog
          reply={editing === "new" ? null : editing}
          replies={items}
          onClose={() => setEditing(null)}
          onDone={(next) => {
            page.set({
              items:
                editing === "new"
                  ? [next, ...items]
                  : items.map((r) => (r.id === next.id ? next : r)),
            });
            setPicked(next.id);
            setEditing(null);
          }}
          onDelete={(id) => {
            page.set({ items: items.filter((r) => r.id !== id) });
            setEditing(null);
          }}
        />
      )}
    </SettingsFrame>
  );
}
