"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown2 } from "@/components/icons";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { currentUserId } from "../../data/mock-data";
import { useAssignment, useInternal } from "../../lib/internal-store";
import type { Assignee, Conversation } from "../../lib/types";
import { AssigneePicker } from "./assignee-picker";
import { TransferDialog } from "./transfer-dialog";
import { useAssigneeName } from "./use-assignee";

/**
 * "Assign", or who has the conversation (Figma T1). Giving away one of your own asks for a
 * handover note first (T2); anything else is assigned at once.
 */
export function AssignButton({ conversation: c }: { conversation: Conversation }) {
  const t = useTranslations("Chat");
  const nameOf = useAssigneeName();
  const { to } = useAssignment(c.id);
  const { assign, transfer } = useInternal.getState();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<Assignee | null>(null);
  const mine = to?.kind === "person" && to.id === currentUserId;

  const pick = (next: Assignee) => {
    setOpen(false);
    if (next.kind === to?.kind && next.id === to.id) return;
    if (mine) return setTarget(next);
    assign(c.id, next);
    toast.custom(() => <ActionToast title={t("assign.done", { name: nameOf(next) })} />);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            data-tour="assign"
            variant="outline"
            aria-label={to ? t("assign.assignedTo", { name: nameOf(to) }) : undefined}
            className="h-[33px] max-w-40 gap-1 rounded-xl border-line-strong bg-surface px-3 text-[13px] font-normal dark:border-line-strong dark:bg-[#2a2d37]"
          >
            <span className="truncate">{to ? nameOf(to, "short") : t("thread.assign")}</span>
            {to && <ArrowDown2 className="size-3.5" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="flex w-80 flex-col overflow-hidden p-0">
          <AssigneePicker
            value={to}
            includeMe
            onPick={pick}
            onUnassign={
              to
                ? () => {
                    assign(c.id, null);
                    setOpen(false);
                    toast.custom(() => <ActionToast title={t("assign.unassigned")} />);
                  }
                : undefined
            }
          />
        </PopoverContent>
      </Popover>
      {target && (
        <TransferDialog
          conversation={c}
          to={target}
          onChange={setTarget}
          onClose={() => setTarget(null)}
          onTransfer={(note) => {
            const undo = transfer(c.id, target, note);
            setTarget(null);
            toast.custom((id) => (
              <ActionToast
                title={t("assign.transferred", { name: nameOf(target) })}
                body={t("assign.followingToast")}
              >
                <ToastButton
                  onClick={() => {
                    undo();
                    toast.dismiss(id);
                  }}
                >
                  {t("assign.undo")}
                </ToastButton>
              </ActionToast>
            ));
          }}
        />
      )}
    </>
  );
}
