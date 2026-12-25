import { notificationsAt, timeZone } from "../data/notifications";
import type { AppNotification } from "../lib/notifications";
import { useNotificationStore as store } from "../lib/notifications-store";

// Stand-in for the notifications API. The real one returns only this user's own notifications and
// pushes new ones over the realtime connection; `receive` is where they come in.

/** Loads once per visit; again after a failure. */
export async function loadNotifications(): Promise<void> {
  const { state } = store.getState();
  if (state === "loading" || state === "ready") return;
  store.setState({ state: "loading" });
  try {
    const now = Date.now();
    const loaded = notificationsAt(now);
    store.setState((s) => ({
      state: "ready",
      items: [...s.items, ...loaded],
      loadedAt: now,
      timeZone,
    }));
  } catch {
    store.setState({ state: "failed" });
  }
}

/** No ids = all of them. */
export function markNotifications(read: boolean, ids?: ReadonlySet<string>): void {
  store.setState((s) => ({
    items: s.items.map((n) => (!ids || ids.has(n.id) ? { ...n, read } : n)),
  }));
}

export function receive(notification: AppNotification): void {
  store.setState((s) => ({ items: [notification, ...s.items] }));
}
