"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField } from "@/components/shared/form-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { isEmail } from "../../lib/people";
import type { Role } from "../../lib/types";
import { invitePerson } from "../../services/organization";
import { RoleTeamFields } from "./role-team-fields";

/** Invite by email. Channels, queues and skills are set in Agents. */
export function InviteDialog({
  teams,
  seatsLeft,
  onClose,
}: {
  teams: string[];
  seatsLeft: number;
  onClose: () => void;
}) {
  const t = useTranslations("Organization.users");
  const common = useTranslations("Common");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("agent");
  const [team, setTeam] = useState(teams[0] ?? "");
  const [state, setState] = useState<
    "idle" | "invalid" | "busy" | "emailTaken" | "noSeats" | "failed"
  >("idle");
  const busy = state === "busy";
  const invalid = state === "invalid";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isEmail(email)) return setState("invalid");
    setState("busy");
    try {
      const result = await invitePerson({
        name,
        email,
        role,
        team: role === "admin" ? null : team,
      });
      if (!result.ok) return setState(result.reason);
      onClose();
      toast.custom(() => <ActionToast title={t("invite.done")} body={result.person.email} />);
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        className="max-w-[560px]"
        closeLabel={common("close")}
        // A click beside the card must not throw away what was typed.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t("invite.open")}</DialogTitle>
          <DialogDescription>{t("invite.body")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <FormField
            label={t("invite.name")}
            value={name}
            maxLength={80}
            error={invalid && !name.trim() ? t("invite.nameRequired") : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setState("idle");
            }}
          />
          <FormField
            ltr
            type="email"
            label={t("invite.email")}
            value={email}
            error={
              state === "emailTaken"
                ? t("invite.emailTaken")
                : invalid && !isEmail(email)
                  ? t("invite.emailInvalid")
                  : undefined
            }
            onChange={(e) => {
              setEmail(e.target.value);
              setState("idle");
            }}
          />
          <RoleTeamFields
            role={role}
            team={team}
            teams={teams}
            onRole={(r) => {
              setRole(r);
              setState("idle");
            }}
            onTeam={setTeam}
          />
          {role === "agent" && state !== "noSeats" && (
            <p className="text-micro text-text-muted">
              {t("invite.seatsLeft", { count: seatsLeft })}
            </p>
          )}
          {state === "noSeats" && <DialogError>{t("noSeats")}</DialogError>}
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? t("invite.sending") : t("invite.submit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
