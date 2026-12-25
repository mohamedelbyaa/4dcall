"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FormField } from "@/components/shared/form-field";
import { RadioField } from "@/components/shared/radio-field";
import { forcedStates, type ForcedState, type LiveAgent } from "../../lib/live";
import { changeAgentState } from "../../services/live";

/** 17.1c Change state (MOD-07 §4.4): the new state and why. The agent is told both. */
export function StateDialog({
  agent,
  onClose,
  onDone,
}: {
  agent: LiveAgent;
  onClose: () => void;
  onDone: (state: ForcedState, later: boolean) => void;
}) {
  const t = useTranslations("Live.state");
  const statuses = useTranslations("Agents.statuses");
  const common = useTranslations("Common");
  const options = forcedStates.filter((s) => s !== agent.status);
  const [state, setState] = useState<ForcedState>(options[0]);
  const [reason, setReason] = useState("");
  const onCall = agent.status === "onCall";
  return (
    <ConfirmDialog
      title={t("title", { name: agent.person.name })}
      body={t(onCall ? "bodyOnCall" : "body")}
      cancelLabel={common("cancel")}
      submitLabel={t("submit")}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      submitDisabled={!reason.trim()}
      onClose={onClose}
      onConfirm={async () => {
        await changeAgentState(agent.person, state, reason.trim(), onCall);
        onDone(state, onCall);
      }}
    >
      <RadioField
        label={t("new")}
        value={state}
        options={options.map((value) => ({ value, label: statuses(value) }))}
        onChange={setState}
      />
      <FormField
        label={t("reason")}
        hint={t("reasonHint")}
        value={reason}
        maxLength={120}
        onChange={(e) => setReason(e.target.value)}
      />
    </ConfirmDialog>
  );
}
