"use client";

import { Toaster } from "sonner";
import { useDirection } from "@/components/ui/direction";

/**
 * One toaster for the whole app, so a toast survives a page change. It sits under the header
 * at the end side: over the customer sidebar in the Chat center (on the left in Arabic).
 */
export function AppToaster() {
  const dir = useDirection();
  return (
    <Toaster
      dir={dir}
      style={{ fontFamily: "inherit" }}
      position={dir === "rtl" ? "top-left" : "top-right"}
      offset={dir === "rtl" ? { top: 160, left: 24 } : { top: 160, right: 24 }}
    />
  );
}
