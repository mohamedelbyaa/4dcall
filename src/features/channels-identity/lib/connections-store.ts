"use client";

import { create } from "zustand";
import type { ChannelKind, HubChannel } from "./types";

interface ConnectionsState {
  /** Channels connected in this browser session, with the name the admin gave them. */
  connected: Partial<Record<ChannelKind, string>>;
  markConnected: (kind: ChannelKind, name: string) => void;
}

/** Mock only: keeps a new connection when moving between pages. The API's own list replaces it. */
export const useConnections = create<ConnectionsState>((set) => ({
  connected: {},
  markConnected: (kind, name) => set((s) => ({ connected: { ...s.connected, [kind]: name } })),
}));

/** The server's list with this session's new connections on top. */
export function withConnections(
  channels: HubChannel[],
  connected: ConnectionsState["connected"],
): HubChannel[] {
  return channels.map((c) => {
    const name = connected[c.kind];
    return name ? { ...c, status: "healthy", detail: { key: "connectedAs", name } } : c;
  });
}

export const isLive = (c: HubChannel) => c.status === "healthy" || c.status === "expiring";
