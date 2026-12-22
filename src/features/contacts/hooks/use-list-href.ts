"use client";

import { createListHref } from "@/lib/list-href";

/** The contact list as the user left it: search, filters, tab and page. */
export const { useListQuery, useListHref } = createListHref("/contacts");
