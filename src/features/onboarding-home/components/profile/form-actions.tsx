"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogError } from "@/components/shared/dialog-parts";
import { Button } from "@/components/ui/button";

/** Runs a save: busy while it runs, a toast when it worked, and an error that keeps the fields. */
export function useSave() {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const run = async (action: () => Promise<void>, done: string): Promise<boolean> => {
    setState("busy");
    try {
      await action();
    } catch {
      setState("failed");
      return false;
    }
    setState("idle");
    toast.custom(() => <ActionToast title={done} />);
    return true;
  };
  return { state, run };
}

/** Cancel and Save at the end of a card. `children` goes at the start side. */
export function FormActions({
  state,
  dirty,
  saveLabel,
  onCancel,
  children,
}: {
  state: "idle" | "busy" | "failed";
  dirty: boolean;
  saveLabel: string;
  onCancel?: () => void;
  children?: ReactNode;
}) {
  const common = useTranslations("Common");
  const busy = state === "busy";
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      {state === "failed" && <DialogError>{common("failed")}</DialogError>}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {children && <div className="me-auto">{children}</div>}
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-xl px-4"
            disabled={busy || !dirty}
            onClick={onCancel}
          >
            {common("cancel")}
          </Button>
        )}
        <Button type="submit" className="h-10 rounded-xl px-4" disabled={busy || !dirty}>
          {busy ? common("saving") : saveLabel}
        </Button>
      </div>
    </div>
  );
}
