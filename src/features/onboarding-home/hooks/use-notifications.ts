"use client";

import { useEffect } from "react";
import { useNotificationStore } from "../lib/notifications-store";
import { loadNotifications } from "../services/notifications";

export function useNotifications() {
  const store = useNotificationStore();
  useEffect(() => void loadNotifications(), []);
  return store;
}
