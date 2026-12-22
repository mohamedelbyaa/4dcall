"use client";

import {
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useEffect, useMemo } from "react";
import { paginate } from "@/lib/list";
import { channels } from "../lib/contact";
import { useContactsStore, withBlockEdits, withEdits } from "../lib/contacts-store";
import { blockRows, filterBlocks, filterContacts } from "../lib/filter";
import { blockReasons, stages, type ContactsData } from "../lib/types";
import { useListQuery } from "./use-list-href";

const params = {
  tab: parseAsStringLiteral(["all", "blocked"] as const).withDefault("all"),
  q: parseAsString.withDefault(""),
  creator: parseAsString,
  company: parseAsString,
  stage: parseAsStringLiteral(stages),
  channel: parseAsStringLiteral(channels),
  tag: parseAsString,
  reason: parseAsStringLiteral(blockReasons),
  by: parseAsString,
  page: parseAsInteger.withDefault(1),
};

const toQueryString = createSerializer(params);

/**
 * Both tabs of the Contacts page: filters and page live in the URL, so a view can be shared.
 * With the real API, the filters go to the server and it returns one page; only this hook changes.
 */
export function useContactList(data: ContactsData) {
  const [query, setQuery] = useQueryStates(params);
  const edits = useContactsStore();

  // The profile links back to this view.
  useEffect(() => useListQuery.setState({ query: toQueryString(query) }), [query]);

  const contacts = useMemo(() => withEdits(data.contacts, edits), [data.contacts, edits]);
  const blocks = useMemo(
    () => blockRows(withBlockEdits(data.blocks, edits), contacts),
    [data.blocks, edits, contacts],
  );
  const foundContacts = useMemo(() => filterContacts(contacts, query), [contacts, query]);
  const foundBlocks = useMemo(() => filterBlocks(blocks, query), [blocks, query]);

  type Query = typeof query;
  return {
    query,
    contacts,
    blocks,
    foundContacts,
    foundBlocks,
    contactPage: paginate(foundContacts, query.page),
    blockPage: paginate(foundBlocks, query.page),
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<Omit<Query, "tab" | "page">>) => setQuery({ ...patch, page: null }),
    /** Each tab has its own filters. */
    setTab: (tab: Query["tab"]) => setQuery({ ...emptyQuery, tab }),
    clearFilters: () => setQuery({ ...emptyQuery, tab: query.tab }),
    setPage: (page: number) => setQuery({ page }),
  };
}

const emptyQuery = {
  q: null,
  creator: null,
  company: null,
  stage: null,
  channel: null,
  tag: null,
  reason: null,
  by: null,
  page: null,
};
