"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TourId } from "./tours";

interface TourState {
  active: { id: TourId; step: number } | null;
  /** Signed in here, so tours not seen yet open by themselves. */
  offered: boolean;
  /** Finished or skipped. */
  seen: TourId[];
}

/** Which tour is open. What was seen stays in this browser until there is a user API for it. */
export const useTourStore = create<TourState>()(
  persist((): TourState => ({ active: null, offered: false, seen: [] }), {
    name: "4dcall.tours",
    partialize: ({ offered, seen }) => ({ offered, seen }),
  }),
);

export const startTour = (id: TourId) => useTourStore.setState({ active: { id, step: 0 } });

export const endTour = () =>
  useTourStore.setState(({ active, seen }) => ({
    active: null,
    seen: active && !seen.includes(active.id) ? [...seen, active.id] : seen,
  }));
