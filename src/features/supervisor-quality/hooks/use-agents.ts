"use client";

import {
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useEffect, useMemo } from "react";
import { useStoredPeople } from "@/features/organization";
import { useQueues, type Queue } from "@/features/voice-telephony";
import { withSaved } from "@/lib/list";
import { createListHref } from "@/lib/list-href";
import { filterAgents, toAgents, type AgentFilters } from "../lib/agents";
import { useAgentsStore } from "../lib/store";
import { agentStatuses, type AgentsData } from "../lib/types";

type Loaded = Exclude<AgentsData, { access: "none" }>;

/** The server's agents with this session's changes in all three modules. */
export function useAgents({ people: serverPeople, details, queues: serverQueues, live }: Loaded) {
  const people = useStoredPeople(serverPeople);
  const queues = useQueues(serverQueues) as Queue[];
  const saved = useAgentsStore((s) => s.details);
  const agents = useMemo(
    () => toAgents(people, withSaved(details, saved), queues, live),
    [people, details, saved, queues, live],
  );
  return { agents, people, queues };
}

const params = {
  q: parseAsString.withDefault(""),
  team: parseAsString,
  status: parseAsStringLiteral(agentStatuses),
  queue: parseAsString,
  skill: parseAsString,
  page: parseAsInteger.withDefault(1),
};
const toQueryString = createSerializer(params);
export const { useListQuery: useAgentsQuery, useListHref: useAgentsHref } =
  createListHref("/agents");

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function useAgentList(data: Loaded) {
  const [query, setQuery] = useQueryStates(params);
  const { agents, people, queues } = useAgents(data);
  const found = useMemo(() => filterAgents(agents, query), [agents, query]);

  // An agent's page links back to this view.
  useEffect(() => useAgentsQuery.setState({ query: toQueryString(query) }), [query]);

  return {
    query,
    agents,
    people,
    queues,
    found,
    setFilters: (patch: Partial<AgentFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery(null),
    setPage: (page: number) => setQuery({ page }),
  };
}
