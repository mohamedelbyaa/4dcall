"use client";

import { downloadCsv, toCsv } from "@/lib/csv";
import { addExport } from "../lib/store";
import type { AnalyticsPageData, ExportFile } from "../lib/types";

/** Downloads rows as a CSV file and adds it to the export history of this session. */
export function useExport(data: Pick<AnalyticsPageData, "viewer" | "period">) {
  return (name: string, report: ExportFile["report"], rows: string[][]) => {
    const file = `${name}-${data.period.to}.csv`;
    const csv = toCsv(rows);
    downloadCsv(file, csv);
    const at = new Date().toISOString();
    addExport({
      id: `${file}-${at}`,
      file,
      report,
      by: data.viewer,
      size: new Blob([csv]).size,
      at,
      expired: false,
    });
  };
}
