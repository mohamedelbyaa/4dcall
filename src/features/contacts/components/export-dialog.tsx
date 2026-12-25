"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";
import {
  allFields,
  contactsCsv,
  tableFields,
  type ExportField,
  type ExportLabels,
} from "../lib/export";
import { channels } from "../lib/contact";
import { stages, type ContactRecord } from "../lib/types";
import { DialogActions, DialogButton } from "@/components/shared/dialog-parts";
import { RadioField } from "@/components/shared/radio-field";

type Scope = "all" | "filtered" | "selected";

/** Export as CSV (Figma 720:4306), then a toast with the file (C7). */
export function ExportDialog({
  contacts,
  filtered,
  selected,
  onClose,
}: {
  contacts: ContactRecord[];
  /** null = no filter is on. */
  filtered: ContactRecord[] | null;
  selected: ContactRecord[];
  onClose: () => void;
}) {
  const t = useTranslations("Contacts");
  const [scope, setScope] = useState<Scope>(
    selected.length ? "selected" : filtered ? "filtered" : "all",
  );
  const [columns, setColumns] = useState<"all" | "table">("all");
  const lists: Record<Scope, ContactRecord[]> = {
    all: contacts,
    filtered: filtered ?? [],
    selected,
  };
  const chosen = lists[scope];

  const submit = () => {
    const names = <K extends string>(keys: readonly K[], name: (key: K) => string) =>
      Object.fromEntries(keys.map((k) => [k, name(k)])) as Record<K, string>;
    const labels: ExportLabels = {
      fields: names<ExportField>(allFields, (f) => t(`fields.${f}`)),
      stages: names(stages, (s) => t(`stages.${s}`)),
      channels: names(channels, (c) => t(`channels.${c}`)),
    };
    const csv = contactsCsv(chosen, columns === "all" ? allFields : tableFields, labels);
    onClose();
    toast.custom((id) => <ExportToast id={id} csv={csv} count={chosen.length} />, {
      duration: Infinity,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[560px]" closeLabel={t("actions.close")}>
        <div className="flex flex-col gap-1">
          <DialogTitle>{t("export.title")}</DialogTitle>
          <DialogDescription>{t("export.body")}</DialogDescription>
        </div>
        <RadioField
          label={t("export.which")}
          value={scope}
          options={(["all", "filtered", "selected"] as const)
            .filter((s) => s === "all" || lists[s].length > 0)
            .map((s) => ({
              value: s,
              label: t(`export.${s}`, { count: formatNumber(lists[s].length) }),
            }))}
          onChange={setScope}
        />
        <RadioField
          label={t("export.columns")}
          value={columns}
          options={[
            { value: "all", label: t("export.allFields") },
            { value: "table", label: t("export.tableFields") },
          ]}
          onChange={setColumns}
        />
        <p className="rounded-lg border border-line bg-surface-muted px-3 py-2 text-body-xs text-text-strong">
          {t("export.note")}
        </p>
        <DialogActions>
          <DialogButton variant="outline" onClick={onClose}>
            {t("actions.cancel")}
          </DialogButton>
          <DialogButton disabled={chosen.length === 0} onClick={submit}>
            {t("export.submit")}
          </DialogButton>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}

/** Mock: the file is made at once; the bar stands for the server's job on a big list. */
function ExportToast({ id, csv, count }: { id: string | number; csv: string; count: number }) {
  const t = useTranslations("Contacts.export");
  const [progress, setProgress] = useState(10);
  const ready = progress >= 100;
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setProgress((p) => p + 30), 350);
    return () => clearTimeout(timer);
  }, [progress, ready]);

  const amount = t("count", { count });
  if (!ready) {
    return (
      <ActionToast stacked title={t("preparing")} body={amount}>
        <Progress value={progress} aria-label={t("preparing")} className="h-1.5 bg-white/20" />
      </ActionToast>
    );
  }
  const fileName = `contacts_${new Date().toISOString().slice(0, 10)}.csv`;
  return (
    <ActionToast
      stacked
      title={t("ready")}
      body={
        <>
          <bdi>{fileName}</bdi> · {amount}
        </>
      }
    >
      <div className="flex gap-2">
        <ToastButton
          className="bg-white text-slate-950 hover:bg-white/90"
          onClick={() => {
            downloadCsv(fileName, csv);
            toast.dismiss(id);
          }}
        >
          {t("download")}
        </ToastButton>
        <ToastButton onClick={() => toast.dismiss(id)}>{t("dismiss")}</ToastButton>
      </div>
    </ActionToast>
  );
}
