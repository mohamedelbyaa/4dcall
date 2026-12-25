"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SectionCard } from "@/components/shared/section-card";
import { ToggleRow } from "@/components/shared/toggle-row";
import { Badge } from "@/components/ui/badge";
import { useSection } from "../../hooks/use-section";
import { shortened } from "../../lib/settings";
import {
  retained,
  retentionMonths,
  transcriptLanguages,
  transcriptReaders,
  type LoadedSettings,
  type RecordingSettings,
} from "../../lib/types";
import { SettingRow } from "../item-dialog";
import { Pick } from "../pick";
import { SettingsFrame } from "../settings-frame";

const rows = [...retained, "audit"] as const;
type Row = (typeof rows)[number];

/** 14.6 Recording and transcription, with retention (Figma 628:65570). */
export function RecordingPage({ data, saved }: { data: LoadedSettings; saved: RecordingSettings }) {
  const t = useTranslations("Settings.recording");
  const s = useTranslations("Settings");
  const common = useTranslations("Common");
  const page = useSection("recording", saved, data.viewer.name);
  const { value } = page;
  const [confirming, setConfirming] = useState(false);
  const cut = shortened(page.saved, value);
  const months = (n: string) => t("months", { count: Number(n) });
  const text = "text-mini text-text-default";

  const columns: Column<Row>[] = [
    {
      key: "data",
      header: t("data"),
      className: "text-mini font-medium text-text-strong",
      cell: (row) => t(`kinds.${row}`),
    },
    {
      key: "keep",
      header: t("keptFor"),
      className: text,
      cell: (row) =>
        row === "audit" ? (
          // Nobody shortens the record of what they did.
          months("24")
        ) : (
          <Pick
            label={t("keptForOf", { data: t(`kinds.${row}`) })}
            value={value.keep[row]}
            options={retentionMonths.map((m) => ({ value: m, label: months(m) }))}
            onChange={(m) => page.set({ keep: { ...value.keep, [row]: m } })}
          />
        ),
    },
    {
      key: "legal",
      header: t("legal"),
      cell: () => <Badge variant="warning">{t("legalOpen")}</Badge>,
    },
    { key: "then", header: t("then"), className: text, cell: (row) => t(`after.${row}`) },
  ];

  return (
    <SettingsFrame
      data={data}
      section="recording"
      saving={page}
      onSave={cut.length ? () => setConfirming(true) : undefined}
    >
      <SectionCard title={t("title")}>
        <ToggleRow
          label={t("record")}
          hint={t("recordHint")}
          checked={value.record}
          onChange={(record) => page.set({ record })}
        />
      </SectionCard>
      <SectionCard title={t("text")} subtitle={t(value.record ? "textNote" : "textOff")}>
        <div className="flex flex-col">
          <SettingRow label={t("languages")} hint={t("languagesHint")}>
            <Pick
              label={t("languages")}
              value={value.languages}
              options={transcriptLanguages.map((v) => ({
                value: v,
                label: t(`languageOptions.${v}`),
              }))}
              onChange={(languages) => page.set({ languages })}
            />
          </SettingRow>
          {(["summary", "voicemail"] as const).map((key) => (
            <ToggleRow
              key={key}
              label={t(key)}
              hint={t(`${key}Hint`)}
              checked={value[key]}
              onChange={(on) => page.set({ [key]: on })}
            />
          ))}
          <SettingRow label={t("readers")} hint={t(`readersHint.${value.readers}`)}>
            <Pick
              label={t("readers")}
              value={value.readers}
              options={transcriptReaders.map((v) => ({
                value: v,
                label: t(`readerOptions.${v}`),
              }))}
              onChange={(readers) => page.set({ readers })}
            />
          </SettingRow>
        </div>
      </SectionCard>
      <div id="retention" className="scroll-mt-5">
        <SectionCard title={t("retention")} subtitle={t("retentionNote")}>
          <DataTable
            label={t("retention")}
            columns={columns}
            rows={[...rows]}
            rowKey={(row) => row}
          />
        </SectionCard>
      </div>
      {confirming && (
        <ConfirmDialog
          destructive
          title={t("cutTitle")}
          body={t("cutBody", {
            data: cut.map((key) => t(`kinds.${key}`)).join(s("separator")),
          })}
          cancelLabel={common("cancel")}
          submitLabel={s("save")}
          busyLabel={common("saving")}
          failedLabel={common("failed")}
          onClose={() => setConfirming(false)}
          onConfirm={async () => {
            if (!(await page.save())) throw new Error("Not saved");
            setConfirming(false);
            toast.custom(() => <ActionToast title={s("saved")} />);
          }}
        />
      )}
    </SettingsFrame>
  );
}
