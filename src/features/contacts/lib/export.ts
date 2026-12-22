import { toCsv } from "./csv";
import { handlesOf } from "./contact";
import type { ContactRecord, Stage } from "./types";

export const tableFields = [
  "name",
  "role",
  "company",
  "email",
  "channels",
  "stage",
  "interactions",
] as const;
export const allFields = [
  "name",
  "phone",
  "email",
  "company",
  "role",
  "address",
  "stage",
  "tags",
  "channels",
  "segment",
  "creator",
  "created",
  "interactions",
] as const;
export type ExportField = (typeof allFields)[number];

/** Labels are the words on screen, so the file reads like the page (and imports back). */
export interface ExportLabels {
  fields: Record<ExportField, string>;
  stages: Record<Stage, string>;
  channels: Record<string, string>;
}

export function contactsCsv(
  contacts: ContactRecord[],
  fields: readonly ExportField[],
  labels: ExportLabels,
): string {
  const value = (c: ContactRecord, field: ExportField): string => {
    switch (field) {
      case "phone":
        return c.phone ?? "";
      case "stage":
        return labels.stages[c.stage];
      case "tags":
        return c.tags.join("; ");
      case "channels":
        return Object.keys(handlesOf(c))
          .map((ch) => labels.channels[ch])
          .join("; ");
      case "created":
        return c.createdAt.slice(0, 10);
      case "interactions":
        return String(c.interactions);
      default:
        return c[field];
    }
  };
  return toCsv([
    fields.map((f) => labels.fields[f]),
    ...contacts.map((c) => fields.map((f) => value(c, f))),
  ]);
}

/** Saves text as a file from the browser. */
export function downloadCsv(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari still reads the URL after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
