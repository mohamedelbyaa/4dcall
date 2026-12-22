"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DialogActions, DialogButton, DialogError } from "./dialog-parts";

/** "Are you sure?" for unblock (Figma 725:10489) and delete. */
export function ConfirmDialog({
  title,
  body,
  submitLabel,
  busyLabel,
  failedLabel,
  destructive,
  onConfirm,
  onClose,
}: {
  title: ReactNode;
  body: ReactNode;
  submitLabel: string;
  busyLabel: string;
  failedLabel: string;
  destructive?: boolean;
  /** Rejects when the server refuses; the dialog then stays open. */
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const t = useTranslations("Contacts.actions");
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
        {state === "failed" && <DialogError>{failedLabel}</DialogError>}
        <DialogActions>
          <DialogButton variant="outline" disabled={busy} onClick={onClose}>
            {t("cancel")}
          </DialogButton>
          <DialogButton
            variant={destructive ? "destructive" : "default"}
            disabled={busy}
            onClick={confirm}
          >
            {busy ? busyLabel : submitLabel}
          </DialogButton>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
