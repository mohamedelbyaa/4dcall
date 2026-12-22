"use client";

import { useTranslations } from "next-intl";
import { DataTable, type Column } from "@/components/shared/data-table";
import { formatNumber } from "@/lib/format";
import { downloadCsv } from "../lib/export";
import { toCsv } from "../lib/csv";
import {
  importFields,
  type ImportField,
  type Mapping,
  type ParsedFile,
  type Review,
  type RowError,
} from "../lib/import";
import { RadioField } from "@/components/shared/radio-field";
import { SelectField } from "@/components/shared/select-field";

const SKIP = "skip";
/** Rows shown here; the rest are in the downloaded file. */
const SHOWN = 5;

/** What will happen before anything is saved: columns, new / existing, and the rows with errors. */
export function ImportReview({
  file,
  mapping,
  onColumnChange,
  review,
  updateExisting,
  onUpdateExistingChange,
}: {
  file: ParsedFile;
  mapping: Mapping;
  onColumnChange: (field: ImportField, column: number | null) => void;
  /** null = no phone column yet. */
  review: Review | null;
  updateExisting: boolean;
  onUpdateExistingChange: (update: boolean) => void;
}) {
  const t = useTranslations("Contacts.import");
  const fields = useTranslations("Contacts.fields");
  const options = [
    { value: SKIP, label: t("skipColumn") },
    ...file.header.map((h, i) => ({ value: String(i), label: h || String(i + 1) })),
  ];
  const problem = (e: RowError) => t(`errors.${e.problem}`, { row: e.sameAs ?? 0 });

  const downloadErrors = () => {
    if (!review) return;
    const lines = review.errors.map((e) => [...file.rows[e.line - 2], problem(e)]);
    downloadCsv(`errors_${file.name}`, toCsv([[...file.header, t("problem")], ...lines]));
  };

  const columns: Column<RowError>[] = [
    { key: "row", header: t("row"), className: "text-mini text-text-muted", cell: (e) => e.line },
    {
      key: "name",
      header: fields("name"),
      className: "max-w-48 truncate text-body-xxs",
      cell: (e) => <bdi>{e.name || "—"}</bdi>,
    },
    {
      key: "phone",
      header: fields("phone"),
      className: "max-w-40 truncate text-body-xxs text-text-muted",
      cell: (e) => <bdi>{e.phone || "—"}</bdi>,
    },
    {
      key: "problem",
      header: t("problem"),
      className: "text-body-xxs",
      cell: (e) => <span className="text-negative">{problem(e)}</span>,
    },
  ];

  return (
    <>
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="font-sans text-body-xxs font-medium">{t("columns")}</h3>
          <p className="text-mini text-text-muted">{t("columnsHint")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {importFields.map((field) => (
            <SelectField
              key={field}
              label={fields(field)}
              value={mapping[field] === undefined ? SKIP : String(mapping[field])}
              options={options}
              onChange={(v) => onColumnChange(field, v === SKIP ? null : Number(v))}
              error={field === "phone" && !review ? t("noPhoneColumn") : undefined}
            />
          ))}
        </div>
      </section>

      {review && (
        <>
          <dl className="grid grid-cols-3 gap-2">
            {(
              [
                ["countNew", review.newCount],
                ["countExisting", review.existingCount],
                ["countErrors", review.errors.length],
              ] as const
            ).map(([key, n]) => (
              <div key={key} className="flex flex-col gap-1 rounded-2xl bg-page p-4">
                <dt className="text-mini text-text-muted">{t(key)}</dt>
                <dd className="font-heading text-h6 text-text-strong">{formatNumber(n)}</dd>
              </div>
            ))}
          </dl>
          {review.converted > 0 && (
            <p className="text-mini text-text-muted">
              {t("converted", { count: review.converted })}
            </p>
          )}
          {review.existingCount > 0 && (
            <RadioField
              label={t("existing")}
              value={updateExisting ? "update" : "skip"}
              options={[
                { value: "update", label: t("update") },
                { value: "skip", label: t("skip") },
              ]}
              onChange={(v) => onUpdateExistingChange(v === "update")}
            />
          )}
          {review.errors.length > 0 && (
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-sans text-body-xxs font-medium">{t("errorsTitle")}</h3>
                <button
                  type="button"
                  onClick={downloadErrors}
                  className="rounded-sm text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {t("downloadErrors")}
                </button>
              </div>
              <DataTable
                label={t("errorsTitle")}
                columns={columns}
                rows={review.errors.slice(0, SHOWN)}
                rowKey={(e) => String(e.line)}
              />
              {review.errors.length > SHOWN && (
                <p className="text-mini text-text-muted">
                  {t("errorsMore", { count: formatNumber(review.errors.length - SHOWN) })}
                </p>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
