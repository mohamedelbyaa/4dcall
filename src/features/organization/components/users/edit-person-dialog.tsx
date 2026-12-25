"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Person } from "../../lib/types";
import { deactivatePerson, updatePerson } from "../../services/organization";
import { RoleTeamFields } from "./role-team-fields";

/** Role, team, and turning the account off. */
export function EditPersonDialog({
  person,
  teams,
  onClose,
}: {
  person: Person;
  teams: string[];
  onClose: () => void;
}) {
  const t = useTranslations("Organization.users");
  const common = useTranslations("Common");
  const [role, setRole] = useState(person.role);
  const [team, setTeam] = useState(person.team ?? teams[0] ?? "");
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [confirming, setConfirming] = useState(false);
  const busy = state === "busy";
  const bdi = (chunks: React.ReactNode) => <bdi>{chunks}</bdi>;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    try {
      await updatePerson(person.id, { role, team: role === "admin" ? null : team });
      onClose();
      toast.custom(() => <ActionToast title={t("editDone")} body={person.name} />);
    } catch {
      setState("failed");
    }
  };

  if (confirming)
    return (
      <ConfirmDialog
        destructive
        title={t.rich("deactivate.title", { name: person.name, bdi })}
        body={t("deactivate.body")}
        cancelLabel={common("cancel")}
        submitLabel={t("deactivate.submit")}
        busyLabel={common("saving")}
        failedLabel={common("failed")}
        onConfirm={async () => {
          await deactivatePerson(person.id);
          onClose();
          toast.custom(() => <ActionToast title={t("deactivate.done")} body={person.name} />);
        }}
        onClose={() => setConfirming(false)}
      />
    );

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-w-[560px]" closeLabel={common("close")}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t.rich("editTitle", { name: person.name, bdi })}</DialogTitle>
          <DialogDescription>
            <bdi>{person.email}</bdi>
          </DialogDescription>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <RoleTeamFields role={role} team={team} teams={teams} onRole={setRole} onTeam={setTeam} />
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface-muted p-4">
            <p className="text-micro text-text-muted">{t("deactivate.hint")}</p>
            <Button
              variant="outline"
              size="sm"
              type="button"
              className="rounded-lg text-negative hover:text-negative"
              disabled={busy}
              onClick={() => setConfirming(true)}
            >
              {t("deactivate.submit")}
            </Button>
          </div>
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? common("saving") : t("editSubmit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
