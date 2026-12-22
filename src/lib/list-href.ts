"use client";

import { create } from "zustand";

/** Remembers how a list was last shown (search, filters, page), so an inner page can link back to it. */
export function createListHref(path: string) {
  const useListQuery = create(() => ({ query: "" }));
  return { useListQuery, useListHref: () => `${path}${useListQuery((s) => s.query)}` };
}
