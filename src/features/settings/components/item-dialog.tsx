"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { DialogActions, DialogButton } from "@/components/shared/dialog-parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Adds or edits one row of a settings list. The page keeps it as a draft until it is saved. */
export function ItemDialog({
  title,
  body,
  children,
  onSubmit,
  onDelete,
  onClose,
}: {
  title: string;
  body: string;
  children: ReactNode;
  /** Checks the fields first; does nothing while one is wrong. */
  onSubmit: () => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("Settings");
  const common = useTranslations("Common");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={common("close")}
        // A click beside the card must not throw away what was typed.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </div>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {children}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              className="self-start rounded-xl px-0 text-negative hover:bg-transparent hover:text-negative hover:underline"
              onClick={onDelete}
            >
              {t("delete")}
            </Button>
          )}
          <DialogActions>
            <DialogButton variant="outline" onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit">{t("done")}</DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** "Edit" at the end of a row. */
export function RowButton({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  /** Names the row too, for screen readers. */
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="relative z-10 rounded-md text-mini text-text-strong outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** "+ Add a holiday" in a card's corner. */
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      className="shrink-0 rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
      onClick={onClick}
    >
      + {children}
    </button>
  );
}

/** Label, one line, and a small select at the end (Figma "Setting row"). */
export function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0">
      <div className="flex min-w-0 flex-1 basis-60 flex-col gap-0.5">
        <p className="text-body-xxs font-medium text-text-strong">{label}</p>
        <p className="text-micro text-text-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}
