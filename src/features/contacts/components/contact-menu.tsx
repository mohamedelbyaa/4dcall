"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useDirection } from "@/components/ui/direction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BlockRow } from "../lib/filter";
import type { ContactRecord, ContactsAccess } from "../lib/types";
import type { ContactDialog } from "./contact-dialogs";

/** "…" menu of a contact (Figma 2001:59755), on its row and on its profile. */
export function ContactMenu({
  contact,
  block,
  access,
  onOpen,
  children,
}: {
  contact: ContactRecord;
  /** The block in force, if the contact is blocked. */
  block: BlockRow | undefined;
  access: ContactsAccess;
  onOpen: (dialog: ContactDialog) => void;
  /** The button that opens the menu. */
  children: ReactNode;
}) {
  const t = useTranslations("Contacts");
  const dir = useDirection();
  const item = "rounded-lg px-2.5 py-2";
  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
        <DropdownMenuItem className={item} onSelect={() => onOpen({ kind: "edit", contact })}>
          {t("menu.edit")}
        </DropdownMenuItem>
        {/* Merge has its own flow, not built yet. */}
        <DropdownMenuItem className={item} disabled>
          {t("menu.merge")} <span className="ms-auto text-mini">{t("soon")}</span>
        </DropdownMenuItem>
        {(access.block || access.delete) && <DropdownMenuSeparator />}
        {access.block &&
          (block ? (
            <DropdownMenuItem className={item} onSelect={() => onOpen({ kind: "unblock", block })}>
              {t("menu.unblock")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className={item}
              variant="destructive"
              onSelect={() => onOpen({ kind: "block", contact })}
            >
              {t("menu.block")}
            </DropdownMenuItem>
          ))}
        {access.delete && (
          <DropdownMenuItem
            className={item}
            variant="destructive"
            onSelect={() => onOpen({ kind: "delete", contact })}
          >
            {t("menu.delete")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
