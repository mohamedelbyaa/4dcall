"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Department, Person, Team } from "../../lib/types";
import { saveTeam } from "../../services/organization";

/** Create a team, or change its name, department and supervisor. */
export function TeamDialog({
  team,
  departmentId,
  departments,
  supervisors,
  onClose,
}: {
  /** Null = a new team. */
  team: Team | null;
  departmentId?: string;
  departments: Department[];
  supervisors: Person[];
  onClose: () => void;
}) {
  const t = useTranslations("Organization.teams");
  const common = useTranslations("Common");
  const [name, setName] = useState(team?.name ?? "");
  const [department, setDepartment] = useState(
    team?.departmentId ?? departmentId ?? departments[0]?.id ?? "",
  );
  const [supervisor, setSupervisor] = useState(team?.supervisorId ?? "");
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "nameTaken" | "failed">("idle");
  const busy = state === "busy";
  const invalid = state === "invalid";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !department || !supervisor) return setState("invalid");
    setState("busy");
    try {
      const result = await saveTeam(team?.id ?? null, {
        name,
        departmentId: department,
        supervisorId: supervisor,
      });
      if (!result.ok) return setState(result.reason);
      onClose();
      toast.custom(() => (
        <ActionToast title={t(team ? "dialog.saved" : "dialog.created")} body={name.trim()} />
      ));
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel={common("close")} onInteractOutside={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{team ? <bdi>{team.name}</bdi> : t("add")}</DialogTitle>
          <DialogDescription>{t("addHint")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <FormField
            label={t("dialog.name")}
            value={name}
            maxLength={60}
            error={
              state === "nameTaken"
                ? t("dialog.nameTaken")
                : invalid && !name.trim()
                  ? t("dialog.nameRequired")
                  : undefined
            }
            onChange={(e) => {
              setName(e.target.value);
              setState("idle");
            }}
          />
          <SelectField
            label={t("department")}
            value={department}
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            onChange={setDepartment}
          />
          <SelectField
            label={t("dialog.supervisor")}
            value={supervisor}
            placeholder={t("dialog.pick")}
            error={invalid && !supervisor ? t("dialog.supervisorRequired") : undefined}
            options={supervisors.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(v) => {
              setSupervisor(v);
              setState("idle");
            }}
          />
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? common("saving") : t(team ? "dialog.save" : "dialog.create")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
