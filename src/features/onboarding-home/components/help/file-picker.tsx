"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { DocumentText, Paperclip2 } from "@/components/icons";
import { cn } from "@/lib/utils";
import { fileProblem } from "../../lib/help";

const size = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Screenshots or recordings: drop them, or pick them (Figma H3). */
export function FilePicker({
  files,
  onChange,
  compact,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  /** A small button instead of the drop area. */
  compact?: boolean;
}) {
  const t = useTranslations("Help.files");
  const id = useId();
  const [problem, setProblem] = useState<{ name: string; kind: "type" | "size" } | null>(null);
  const [over, setOver] = useState(false);

  const add = (picked: File[]) => {
    const bad = picked.find((f) => fileProblem(f));
    const kind = bad && fileProblem(bad);
    setProblem(bad && kind ? { name: bad.name, kind } : null);
    const known = new Set(files.map((f) => f.name));
    onChange([...files, ...picked.filter((f) => !fileProblem(f) && !known.has(f.name))]);
  };

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add([...e.dataTransfer.files]);
        }}
        className={cn(
          "cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring/50",
          compact
            ? "flex h-9 items-center gap-1.5 self-start rounded-lg px-2 text-mini font-medium text-text-muted hover:text-text-strong"
            : "flex flex-col items-center gap-1 rounded-2xl border border-dashed border-line-strong p-6 text-center hover:bg-surface-muted",
          over && "bg-surface-muted",
        )}
      >
        <input
          id={id}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.mp3,.wav"
          className="sr-only"
          onChange={(e) => {
            add([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
        {compact ? (
          <>
            <Paperclip2 className="size-4" />
            {t("attach")}
          </>
        ) : (
          <>
            <span className="text-body-xxs">
              {t.rich("drop", {
                b: (chunks) => <span className="font-medium text-accent-text">{chunks}</span>,
              })}
            </span>
            <span className="text-micro text-text-muted">{t("hint")}</span>
          </>
        )}
      </label>
      {problem && (
        <p role="alert" className="text-micro text-negative">
          {t(`errors.${problem.kind}`, { name: `\u2068${problem.name}\u2069` })}
        </p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {files.map((f) => (
            <li
              key={f.name}
              className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2 text-mini"
            >
              <DocumentText className="size-4 shrink-0 text-text-muted" />
              <bdi className="min-w-0 flex-1 truncate">{f.name}</bdi>
              <bdi dir="ltr" className="text-micro text-text-muted">
                {size(f.size)}
              </bdi>
              <button
                type="button"
                aria-label={t("removeOne", { name: f.name })}
                onClick={() => onChange(files.filter((x) => x !== f))}
                className="rounded-md text-text-muted outline-none hover:text-negative hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {t("remove")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
