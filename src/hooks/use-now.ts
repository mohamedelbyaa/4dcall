"use client";

import { useEffect, useState } from "react";

/** The time, for clocks. Starts at the server's time, so both renders match, then follows ours. */
export function useNow(serverNow: number, every = 15_000): number {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), every);
    return () => window.clearInterval(id);
  }, [every]);
  return now;
}
