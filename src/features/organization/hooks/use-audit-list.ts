"use client";

import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import { auditPeriods, filterAudit, type AuditFilters } from "../lib/audit";
import { auditAreas, type AuditEntry } from "../lib/types";
import { useStoredAudit } from "./use-organization";

/** Entries shown at first, and added by each "Load more". */
const STEP = 8;

const params = {
  q: parseAsString.withDefault(""),
  who: parseAsString,
  area: parseAsStringLiteral(auditAreas),
  period: parseAsStringLiteral(auditPeriods).withDefault("7"),
  /** The open entry, so its link can be shared. */
  entry: parseAsString,
};

export function useAuditList(
  server: AuditEntry[],
  now: number,
  textOf: (entry: AuditEntry) => string,
) {
  const [query, setQuery] = useQueryStates(params);
  const [limit, setLimit] = useState(STEP);
  const entries = useStoredAudit(server);
  const found = useMemo(
    () => filterAudit(entries, query, now, textOf),
    [entries, query, now, textOf],
  );
  const shown = found.slice(0, limit);
  return {
    query,
    entries,
    found,
    shown,
    /** The open entry even when a filter hides it: a shared link must work. */
    open: entries.find((e) => e.id === query.entry) ?? shown[0] ?? null,
    select: (entry: string) => setQuery({ entry }),
    loadMore: () => setLimit((n) => n + STEP),
    setFilters: (patch: Partial<AuditFilters>) => {
      setLimit(STEP);
      setQuery({ ...patch, entry: null });
    },
    clearFilters: () => setQuery(null),
  };
}
