"use client";

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useMemo } from "react";
import { withSaved } from "@/lib/list";
import {
  cities,
  filterNumbers,
  numberStatuses,
  numberTypes,
  type CallFlow,
  type NumberFilters,
  type PhoneNumber,
} from "../lib/numbers";
import { useVoiceStore } from "../lib/voice-store";

const params = {
  q: parseAsString.withDefault(""),
  type: parseAsStringLiteral(numberTypes),
  status: parseAsStringLiteral(numberStatuses),
  flow: parseAsString,
  city: parseAsStringLiteral(cities),
  page: parseAsInteger.withDefault(1),
};

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function useNumberList(serverNumbers: PhoneNumber[], flows: CallFlow[]) {
  const [query, setQuery] = useQueryStates(params);
  const { numbers: saved, released } = useVoiceStore();
  const numbers = useMemo(
    () => withSaved(serverNumbers, saved).filter((n) => !released.includes(n.id)),
    [serverNumbers, saved, released],
  );
  const found = useMemo(() => filterNumbers(numbers, flows, query), [numbers, flows, query]);
  return {
    query,
    numbers,
    found,
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<NumberFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery(null),
    setPage: (page: number) => setQuery({ page }),
  };
}
