import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Buttons of a dialog, at the end side. They stay in view while a long dialog scrolls. */
export function DialogActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky -bottom-7 z-10 -mx-7 -mt-3 -mb-7 flex flex-wrap justify-end gap-2.5 bg-surface px-7 pt-3 pb-7">
      {children}
    </div>
  );
}

export function DialogButton(props: ComponentProps<typeof Button>) {
  return <Button type="button" className="h-10 rounded-lg px-5 text-body-sm" {...props} />;
}

/** The action failed; what the user typed is still there. */
export function DialogError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-negative-bg px-3 py-2 text-body-xs text-negative">
      {children}
    </p>
  );
}
