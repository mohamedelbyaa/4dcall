"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { Link } from "@/i18n/navigation";
import { formatPhone } from "@/lib/phone";
import type { BlockRow } from "../lib/filter";
import type { ContactRecord } from "../lib/types";
import { deleteContact, unblock } from "../services/contacts";
import { BlockDialog } from "./block-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ContactFormDialog } from "./contact-form-dialog";

export type ContactDialog =
  /** `phone` = already typed somewhere else. */
  | { kind: "add"; phone?: string }
  | { kind: "edit" | "delete"; contact: ContactRecord }
  /** contact: null = type a number. */
  | { kind: "block"; contact: ContactRecord | null }
  | { kind: "unblock"; block: BlockRow };

const bdi = (chunks: ReactNode) => <bdi>{chunks}</bdi>;

/** The dialogs the list and the profile share, and the toast each one ends with. */
export function ContactDialogs({
  dialog,
  onClose,
  onDeleted,
}: {
  dialog: ContactDialog | null;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const t = useTranslations("Contacts");
  if (!dialog) return null;

  const done = (title: ReactNode, action?: (id: string | number) => ReactNode) => {
    onClose();
    toast.custom((id) => <ActionToast title={title}>{action?.(id)}</ActionToast>);
  };

  switch (dialog.kind) {
    case "add":
      return (
        <ContactFormDialog
          contact={null}
          phone={dialog.phone}
          onClose={onClose}
          onSaved={(c) =>
            done(t.rich("saved.added", { name: c.name, bdi }), (id) => (
              <ToastButton asChild>
                <Link href={`/contacts/${c.id}`} onClick={() => toast.dismiss(id)}>
                  {t("profile.open")}
                </Link>
              </ToastButton>
            ))
          }
        />
      );
    case "edit":
      return (
        <ContactFormDialog
          contact={dialog.contact}
          onClose={onClose}
          onSaved={() => done(t("saved.edited"))}
        />
      );
    case "block":
      return (
        <BlockDialog
          contact={dialog.contact}
          onClose={onClose}
          onBlocked={(b) =>
            done(
              t.rich("block.done", {
                name: dialog.contact?.name ?? formatPhone(b.phone ?? ""),
                bdi,
              }),
            )
          }
        />
      );
    case "unblock": {
      const { block } = dialog;
      const phone = block.phone && formatPhone(block.phone);
      const name = block.contact?.name ?? phone ?? "";
      return (
        <ConfirmDialog
          cancelLabel={t("actions.cancel")}
          title={t.rich("unblock.title", { name, bdi })}
          body={phone ? t.rich("unblock.body", { phone, bdi }) : t("unblock.bodyNoPhone")}
          submitLabel={t("unblock.submit")}
          busyLabel={t("unblock.submitting")}
          failedLabel={t("unblock.failed")}
          onClose={onClose}
          onConfirm={async () => {
            await unblock(block.id);
            done(t.rich("unblock.done", { name, bdi }));
          }}
        />
      );
    }
    case "delete": {
      const { contact } = dialog;
      return (
        <ConfirmDialog
          cancelLabel={t("actions.cancel")}
          destructive
          title={t.rich("delete.title", { name: contact.name, bdi })}
          body={t("delete.body")}
          submitLabel={t("delete.submit")}
          busyLabel={t("delete.submitting")}
          failedLabel={t("delete.failed")}
          onClose={onClose}
          onConfirm={async () => {
            await deleteContact(contact.id);
            done(t.rich("delete.done", { name: contact.name, bdi }));
            onDeleted?.();
          }}
        />
      );
    }
  }
}
