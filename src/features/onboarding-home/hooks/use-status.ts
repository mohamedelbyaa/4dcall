"use client";

import { useEffect, useState } from "react";
import type { AgentStatus } from "@/features/voice-telephony";

/** Agent states share the design system's colours; Busy is red and Break orange (Figma P1). */
export const statusDot: Record<AgentStatus, string> = {
  available: "bg-status-available",
  busy: "bg-negative-line",
  away: "bg-status-busy",
  break: "bg-status-busy",
  offline: "bg-status-offline",
  acw: "bg-status-acw",
};

/** True once the browser says the microphone is blocked: then nobody could answer a call. */
export function useMicrophoneBlocked(): boolean {
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    let permission: PermissionStatus | undefined;
    const read = () => setBlocked(permission?.state === "denied");
    // Some browsers can't be asked about the microphone; then nothing is blocked here.
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then(
      (p) => {
        permission = p;
        read();
        p.addEventListener("change", read);
      },
      () => {},
    );
    return () => permission?.removeEventListener("change", read);
  }, []);
  return blocked;
}
