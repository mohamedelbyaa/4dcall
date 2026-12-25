"use client";

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useMemo } from "react";
import { filterPeople, type PeopleFilters } from "../lib/people";
import { personStatuses, roles, type Person } from "../lib/types";
import { useStoredPeople } from "./use-organization";

const params = {
  q: parseAsString.withDefault(""),
  role: parseAsStringLiteral(roles),
  team: parseAsString,
  status: parseAsStringLiteral(personStatuses),
  page: parseAsInteger.withDefault(1),
};

/** Filters and page live in the URL. With the real API, the server filters; only this hook changes. */
export function usePeopleList(server: Person[]) {
  const [query, setQuery] = useQueryStates(params);
  const people = useStoredPeople(server);
  const found = useMemo(() => filterPeople(people, query), [people, query]);
  return {
    query,
    people,
    found,
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<PeopleFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery(null),
    setPage: (page: number) => setQuery({ page }),
  };
}
