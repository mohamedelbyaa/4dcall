"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField } from "@/components/shared/form-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "@/i18n/navigation";
import { createFlow } from "../../services/flows";

/** Names a new flow, then opens it in the editor. */
export function AddFlowDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Flows");
  const common = useTranslations("Common");
  const router = useRouter();
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "nameTaken" | "failed">("idle");
  const busy = state === "busy";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setState("invalid");
    setState("busy");
    try {
      const result = await createFlow(name);
      if (!result.ok) return setState(result.reason);
      onClose();
      router.push(`/automation/call-flows/${result.flow.id}`);
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel={common("close")}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t("add.title")}</DialogTitle>
          <DialogDescription>{t("add.body")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <FormField
            label={t("add.name")}
            value={name}
            maxLength={60}
            error={
              state === "nameTaken"
                ? t("add.nameTaken")
                : state === "invalid"
                  ? t("add.nameRequired")
                  : undefined
            }
            onChange={(e) => {
              setName(e.target.value);
              setState("idle");
            }}
          />
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {common("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? common("saving") : t("add.submit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
