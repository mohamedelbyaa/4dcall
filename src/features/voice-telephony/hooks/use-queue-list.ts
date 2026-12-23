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
  filterQueues,
  queueChannels,
  queueStatuses,
  strategies,
  type Queue,
  type QueueFilters,
  type QueueName,
} from "../lib/queues";
import { useVoiceStore } from "../lib/voice-store";

const params = {
  q: parseAsString.withDefault(""),
  team: parseAsString,
  channel: parseAsStringLiteral(queueChannels),
  status: parseAsStringLiteral(queueStatuses),
  strategy: parseAsStringLiteral(strategies),
  page: parseAsInteger.withDefault(1),
};

const toQueryString = createSerializer(params);

export const { useListQuery: useQueueQuery, useListHref: useQueueListHref } =
  createListHref("/organization/queues");

/** The server's queues, or their names, with this session's changes. */
export function useQueues<T extends QueueName>(serverQueues: T[]): (T | Queue)[] {
  const saved = useVoiceStore((s) => s.queues);
  return useMemo(() => withSaved<T | Queue>(serverQueues, saved), [serverQueues, saved]);
}

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function useQueueList(serverQueues: Queue[]) {
  const [query, setQuery] = useQueryStates(params);
  const queues = useQueues(serverQueues);
  const found = useMemo(() => filterQueues(queues, query), [queues, query]);

  // The queue page links back to this view.
  useEffect(() => useQueueQuery.setState({ query: toQueryString(query) }), [query]);

  return {
    query,
    queues,
    found,
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<QueueFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery(null),
    setPage: (page: number) => setQuery({ page }),
  };
}
