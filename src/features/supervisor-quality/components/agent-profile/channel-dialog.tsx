"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { ChipsField } from "@/components/shared/chips-field";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SelectField } from "@/components/shared/select-field";
import { setAgentQueues, type Queue } from "@/features/voice-telephony";
import { queuesOn } from "../../lib/agents";
import { chatLimits, type Agent, type AgentChannel } from "../../lib/types";
import { updateRouting } from "../../services/agents";

/** How many at once on one channel, and from which queues. */
export function ChannelDialog({
  agent,
  channel,
  queues,
  onClose,
}: {
  agent: Agent;
  channel: AgentChannel;
  /** Every queue of this user that carries the channel. */
  queues: Queue[];
  onClose: () => void;
}) {
  const t = useTranslations("Agents.routing");
  const name = useTranslations("Agents.channels")(channel);
  const common = useTranslations("Common");
  const setting = agent.details.routing.channels[channel];
  const [limit, setLimit] = useState(setting.limit);
  const [picked, setPicked] = useState(queuesOn(agent, channel).map((q) => q.id));

  const save = async () => {
    await Promise.all([
      updateRouting(agent.id, {
        channels: { ...agent.details.routing.channels, [channel]: { ...setting, limit } },
      }),
      setAgentQueues(
        agent.id,
        picked,
        queues.map((q) => q.id),
      ),
    ]);
    onClose();
    toast.custom(() => <ActionToast title={t("saved")} body={agent.person.name} />);
  };

  return (
    <ConfirmDialog
      title={t("dialog.title", { channel: name })}
      body={t("dialog.body", { name: agent.person.name })}
      cancelLabel={common("cancel")}
      submitLabel={t("dialog.submit")}
      busyLabel={common("saving")}
      failedLabel={common("failed")}
      onClose={onClose}
      onConfirm={save}
    >
      {channel === "voice" ? (
        <p className="text-mini text-text-muted">{t("oneCall")}</p>
      ) : (
        <SelectField
          label={t("atOnce")}
          value={String(limit)}
          options={chatLimits.map((n) => ({ value: String(n), label: String(n) }))}
          onChange={(v) => setLimit(Number(v))}
        />
      )}
      {queues.length === 0 ? (
        <p className="text-mini text-text-muted">{t("noQueues")}</p>
      ) : (
        <ChipsField
          label={t("queues")}
          value={picked}
          options={queues.map((q) => ({ value: q.id, label: q.name }))}
          addLabel={t("addQueue")}
          removeLabel={(queue) => t("removeQueue", { name: queue })}
          onChange={setPicked}
        />
      )}
    </ConfirmDialog>
  );
}
