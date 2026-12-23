import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** An action whose screen is not ready yet: visible, disabled, and says so. */
export function SoonButton({
  soonLabel,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "disabled"> & { soonLabel: string }) {
  return (
    <span title={soonLabel} className="inline-flex cursor-not-allowed">
      <Button {...props} disabled>
        {children} <span className="sr-only">({soonLabel})</span>
      </Button>
    </span>
  );
}
