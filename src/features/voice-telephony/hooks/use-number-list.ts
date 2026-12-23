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
import { toNumberFlow } from "../services/flows";

const params = {
  q: parseAsString.withDefault(""),
  type: parseAsStringLiteral(numberTypes),
  status: parseAsStringLiteral(numberStatuses),
  flow: parseAsString,
  city: parseAsStringLiteral(cities),
  page: parseAsInteger.withDefault(1),
};

/** The server's numbers with this session's changes. */
export function useOwnNumbers(serverNumbers: PhoneNumber[]) {
  const saved = useVoiceStore((s) => s.numbers);
  const released = useVoiceStore((s) => s.released);
  return useMemo(
    () => withSaved(serverNumbers, saved).filter((n) => !released.includes(n.id)),
    [serverNumbers, saved, released],
  );
}

/** Published flows, with the ones published or renamed in this session. */
export function useNumberFlows(serverFlows: CallFlow[]) {
  const saved = useVoiceStore((s) => s.flows);
  return useMemo(() => {
    const changed = Object.values(saved).flatMap(toNumberFlow);
    return withSaved(serverFlows, Object.fromEntries(changed.map((f) => [f.id, f])));
  }, [serverFlows, saved]);
}

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function useNumberList(serverNumbers: PhoneNumber[], flows: CallFlow[]) {
  const [query, setQuery] = useQueryStates(params);
  const numbers = useOwnNumbers(serverNumbers);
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
