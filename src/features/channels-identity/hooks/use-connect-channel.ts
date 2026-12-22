"use client";

import { useEffect, useRef, useState } from "react";
import { useConnections } from "../lib/connections-store";
import type { ChannelKind, ConnectFailure, ConnectInput, ConnectSuccess } from "../lib/types";
import { connectChannel } from "../services/channels";

export type ConnectState =
  | { phase: "form" }
  | { phase: "connecting" }
  | { phase: "connected"; result: ConnectSuccess }
  | { phase: "failed"; result: ConnectFailure };

/** The four states of the connect dialog (11.5). */
export function useConnectChannel(kind: ChannelKind) {
  const [state, setState] = useState<ConnectState>({ phase: "form" });
  const markConnected = useConnections((s) => s.markConnected);
  const open = useRef(true);

  // Closing the dialog cancels: a late answer must not connect the channel.
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const connect = async (input: ConnectInput) => {
    setState({ phase: "connecting" });
    const result = await connectChannel(input).catch((): ConnectFailure => ({
      ok: false,
      reason: "network",
    }));
    if (!open.current) return;
    if (result.ok) markConnected(kind, input.name);
    setState(result.ok ? { phase: "connected", result } : { phase: "failed", result });
  };

  return { state, connect };
}
