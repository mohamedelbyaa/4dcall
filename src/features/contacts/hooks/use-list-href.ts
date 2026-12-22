"use client";

import { create } from "zustand";

/** The query string the list was last shown with: search, filters, tab and page. */
export const useListQuery = create(() => ({ query: "" }));

/** Link back to the contact list as the user left it. */
export const useListHref = () => `/contacts${useListQuery((s) => s.query)}`;
