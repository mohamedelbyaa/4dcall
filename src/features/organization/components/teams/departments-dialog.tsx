"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Add } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatNumber } from "@/lib/format";
import type { Department } from "../../lib/types";
import { saveDepartments } from "../../services/organization";

/** Rename departments and add new ones. */
export function DepartmentsDialog({
  departments,
  onClose,
}: {
  departments: Department[];
  onClose: () => void;
}) {
  const t = useTranslations("Organization.teams.departments");
  const common = useTranslations("Common");
  const [list, setList] = useState(departments);
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "failed">("idle");
  const busy = state === "busy";
  const taken = (d: Department) =>
    list.some((x) => x.id !== d.id && x.name.trim().toLowerCase() === d.name.trim().toLowerCase());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (list.some((d) => !d.name.trim() || taken(d))) return setState("invalid");
    setState("busy");
    try {
      await saveDepartments(list.map((d) => ({ ...d, name: d.name.trim() })));
      onClose();
      toast.custom(() => <ActionToast title={t("done")} />);
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel={common("close")} onInteractOutside={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t("open")}</DialogTitle>
          <DialogDescription>{t("body")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          {list.map((d, i) => (
            <FormField
              key={d.id}
              label={t("name", { number: formatNumber(i + 1) })}
              value={d.name}
              maxLength={60}
              error={
                state !== "invalid"
                  ? undefined
                  : !d.name.trim()
                    ? t("required")
                    : taken(d)
                      ? t("taken")
                      : undefined
              }
              onChange={(e) => {
                const name = e.target.value;
                setList((all) => all.map((x) => (x.id === d.id ? { ...x, name } : x)));
                setState("idle");
              }}
            />
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start rounded-lg"
            onClick={() =>
              setList((all) => [...all, { id: `dep-${crypto.randomUUID()}`, name: "" }])
            }
          >
            <Add />
            {t("add")}
          </Button>
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? common("saving") : t("submit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
