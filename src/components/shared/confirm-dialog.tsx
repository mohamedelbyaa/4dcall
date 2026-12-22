"use client";

import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DialogActions, DialogButton, DialogError } from "./dialog-parts";

/** "Are you sure?" before an action that is hard to undo. */
export function ConfirmDialog({
  title,
  body,
  cancelLabel,
  submitLabel,
  busyLabel,
  failedLabel,
  destructive,
  submitDisabled,
  children,
  onConfirm,
  onClose,
}: {
  title: ReactNode;
  body: ReactNode;
  cancelLabel: string;
  submitLabel: string;
  busyLabel: string;
  failedLabel: string;
  destructive?: boolean;
  submitDisabled?: boolean;
  /** Fields to fill in before confirming. */
  children?: ReactNode;
  /** Rejects when the server refuses; the dialog then stays open. */
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const busy = state === "busy";
  const confirm = async () => {
    setState("busy");
    try {
      await onConfirm();
    } catch {
      setState("failed");
    }
  };
  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="text-body-xs leading-relaxed">{body}</DialogDescription>
        {children}
        {state === "failed" && <DialogError>{failedLabel}</DialogError>}
        <DialogActions>
          <DialogButton variant="outline" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </DialogButton>
          <DialogButton
            variant={destructive ? "destructive" : "default"}
            disabled={busy || submitDisabled}
            onClick={confirm}
          >
            {busy ? busyLabel : submitLabel}
          </DialogButton>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
