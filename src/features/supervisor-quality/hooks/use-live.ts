"use client";

import { useMemo } from "react";
import { useNow } from "@/hooks/use-now";
import { liveAgents, type LoadedLive } from "../lib/live";
import { useAgentsStore } from "../lib/store";
import { useAgents } from "./use-agents";

/** Live agents and queues, with clocks that move every second. */
export function useLive(data: LoadedLive) {
  const now = useNow(data.now, 1000);
  const { agents: all, people, queues } = useAgents(data);
  const changes = useAgentsStore((s) => s.states);
  const agents = useMemo(
    () => liveAgents(all, changes, now, data.now),
    [all, changes, now, data.now],
  );
  return { now, agents, people, queues };
}
