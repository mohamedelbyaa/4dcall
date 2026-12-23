"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RadioField } from "@/components/shared/radio-field";
import { SelectField } from "@/components/shared/select-field";
import {
  strategies,
  VOICEMAIL,
  type Queue,
  type QueueAgent,
  type QueueName,
  type Strategy,
} from "../../lib/queues";
import { addAgents, updateQueues } from "../../services/queues";
import { AddAgentsDialog } from "./add-agents-dialog";
import { useDestinationOptions } from "./use-destination-name";

export type QueueDialogKind = "agents" | "strategy" | "overflow" | "pause" | "resume";

const bdi = (chunks: ReactNode) => <bdi>{chunks}</bdi>;

/** Actions on the ticked queues. */
export function QueueDialogs({
  kind,
  selected,
  queues,
  agents,
  onClose,
  onDone,
}: {
  kind: QueueDialogKind;
  selected: Queue[];
  queues: QueueName[];
  agents: QueueAgent[];
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("Queues");
  const common = useTranslations("Common");
  const ids = selected.map((q) => q.id);
  const [strategy, setStrategy] = useState<Strategy>(selected[0]?.rules.strategy ?? "ringAll");
  const [overflow, setOverflow] = useState<string>(VOICEMAIL);
  const destinations = useDestinationOptions(queues, ids);

  // One queue is named; more are counted.
  const values = { count: selected.length, name: selected[0]?.name ?? "", bdi };
  const done = () => {
    onDone();
    toast.custom(() => <ActionToast title={t.rich(`${kind}.done`, values)} />);
  };

  if (kind === "agents")
    return (
      <AddAgentsDialog
        // Someone who is in every ticked queue already can't be added again.
        agents={agents.filter(
          (a) => !selected.every((q) => q.members.some((m) => m.agentId === a.id)),
        )}
        onClose={onClose}
        onAdd={async (agentIds) => {
          await addAgents(ids, agentIds);
          done();
        }}
      />
    );

  const patch = {
    strategy: { rules: { strategy } },
    overflow: { rules: { overflow } },
    pause: { paused: true },
    resume: { paused: false },
  }[kind];

  return (
    <ConfirmDialog
      title={t.rich(`${kind}.title`, values)}
      body={t(`${kind}.body`)}
      cancelLabel={common("cancel")}
      submitLabel={t(`${kind}.submit`)}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      destructive={kind === "pause"}
      onClose={onClose}
      onConfirm={async () => {
        await updateQueues(ids, patch);
        done();
      }}
    >
      {kind === "strategy" && (
        <RadioField
          label={t("rules.strategy")}
          value={strategy}
          options={strategies.map((s) => ({ value: s, label: t(`strategyHints.${s}`) }))}
          onChange={setStrategy}
        />
      )}
      {kind === "overflow" && (
        <SelectField
          label={t("rules.overflow")}
          value={overflow}
          options={destinations}
          onChange={setOverflow}
        />
      )}
    </ConfirmDialog>
  );
}
