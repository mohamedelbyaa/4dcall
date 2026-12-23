"use client";

import { useEffect, useState } from "react";

/** Time for the SLA clocks. Starts at the server's time, so both renders match, then follows ours. */
export function useNow(serverNow: number): number {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}
