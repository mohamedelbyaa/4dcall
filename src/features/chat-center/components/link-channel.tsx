"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ActionToast, ToastButton } from "@/components/shared/action-toast";
import { LinkAccountDialog, unlinkAccount, type LinkedAccount } from "@/features/channels-identity";
import { useInternal } from "../lib/internal-store";
import type { Channel, Conversation } from "../lib/types";

/** How long "Undo" stays available (12_states_guide). */
const UNDO_MS = 10_000;

/** "Add Connection" (4.4): links the customer's account, moves its messages here, and offers Undo. */
export function LinkChannel({
  conversation,
  channel,
  onClose,
  onUndo,
}: {
  conversation: Conversation;
  channel: Channel;
  onClose: () => void;
  onUndo: (channel: Channel) => void;
}) {
  const t = useTranslations("Chat");
  const addLink = useInternal((s) => s.addLink);
  const removeLink = useInternal((s) => s.removeLink);
  const channelName = t(`contact.channel.${channel}`);

  const linked = (account: LinkedAccount) => {
    addLink(conversation.id, { channel, account });
    onClose();
    toast.custom(
      (id) => (
        <ActionToast
          title={t.rich("link.done", {
            channel: channelName,
            name: conversation.name,
            bdi: (chunks) => <bdi>{chunks}</bdi>,
          })}
          body={
            account.conversationCount > 0 && t("link.moved", { count: account.conversationCount })
          }
        >
          <ToastButton
            onClick={() => {
              unlinkAccount(account.id);
              removeLink(conversation.id, account.id);
              onUndo(channel);
              toast.dismiss(id);
            }}
          >
            {t("link.undo")}
          </ToastButton>
        </ActionToast>
      ),
      { duration: UNDO_MS },
    );
  };

  return (
    <LinkAccountDialog
      channel={channel}
      channelName={channelName}
      contactName={conversation.name}
      onLinked={linked}
      onClose={onClose}
    />
  );
}
