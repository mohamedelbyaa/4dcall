"use client";

import { create } from "zustand";

/** Something opened from the search, offered again next time. Kept for this visit only. */
export interface RecentItem {
  id: string;
  kind: "contact" | "conversation" | "ticket";
  title: string;
  line: string;
  href: string;
}

interface PaletteState {
  open: boolean;
  /** break = pick the reason first. */
  page: "search" | "break";
  query: string;
  recent: RecentItem[];
  show: (page?: "search" | "break") => void;
  close: () => void;
  setQuery: (query: string) => void;
  remember: (item: RecentItem) => void;
}

export const usePalette = create<PaletteState>((set) => ({
  open: false,
  page: "search",
  query: "",
  recent: [],
  show: (page = "search") => set({ open: true, page, query: "" }),
  close: () => set({ open: false }),
  setQuery: (query) => set({ query }),
  remember: (item) =>
    set((s) => ({ recent: [item, ...s.recent.filter((r) => r.id !== item.id)].slice(0, 4) })),
}));
