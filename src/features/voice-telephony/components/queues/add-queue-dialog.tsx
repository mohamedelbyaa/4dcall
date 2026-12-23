"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField } from "@/components/shared/form-field";
import { RadioField } from "@/components/shared/radio-field";
import { SelectField } from "@/components/shared/select-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import {
  queueChannels,
  strategies,
  VOICEMAIL,
  type QueueName,
  type QueueChannel,
  type Strategy,
} from "../../lib/queues";
import { createQueue } from "../../services/queues";
import { useDestinationOptions } from "./use-destination-name";

/** Add a queue: what routing needs. Agents and the other rules are set on the queue's page. */
export function AddQueueDialog({
  teams,
  queues,
  onClose,
}: {
  teams: string[];
  queues: QueueName[];
  onClose: () => void;
}) {
  const t = useTranslations("Queues");
  const common = useTranslations("Common");
  const channelsId = useId();
  const destinations = useDestinationOptions(queues);
  const [name, setName] = useState("");
  const [team, setTeam] = useState(teams[0] ?? "");
  const [channels, setChannels] = useState<QueueChannel[]>(["voice"]);
  const [strategy, setStrategy] = useState<Strategy>("ringAll");
  const [overflow, setOverflow] = useState<string>(VOICEMAIL);
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "nameTaken" | "failed">("idle");
  const busy = state === "busy";
  const invalid = state === "invalid";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || channels.length === 0) return setState("invalid");
    setState("busy");
    try {
      const result = await createQueue({ name: name.trim(), team, channels, strategy, overflow });
      if (!result.ok) return setState(result.reason);
      const { queue } = result;
      onClose();
      toast.custom((id) => (
        <ActionToast
          title={t.rich("add.done", { name: queue.name, bdi: (chunks) => <bdi>{chunks}</bdi> })}
          body={t("add.doneBody")}
        >
          <ToastButton asChild>
            <Link href={`/organization/queues/${queue.id}`} onClick={() => toast.dismiss(id)}>
              {t("add.openQueue")}
            </Link>
          </ToastButton>
        </ActionToast>
      ));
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
          <DialogTitle>{t("add.title")}</DialogTitle>
          <DialogDescription>{t("add.body")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={t("add.name")}
              value={name}
              maxLength={60}
              error={
                state === "nameTaken"
                  ? t("add.nameTaken")
                  : invalid && !name.trim()
                    ? t("add.nameRequired")
                    : undefined
              }
              onChange={(e) => {
                setName(e.target.value);
                setState("idle");
              }}
            />
            <SelectField
              label={t("columns.team")}
              value={team}
              options={teams.map((v) => ({ value: v, label: v }))}
              onChange={setTeam}
            />
          </div>
          <div role="group" aria-labelledby={channelsId} className="flex flex-col gap-2.5">
            <p id={channelsId} className="text-body-xxs font-medium">
              {t("columns.channels")}
            </p>
            <div className="flex flex-wrap gap-5">
              {queueChannels.map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={channels.includes(c)}
                    onCheckedChange={(on) => {
                      setChannels((list) =>
                        queueChannels.filter((x) => (x === c ? on : list.includes(x))),
                      );
                      setState("idle");
                    }}
                  />
                  {t(`channels.${c}`)}
                </label>
              ))}
            </div>
            {invalid && channels.length === 0 && (
              <p role="alert" className="text-micro text-negative">
                {t("add.channelRequired")}
              </p>
            )}
          </div>
          <RadioField
            label={t("rules.strategy")}
            value={strategy}
            options={strategies.map((s) => ({ value: s, label: t(`strategyHints.${s}`) }))}
            onChange={setStrategy}
          />
          <SelectField
            label={t("rules.overflow")}
            value={overflow}
            options={destinations}
            onChange={setOverflow}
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
