"use client";

import { create } from "zustand";
import type { ExportFile } from "./types";

interface AnalyticsStore {
  /** Deliveries switched on or off here, by saved report. */
  delivery: Record<string, boolean>;
  /** Files downloaded in this session, newest first. */
  exports: ExportFile[];
  cleared: boolean;
}

/** Mock only: what changed in this session. */
export const useAnalyticsStore = create<AnalyticsStore>(() => ({
  delivery: {},
  exports: [],
  cleared: false,
}));

export const setDelivery = (id: string, on: boolean) =>
  useAnalyticsStore.setState((s) => ({ delivery: { ...s.delivery, [id]: on } }));

export const addExport = (file: ExportFile) =>
  useAnalyticsStore.setState((s) => ({ exports: [file, ...s.exports] }));

export const clearExports = () => useAnalyticsStore.setState({ exports: [], cleared: true });
