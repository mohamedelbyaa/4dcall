"use client";

import { create } from "zustand";
import type { AppNotification } from "./notifications";

interface NotificationState {
  state: "idle" | "loading" | "ready" | "failed";
  /** Newest first. */
  items: AppNotification[];
  loadedAt: number;
  /** The organization's. */
  timeZone: string;
}

/** One list for the bell, the panel and the page, so reading one in either place counts in both. */
export const useNotificationStore = create<NotificationState>(() => ({
  state: "idle",
  items: [],
  loadedAt: 0,
  timeZone: "UTC",
}));
