"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type DragEvent } from "react";
import { ArrowUp } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useImport } from "../hooks/use-import";
import { stageLookup, type ParsedFile } from "../lib/import";
import { stages, type ContactRecord, type Stage } from "../lib/types";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { ImportReview } from "./import-review";

/**
 * Import from CSV in one dialog (owner, Dec 2026): pick a file (Figma 717:2331), check the
 * columns and the problem rows, import, see the result.
 */
export function ImportDialog({
  contacts,
  timeZone,
  onView,
  onClose,
}: {
  contacts: ContactRecord[];
  timeZone: string;
  /** "View imported contacts": every imported contact has this tag. */
  onView: (tag: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Contacts.import");
  const actions = useTranslations("Contacts.actions");
  const stageName = useTranslations("Contacts.stages");
  const locale = useLocale();
  const [stageNames] = useState(() =>
    stageLookup(Object.fromEntries(stages.map((s) => [s, stageName(s)])) as Record<Stage, string>),
  );
  const [tag] = useState(() =>
    t("tag", { date: formatDate(new Date().toISOString(), locale, timeZone) }),
  );
  const flow = useImport(contacts, stageNames, tag);
  const { phase, file, review } = flow;
  const importing = phase.step === "importing";

  return (
    <Dialog open onOpenChange={(open) => !open && !importing && onClose()}>
      <DialogContent
        className="max-w-[720px]"
        closeLabel={importing ? undefined : actions("close")}
        aria-describedby={undefined}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogTitle>{t("title")}</DialogTitle>

        {phase.step === "pick" && (
          <>
            <DropZone reading={phase.reading} onPick={flow.pick} />
            {phase.problem && <DialogError>{t(`problems.${phase.problem}`)}</DialogError>}
          </>
        )}

        {phase.step === "review" && file && (
          <>
            <FileRow file={file} onRemove={flow.removeFile} />
            <ImportReview
              file={file}
              mapping={flow.mapping}
              onColumnChange={flow.setColumn}
              review={review}
              updateExisting={flow.updateExisting}
              onUpdateExistingChange={flow.setUpdateExisting}
            />
            {phase.failed && <DialogError>{t("failed")}</DialogError>}
          </>
        )}

        {importing && review && (
          <div role="status" className="flex flex-col gap-3 py-6">
            <div className="flex justify-between gap-3 text-sm">
              <p className="font-medium text-text-strong">{t("importing")}</p>
              <p className="text-text-muted">
                {t("progress", {
                  done: formatNumber(phase.done),
                  total: formatNumber(review.ready.length),
                })}
              </p>
            </div>
            <Progress
              aria-label={t("importing")}
              value={(phase.done / review.ready.length) * 100}
            />
            <p className="text-mini text-text-muted">{t("keepOpen")}</p>
          </div>
        )}

        {phase.step === "done" && (
          <div role="status" className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-h9 font-semibold text-text-strong">
                {t("doneTitle", { count: phase.result.created + phase.result.updated })}
              </p>
              <p className="text-mini text-text-muted">{t("doneTag", { tag })}</p>
            </div>
            <dl className="grid grid-cols-3 gap-2">
              {(["created", "updated", "skipped"] as const).map((key) => (
                <div key={key} className="flex flex-col gap-1 rounded-2xl bg-page p-4">
                  <dt className="text-mini text-text-muted">{t(key)}</dt>
                  <dd className="font-heading text-h6 text-text-strong">
                    {formatNumber(phase.result[key])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {phase.step === "done" ? (
          <DialogActions>
            <DialogButton variant="outline" onClick={onClose}>
              {t("done")}
            </DialogButton>
            {phase.result.created + phase.result.updated > 0 && (
              <DialogButton onClick={() => onView(tag)}>{t("view")}</DialogButton>
            )}
          </DialogActions>
        ) : (
          !importing && (
            <DialogActions>
              <DialogButton variant="outline" onClick={onClose}>
                {actions("cancel")}
              </DialogButton>
              <DialogButton disabled={flow.importCount === 0} onClick={flow.run}>
                {t("submit", { count: flow.importCount })}
              </DialogButton>
            </DialogActions>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}

function DropZone({ reading, onPick }: { reading?: boolean; onPick: (file: File) => void }) {
  const t = useTranslations("Contacts.import");
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files[0];
    if (file && !reading) onPick(file);
  };
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong bg-page px-6 py-8 text-center",
        over && "border-ring bg-surface-muted",
      )}
    >
      <span className="mb-1 flex size-11 items-center justify-center rounded-full bg-positive-bg text-positive">
        <ArrowUp className="size-5" />
      </span>
      <p className="text-sm font-medium text-text-strong">{t("drop")}</p>
      <p className="text-mini text-text-muted">{t("limits")}</p>
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        data-testid="csv-file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Picking the same file again after fixing it must still count as a change.
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
      <Button
        type="button"
        variant="outline"
        className="mt-1 rounded-xl"
        disabled={reading}
        onClick={() => input.current?.click()}
      >
        {t(reading ? "reading" : "browse")}
      </Button>
    </div>
  );
}

function FileRow({ file, onRemove }: { file: ParsedFile; onRemove: () => void }) {
  const t = useTranslations("Contacts.import");
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-positive-bg text-micro font-semibold text-positive">
        CSV
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text-strong">
          <bdi>{file.name}</bdi>
        </p>
        <p className="text-mini text-text-muted">
          {t.rich("fileInfo", {
            size: fileSize(file.size),
            rows: file.rows.length,
            columns: file.header.length,
            bdi: (chunks) => <bdi>{chunks}</bdi>,
          })}
        </p>
      </div>
      <Badge variant="positive">{t("ready")}</Badge>
      <Button
        type="button"
        variant="ghost"
        className="rounded-xl"
        aria-label={t("removeFile", { name: file.name })}
        onClick={onRemove}
      >
        {t("remove")}
      </Button>
    </div>
  );
}

/** 2516582 → "2.4 MB". */
function fileSize(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  return mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
