"use client";

import {
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useEffect, useMemo } from "react";
import { withSaved } from "@/lib/list";
import { createListHref } from "@/lib/list-href";
import {
  filterFlows,
  flowStatuses,
  flowStatusOf,
  refsFor,
  validateFlow,
  type Flow,
  type FlowFilters,
  type FlowRow,
  type FlowsData,
} from "../lib/flows";
import { useVoiceStore } from "../lib/voice-store";
import { useOwnNumbers } from "./use-number-list";

const params = {
  q: parseAsString.withDefault(""),
  status: parseAsStringLiteral(flowStatuses),
  page: parseAsInteger.withDefault(1),
};

const toQueryString = createSerializer(params);

export const { useListQuery: useFlowQuery, useListHref: useFlowListHref } =
  createListHref("/automation");

/** The server's flows with this session's changes. */
export function useFlows(serverFlows: Flow[]): Flow[] {
  const saved = useVoiceStore((s) => s.flows);
  return useMemo(() => withSaved(serverFlows, saved), [serverFlows, saved]);
}

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function useFlowList(data: Exclude<FlowsData, { access: "none" }>) {
  const [query, setQuery] = useQueryStates(params);
  const flows = useFlows(data.flows);
  const numbers = useOwnNumbers(data.numbers);
  const rows = useMemo(
    () =>
      flows.map((flow): FlowRow => {
        const own = numbers.filter((n) => n.flowId === flow.id);
        const issues = validateFlow(flow.draft, {
          refs: refsFor(flow.id, flows, data.refs),
          hasNumber: own.length > 0,
        });
        return {
          id: flow.id,
          flow,
          status: flowStatusOf(flow),
          numbers: own,
          errors: issues.filter((i) => i.level === "error").length,
        };
      }),
    [flows, numbers, data.refs],
  );
  const found = useMemo(() => filterFlows(rows, query), [rows, query]);

  // The editor links back to this view.
  useEffect(() => useFlowQuery.setState({ query: toQueryString(query) }), [query]);

  return {
    query,
    rows,
    found,
    numbersWithoutFlow: numbers.filter((n) => !n.flowId && !n.porting).length,
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<FlowFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery(null),
    setPage: (page: number) => setQuery({ page }),
  };
}
