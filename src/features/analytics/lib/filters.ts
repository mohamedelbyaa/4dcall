import { createLoader, createSerializer, parseAsString, parseAsStringLiteral } from "nuqs/server";

export const ranges = ["7d", "4w", "12w"] as const;
export type Range = (typeof ranges)[number];

/** Channels that carry conversations or calls today. */
export const reportChannels = ["voice", "whatsapp", "webchat", "instagram", "email"] as const;
export type ReportChannel = (typeof reportChannels)[number];

/** The filters live in the URL, so a report can be shared and the server can read them. */
export const filterParsers = {
  range: parseAsStringLiteral(ranges).withDefault("7d"),
  channel: parseAsStringLiteral(reportChannels),
  queue: parseAsString,
};

export interface Filters {
  range: Range;
  channel: ReportChannel | null;
  queue: string | null;
}

export const loadFilters = createLoader(filterParsers);
export const filterQuery = createSerializer(filterParsers);
