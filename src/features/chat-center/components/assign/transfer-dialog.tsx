"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { People } from "@/components/icons";
import { DialogActions, DialogButton } from "@/components/shared/dialog-parts";
import { TextareaField } from "@/components/shared/form-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { assignTeams, teammateById } from "../../data/mock-data";
import type { Assignee, Conversation } from "../../lib/types";
import { TeamAvatar } from "../contact-sidebar/team-avatar";
import { AssigneePicker } from "./assignee-picker";
import { Presence } from "./presence";

/** Hands one of your conversations to someone, with a note for them (Figma T2, 656:68353). */
export function TransferDialog({
  conversation: c,
  to,
  onChange,
  onTransfer,
  onClose,
}: {
  conversation: Conversation;
  to: Assignee;
  onChange: (to: Assignee) => void;
  onTransfer: (note: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Chat");
  const common = useTranslations("Common");
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState("");
  const channel = c.channels.includes("whatsapp") ? "whatsapp" : c.channels[0];
  const person = to.kind === "person" ? teammateById(to.id) : undefined;
  const team = to.kind === "team" ? assignTeams.find((x) => x.id === to.id) : undefined;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={common("close")}
        className="max-w-[520px]"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t("assign.transferTitle")}</DialogTitle>
          <DialogDescription>
            <bdi>{c.name}</bdi>
            {channel && <> · {t(`badge.${channel}`)}</>}
          </DialogDescription>
        </div>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            onTransfer(note.trim());
          }}
        >
          <div className="flex flex-col gap-1.5">
            <p className="text-body-xxs font-medium">{t("assign.transferTo")}</p>
            <div className="overflow-hidden rounded-2xl border border-line">
              {picking ? (
                <AssigneePicker
                  value={to}
                  onPick={(next) => {
                    onChange(next);
                    setPicking(false);
                  }}
                />
              ) : (
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  {person ? (
                    <TeamAvatar member={person} size="md" />
                  ) : (
                    <span className="flex size-7 items-center justify-center rounded-lg bg-surface-muted text-text-muted">
                      <People className="size-4" />
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="truncate text-mini font-medium">
                      <bdi>{person?.name ?? team?.name}</bdi>
                    </span>
                    {person ? (
                      <Presence member={person} team />
                    ) : (
                      <span className="text-micro text-text-muted">
                        {t("assign.waiting", { count: team?.waiting ?? 0 })}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPicking(true)}
                    className="rounded-md text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {t("assign.change")}
                  </button>
                </div>
              )}
            </div>
          </div>
          <TextareaField
            label={t("assign.note")}
            placeholder={t("assign.notePlaceholder")}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <DialogActions>
            <DialogButton variant="outline" onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit">{t("assign.transfer")}</DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
