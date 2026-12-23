"use client";

import { useMemo, useState } from "react";
import { decodeCsv } from "../lib/csv";
import {
  matchColumns,
  MAX_BYTES,
  parseFile,
  reviewRows,
  type FileProblem,
  type ImportField,
  type Mapping,
  type ParsedFile,
} from "../lib/import";
import type { ContactRecord, Stage } from "../lib/types";
import { importContacts, type ImportResult } from "../services/contacts";

type Phase =
  | { step: "pick"; problem?: FileProblem; reading?: boolean }
  | { step: "review"; failed?: boolean }
  | { step: "importing"; done: number }
  | { step: "done"; result: ImportResult };

/** The import dialog: pick a file, review it, import, result. Nothing is saved before "Import". */
export function useImport(
  contacts: ContactRecord[],
  stageNames: Record<string, Stage>,
  tag: string,
) {
  const [phase, setPhase] = useState<Phase>({ step: "pick" });
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [updateExisting, setUpdateExisting] = useState(true);
  // The contacts as they were when the file was read: importing must not turn "new" into "existing".
  const [known, setKnown] = useState(contacts);

  const review = useMemo(
    () =>
      file && mapping.phone !== undefined
        ? reviewRows(file.rows, mapping, known, stageNames)
        : null,
    [file, mapping, known, stageNames],
  );
  const importCount = review ? review.newCount + (updateExisting ? review.existingCount : 0) : 0;

  const pick = async (picked: File) => {
    const fail = (problem: FileProblem) => setPhase({ step: "pick", problem });
    if (!/\.csv$/i.test(picked.name)) return fail("notCsv");
    if (picked.size > MAX_BYTES) return fail("tooLarge");
    setPhase({ step: "pick", reading: true });
    try {
      const text = decodeCsv(await readBytes(picked));
      // A renamed Excel or image file has null bytes; text never does.
      if (text.includes("\0")) return fail("notCsv");
      const parsed = parseFile(picked.name, picked.size, text);
      if (!parsed.ok) return fail(parsed.problem);
      setFile(parsed.file);
      setMapping(matchColumns(parsed.file.header));
      setKnown(contacts);
      setPhase({ step: "review" });
    } catch {
      fail("unreadable");
    }
  };

  const run = async () => {
    if (!review || importCount === 0) return;
    setPhase({ step: "importing", done: 0 });
    try {
      const result = await importContacts(review.ready, { updateExisting, tag }, (done) =>
        setPhase({ step: "importing", done }),
      );
      setPhase({ step: "done", result });
    } catch {
      setPhase({ step: "review", failed: true });
    }
  };

  return {
    phase,
    file,
    mapping,
    review,
    importCount,
    updateExisting,
    setUpdateExisting,
    pick,
    run,
    setColumn: (field: ImportField, column: number | null) =>
      setMapping((m) => ({ ...m, [field]: column ?? undefined })),
    removeFile: () => {
      setFile(null);
      setPhase({ step: "pick" });
    },
  };
}

function readBytes(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
