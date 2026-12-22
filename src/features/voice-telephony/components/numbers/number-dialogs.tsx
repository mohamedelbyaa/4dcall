"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RadioField } from "@/components/shared/radio-field";
import { SelectField } from "@/components/shared/select-field";
import { formatPhone } from "@/lib/phone";
import type { CallFlow, PhoneNumber } from "../../lib/numbers";
import { releaseNumbers, updateNumbers } from "../../services/numbers";

export interface NumberDialog {
  kind: "flow" | "recording" | "pause" | "resume" | "release";
  numbers: PhoneNumber[];
}

const bdi = (chunks: ReactNode) => <bdi>{chunks}</bdi>;

/** Actions on the ticked numbers. Each one is confirmed, because it changes what callers hear. */
export function NumberDialogs({
  dialog: { kind, numbers },
  flows,
  onClose,
  onDone,
}: {
  dialog: NumberDialog;
  flows: CallFlow[];
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("Numbers");
  const common = useTranslations("Common");
  const [flowId, setFlowId] = useState(numbers[0]?.flowId ?? flows[0]?.id ?? "");
  const [recording, setRecording] = useState<"on" | "off">(numbers[0]?.recording ? "on" : "off");

  const ids = numbers.map((n) => n.id);
  // One number is named; more are counted.
  const values = {
    count: numbers.length,
    phone: numbers[0] ? formatPhone(numbers[0].phone) : "",
    bdi,
  };
  const run = {
    flow: () => updateNumbers(ids, { flowId }),
    recording: () => updateNumbers(ids, { recording: recording === "on" }),
    pause: () => updateNumbers(ids, { paused: true }),
    resume: () => updateNumbers(ids, { paused: false }),
    release: () => releaseNumbers(ids),
  }[kind];

  return (
    <ConfirmDialog
      title={t.rich(`${kind}.title`, values)}
      body={t(`${kind}.body`)}
      cancelLabel={common("cancel")}
      submitLabel={t(`${kind}.submit`)}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      destructive={kind === "release"}
      submitDisabled={kind === "flow" && !flowId}
      onClose={onClose}
      onConfirm={async () => {
        await run();
        onDone();
        toast.custom(() => <ActionToast title={t.rich(`${kind}.done`, values)} />);
      }}
    >
      {kind === "flow" && (
        <SelectField
          label={t("columns.flow")}
          value={flowId}
          options={flows.map((f) => ({ value: f.id, label: f.name }))}
          onChange={setFlowId}
        />
      )}
      {kind === "recording" && (
        <RadioField
          label={t("recording.label")}
          value={recording}
          options={[
            { value: "on", label: t("on") },
            { value: "off", label: t("off") },
          ]}
          onChange={setRecording}
        />
      )}
    </ConfirmDialog>
  );
}
